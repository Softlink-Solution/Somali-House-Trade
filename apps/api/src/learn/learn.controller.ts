import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpException,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { EnrollmentStatus, Prisma } from '@prisma/client';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { CertificatesService } from '../certificates/certificates.service';

class ProgressDto {
  @IsOptional() @IsInt() @Min(0)
  positionSec?: number;

  @IsOptional() @IsBoolean()
  completed?: boolean;
}

class EnrollQueryDto {
  @IsOptional() @IsString() @MaxLength(120)
  course?: string; // course slug or id
}

const COURSE_CARD_SELECT = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  imageUrl: true,
  category: { select: { slug: true, name: true, icon: true } },
  teacher: {
    select: {
      id: true,
      name: true,
      teacherProfile: { select: { headline: true, avatarUrl: true } },
    },
  },
} satisfies Prisma.CourseSelect;

@ApiTags('learn')
@Controller('learn')
@Roles('STUDENT')
export class LearnController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly certs: CertificatesService,
  ) {}

  /** My enrolments with per-course progress. */
  @Get('courses')
  async myCourses(@CurrentUser() user: AuthUser) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId: user.id },
      orderBy: { enrolledAt: 'desc' },
      include: {
        course: {
          select: {
            ...COURSE_CARD_SELECT,
            modules: {
              orderBy: { sortOrder: 'asc' },
              select: { lessons: { select: { id: true } } },
            },
            _count: { select: { modules: true } },
          },
        },
        progress: { select: { lessonId: true, completedAt: true } },
      },
    });

    return enrollments.map((e) => {
      const lessonIds = e.course.modules.flatMap((m) => m.lessons.map((l) => l.id));
      const done = new Set(
        e.progress.filter((p) => p.completedAt).map((p) => p.lessonId),
      );
      const total = lessonIds.length;
      const completed = lessonIds.filter((id) => done.has(id)).length;
      return {
        enrollmentId: e.id,
        status: e.status,
        enrolledAt: e.enrolledAt,
        completedAt: e.completedAt,
        course: {
          id: e.course.id,
          slug: e.course.slug,
          title: e.course.title,
          summary: e.course.summary,
          imageUrl: e.course.imageUrl,
          category: e.course.category,
          teacher: {
            id: e.course.teacher.id,
            name: e.course.teacher.name,
            headline: e.course.teacher.teacherProfile?.headline ?? null,
            avatarUrl: e.course.teacher.teacherProfile?.avatarUrl ?? null,
          },
        },
        progress: { total, completed, pct: total ? Math.round((completed / total) * 100) : 0 },
      };
    });
  }

  /** Enrol in a free published course. Paid enrolment waits for Phase 4. */
  @Post('enroll')
  async enroll(@CurrentUser() user: AuthUser, @Query() q: EnrollQueryDto, @Body() body?: { courseId?: string }) {
    const ref = q.course ?? body?.courseId;
    if (!ref) throw new BadRequestException('course is required');

    const course = await this.prisma.course.findFirst({
      where: {
        status: 'PUBLISHED',
        OR: [{ id: ref }, { slug: ref }],
      },
      select: { id: true, title: true, priceCents: true },
    });
    if (!course) throw new NotFoundException('Course not found');
    if (course.priceCents > 0) {
      throw new BadRequestException('Paid enrolment is not available yet — payments arrive in a later phase.');
    }

    const enrollment = await this.prisma.enrollment.upsert({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
      update: {},
      create: { userId: user.id, courseId: course.id, source: 'manual' },
    });
    return { enrollmentId: enrollment.id, status: enrollment.status, courseId: course.id };
  }

  /** Full curriculum + my progress for an enrolled course. */
  @Get('courses/:courseId')
  async courseDetail(@CurrentUser() user: AuthUser, @Param('courseId') courseId: string) {
    const course = await this.prisma.course.findFirst({
      where: {
        OR: [{ id: courseId }, { slug: courseId }],
      },
      select: {
        id: true,
        slug: true,
        status: true,
        title: true,
        summary: true,
        description: true,
        imageUrl: true,
        priceCents: true,
        category: { select: { slug: true, name: true } },
        teacher: {
          select: {
            id: true,
            name: true,
            teacherProfile: { select: { headline: true, bio: true, avatarUrl: true } },
          },
        },
        modules: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            title: true,
            sortOrder: true,
            lessons: {
              orderBy: { sortOrder: 'asc' },
              select: {
                id: true,
                title: true,
                kind: true,
                durationMin: true,
                videoUrl: true,
                content: true,
                isPreview: true,
                sortOrder: true,
              },
            },
          },
        },
      },
    });
    if (!course) throw new NotFoundException('Course not found');

    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
      include: { progress: true },
    });

    // Unpublished courses stay reachable for enrolled students only.
    if (!enrollment && course.status !== 'PUBLISHED') {
      throw new NotFoundException('Course not found');
    }

    const progressByLesson = new Map(
      (enrollment?.progress ?? []).map((p) => [p.lessonId, p]),
    );

    return {
      course: {
        id: course.id,
        slug: course.slug,
        title: course.title,
        summary: course.summary,
        description: course.description,
        imageUrl: course.imageUrl,
        priceCents: course.priceCents,
        category: course.category,
        teacher: {
          id: course.teacher.id,
          name: course.teacher.name,
          headline: course.teacher.teacherProfile?.headline ?? null,
          bio: course.teacher.teacherProfile?.bio ?? null,
          avatarUrl: course.teacher.teacherProfile?.avatarUrl ?? null,
        },
      },
      enrolled: !!enrollment,
      enrollmentStatus: enrollment?.status ?? null,
      modules: course.modules.map((m) => ({
        id: m.id,
        title: m.title,
        sortOrder: m.sortOrder,
        lessons: m.lessons.map((l) => {
          const p = progressByLesson.get(l.id);
          return {
            id: l.id,
            title: l.title,
            kind: l.kind,
            durationMin: l.durationMin,
            videoUrl: enrollment || l.isPreview ? l.videoUrl : null,
            content: enrollment || l.isPreview ? l.content : null,
            isPreview: l.isPreview,
            sortOrder: l.sortOrder,
            locked: !enrollment && !l.isPreview,
            positionSec: p?.positionSec ?? 0,
            completedAt: p?.completedAt ?? null,
          };
        }),
      })),
    };
  }

  /** Upsert playback position / completion for a lesson. */
  @Post('lessons/:lessonId/progress')
  async progress(
    @CurrentUser() user: AuthUser,
    @Param('lessonId') lessonId: string,
    @Body() dto: ProgressDto,
  ) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true, module: { select: { courseId: true } } },
    });
    if (!lesson) throw new NotFoundException('Lesson not found');

    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: lesson.module.courseId } },
    });
    if (!enrollment) throw new BadRequestException('Not enrolled in this course');

    const existing = await this.prisma.lessonProgress.findUnique({
      where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId } },
    });
    const row = await this.prisma.lessonProgress.upsert({
      where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId } },
      update: {
        ...(dto.positionSec !== undefined ? { positionSec: dto.positionSec } : {}),
        ...(dto.completed !== undefined
          ? { completedAt: dto.completed ? (existing?.completedAt ?? new Date()) : null }
          : {}),
      },
      create: {
        enrollmentId: enrollment.id,
        lessonId,
        positionSec: dto.positionSec ?? 0,
        completedAt: dto.completed ? new Date() : null,
      },
    });

    // Auto-complete the enrolment when every lesson is done (and, for
    // courses with exams, every exam is passed — see maybeComplete).
    await this.maybeComplete(enrollment.id, lesson.module.courseId);

    return { lessonId, positionSec: row.positionSec, completedAt: row.completedAt };
  }

  // ── Exams (Phase 3) ────────────────────────────────────────────────
  // correctIndex is NEVER serialized to students — grading is server-side.

  /** Exams for an enrolled course, with the student's attempt history. */
  @Get('courses/:courseId/exams')
  async courseExams(@CurrentUser() user: AuthUser, @Param('courseId') courseId: string) {
    const course = await this.prisma.course.findFirst({
      where: { OR: [{ id: courseId }, { slug: courseId }] },
      select: { id: true, status: true },
    });
    if (!course) throw new NotFoundException('Course not found');
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
    });
    // Enrolled students keep exam access even if the course is unpublished.
    if ((!enrollment || enrollment.status === 'REFUNDED') && course.status !== 'PUBLISHED') {
      throw new NotFoundException('Course not found');
    }
    if (!enrollment || enrollment.status === 'REFUNDED') {
      throw new BadRequestException('Not enrolled in this course');
    }

    const exams = await this.prisma.exam.findMany({
      where: { courseId: course.id, isBank: false },
      orderBy: { id: 'asc' },
      select: {
        id: true, title: true, passScore: true, maxAttempts: true,
        cooldownHours: true, timeLimitMin: true,
        _count: { select: { questions: true } },
      },
    });
    const attempts = await this.prisma.attempt.findMany({
      where: { userId: user.id, examId: { in: exams.map((e) => e.id) } },
      orderBy: { startedAt: 'desc' },
      select: { id: true, examId: true, score: true, passed: true, submittedAt: true, startedAt: true },
    });
    const now = Date.now();
    return exams.map((e) => {
      const mine = attempts.filter((a) => a.examId === e.id);
      const submitted = mine.filter((a) => a.submittedAt);
      const last = submitted[0];
      const cooldownUntil = last
        ? new Date(new Date(last.submittedAt!).getTime() + e.cooldownHours * 3600_000)
        : null;
      const inProgress = mine.find((a) => !a.submittedAt) ?? null;
      return {
        id: e.id,
        title: e.title,
        passScore: e.passScore,
        maxAttempts: e.maxAttempts,
        cooldownHours: e.cooldownHours,
        timeLimitMin: e.timeLimitMin,
        questionCount: e._count.questions,
        attemptsUsed: submitted.length,
        bestScore: submitted.length ? Math.max(...submitted.map((a) => a.score ?? 0)) : null,
        passed: submitted.some((a) => a.passed),
        inProgressAttemptId: inProgress?.id ?? null,
        cooldownUntil: cooldownUntil && cooldownUntil.getTime() > now ? cooldownUntil : null,
        attemptsLeft: Math.max(0, e.maxAttempts - submitted.length),
      };
    });
  }

  /** Start (or resume) an attempt. Server enforces limits, cooldown, timer. */
  @Post('exams/:examId/start')
  async startExam(@CurrentUser() user: AuthUser, @Param('examId') examId: string) {
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      select: {
        id: true, courseId: true, title: true, passScore: true, maxAttempts: true,
        cooldownHours: true, timeLimitMin: true, isBank: true,
        _count: { select: { questions: true } },
      },
    });
    if (!exam || exam.isBank) throw new NotFoundException('Exam not found');
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: exam.courseId } },
    });
    if (!enrollment || enrollment.status === 'REFUNDED') {
      throw new BadRequestException('Not enrolled in this course');
    }
    if (exam._count.questions === 0) throw new BadRequestException('This exam has no questions yet');

    const now = new Date();
    const attempts = await this.prisma.attempt.findMany({
      where: { userId: user.id, examId: exam.id },
      orderBy: { startedAt: 'desc' },
    });

    // Auto-expire stale in-progress attempts (timed exams only).
    for (const a of attempts.filter((x) => !x.submittedAt)) {
      const deadline = exam.timeLimitMin != null
        ? new Date(a.startedAt.getTime() + exam.timeLimitMin * 60_000)
        : null;
      if (deadline && deadline.getTime() < now.getTime()) {
        await this.prisma.attempt.update({
          where: { id: a.id },
          data: { submittedAt: deadline, score: 0, passed: false, answers: {} },
        });
        a.submittedAt = deadline;
      }
    }

    const submitted = attempts.filter((a) => a.submittedAt);
    const inProgress = attempts.find((a) => !a.submittedAt);
    if (inProgress) return this.attemptView(inProgress, exam, now);

    if (submitted.length >= exam.maxAttempts) {
      throw new ForbiddenException({
        code: 'EXAM_ATTEMPTS_EXCEEDED',
        message: `Maximum ${exam.maxAttempts} attempts reached`,
      });
    }
    const last = submitted[0];
    if (last && exam.cooldownHours > 0) {
      const readyAt = new Date(new Date(last.submittedAt!).getTime() + exam.cooldownHours * 3600_000);
      if (readyAt.getTime() > now.getTime()) {
        throw new HttpException(
          { code: 'EXAM_COOLDOWN', message: 'Please wait before your next attempt', retryAt: readyAt },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    const attempt = await this.prisma.attempt.create({
      data: { userId: user.id, examId: exam.id },
    });
    return this.attemptView(attempt, exam, now);
  }

  private attemptView(
    attempt: { id: string; startedAt: Date; submittedAt: Date | null },
    exam: { id: string; title: string; passScore: number; timeLimitMin: number | null },
    now: Date,
  ) {
    const deadline = exam.timeLimitMin != null
      ? new Date(attempt.startedAt.getTime() + exam.timeLimitMin * 60_000)
      : null;
    return {
      attemptId: attempt.id,
      examId: exam.id,
      title: exam.title,
      passScore: exam.passScore,
      timeLimitMin: exam.timeLimitMin,
      deadline: deadline?.toISOString() ?? null,
      serverNow: now.toISOString(),
      submitted: !!attempt.submittedAt,
    };
  }

  /** Sanitized questions for an attempt — correctIndex is stripped. */
  @Get('exams/:examId/attempts/:attemptId')
  async attemptQuestions(
    @CurrentUser() user: AuthUser,
    @Param('examId') examId: string,
    @Param('attemptId') attemptId: string,
  ) {
    const attempt = await this.ownAttempt(user, examId, attemptId);
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      select: { id: true, title: true, passScore: true, timeLimitMin: true },
    });
    if (!exam) throw new NotFoundException('Exam not found');
    const questions = await this.prisma.question.findMany({
      where: { examId },
      orderBy: { sortOrder: 'asc' },
      // NOTE: correctIndex intentionally excluded — never sent to client.
      select: { id: true, text: true, options: true, sortOrder: true },
    });
    const now = new Date();
    const deadline = exam.timeLimitMin != null
      ? new Date(attempt.startedAt.getTime() + exam.timeLimitMin * 60_000)
      : null;
    const expired = !!deadline && deadline.getTime() < now.getTime() && !attempt.submittedAt;
    return {
      attemptId: attempt.id,
      examId: exam.id,
      title: exam.title,
      passScore: exam.passScore,
      timeLimitMin: exam.timeLimitMin,
      deadline: deadline?.toISOString() ?? null,
      serverNow: now.toISOString(),
      submitted: !!attempt.submittedAt,
      expired,
      score: attempt.score,
      passed: attempt.passed,
      questions: questions.map((q) => ({
        id: q.id,
        text: q.text,
        options: q.options as string[],
        sortOrder: q.sortOrder,
      })),
    };
  }

  private async ownAttempt(user: AuthUser, examId: string, attemptId: string) {
    const attempt = await this.prisma.attempt.findUnique({ where: { id: attemptId } });
    if (!attempt || attempt.userId !== user.id || attempt.examId !== examId) {
      throw new NotFoundException('Attempt not found');
    }
    return attempt;
  }

  /** Submit answers — graded entirely on the server. */
  @Post('exams/:examId/attempts/:attemptId/submit')
  async submitExam(
    @CurrentUser() user: AuthUser,
    @Param('examId') examId: string,
    @Param('attemptId') attemptId: string,
    @Body() body: { answers?: Record<string, number> },
  ) {
    const attempt = await this.ownAttempt(user, examId, attemptId);
    if (attempt.submittedAt) {
      return { attemptId, score: attempt.score, passed: attempt.passed, alreadySubmitted: true };
    }
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      select: { id: true, courseId: true, passScore: true, timeLimitMin: true },
    });
    if (!exam) throw new NotFoundException('Exam not found');

    // Server-side timer enforcement.
    if (exam.timeLimitMin != null) {
      const deadline = new Date(attempt.startedAt.getTime() + exam.timeLimitMin * 60_000);
      if (deadline.getTime() < Date.now()) {
        throw new ConflictException({
          code: 'EXAM_TIME_EXPIRED',
          message: 'Time expired — this attempt can no longer be submitted',
        });
      }
    }

    const questions = await this.prisma.question.findMany({
      where: { examId },
      select: { id: true, correctIndex: true },
    });
    const answers = body?.answers ?? {};
    const correct = questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const total = questions.length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = score >= exam.passScore;

    const updated = await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: { answers, score, passed, submittedAt: new Date() },
    });

    // Passing the exam may complete the enrolment (lessons must also be done).
    if (passed) {
      const enrollment = await this.prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: exam.courseId } },
      });
      if (enrollment) await this.maybeComplete(enrollment.id, exam.courseId);
    }

    return {
      attemptId: updated.id,
      score: updated.score,
      passed: updated.passed,
      correct,
      total,
      passScore: exam.passScore,
    };
  }

  /**
   * Enrolment completion rule: all lessons done AND (no assigned exams OR
   * every assigned exam passed). Only ever upgrades ACTIVE → COMPLETED —
   * existing completions are never revoked.
   */
  private async maybeComplete(enrollmentId: string, courseId: string) {
    const [totalLessons, doneLessons, exams, enrollment] = await Promise.all([
      this.prisma.lesson.count({ where: { module: { courseId } } }),
      this.prisma.lessonProgress.count({
        where: { enrollmentId, completedAt: { not: null } },
      }),
      this.prisma.exam.findMany({
        where: { courseId, isBank: false },
        select: { id: true },
      }),
      this.prisma.enrollment.findUnique({ where: { id: enrollmentId } }),
    ]);
    if (!enrollment || enrollment.status !== 'ACTIVE') return;
    if (totalLessons === 0 || doneLessons < totalLessons) return;

    for (const ex of exams) {
      const passed = await this.prisma.attempt.findFirst({
        where: { userId: enrollment.userId, examId: ex.id, passed: true },
        select: { id: true },
      });
      if (!passed) return;
    }

    await this.prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
    // Issue the certificate once per student per course. The service
    // itself refuses courses without an assigned (non-bank) exam.
    await this.certs.issueForEnrollment(enrollmentId);
  }

  /** My certificates — includes revoked ones (flagged) so students see status. */
  @Get('certificates')
  certificates(@CurrentUser() user: AuthUser) {
    return this.prisma.certificate.findMany({
      where: { userId: user.id },
      orderBy: { issuedAt: 'desc' },
      select: {
        id: true, certNo: true, studentName: true, courseTitle: true,
        teacherName: true, courseSlug: true, issuedAt: true, revokedAt: true,
      },
    });
  }

  /** Download the certificate PDF (?lang=en|so, default en). */
  @Get('certificates/:id/pdf')
  async certificatePdf(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Query('lang') lang?: string,
  ) {
    const cert = await this.certs.findForUser(user.id, id);
    const pdf = await this.certs.pdf(cert, lang === 'so' ? 'so' : 'en');
    return new StreamableFile(pdf, {
      type: 'application/pdf',
      disposition: `attachment; filename="certificate-${cert.certNo}.pdf"`,
    });
  }
}
