import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { EnrollmentStatus, Prisma } from '@prisma/client';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';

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
  constructor(private readonly prisma: PrismaService) {}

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
        status: 'PUBLISHED',
        OR: [{ id: courseId }, { slug: courseId }],
      },
      select: {
        id: true,
        slug: true,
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

    // Auto-complete the enrolment when every lesson is done.
    const [total, done] = await Promise.all([
      this.prisma.lesson.count({ where: { module: { courseId: lesson.module.courseId } } }),
      this.prisma.lessonProgress.count({
        where: { enrollmentId: enrollment.id, completedAt: { not: null } },
      }),
    ]);
    if (total > 0 && done >= total && enrollment.status !== EnrollmentStatus.COMPLETED) {
      await this.prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });
    }

    return { lessonId, positionSec: row.positionSec, completedAt: row.completedAt };
  }

  /** My certificates (issued in a later sub-step of Phase 3). */
  @Get('certificates')
  certificates(@CurrentUser() user: AuthUser) {
    return this.prisma.certificate.findMany({
      where: { userId: user.id, revokedAt: null },
      orderBy: { issuedAt: 'desc' },
      include: { course: { select: { slug: true, title: true } } },
    });
  }
}
