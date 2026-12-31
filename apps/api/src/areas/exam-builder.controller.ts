import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';

class ExamConfigDto {
  @IsString() @MaxLength(200)
  title!: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100)
  passScore?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(20)
  maxAttempts?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(720)
  cooldownHours?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(600)
  timeLimitMin?: number | null;

  @IsOptional() @IsBoolean()
  isBank?: boolean;
}

class UpdateExamDto {
  @IsOptional() @IsString() @MaxLength(200)
  title?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100)
  passScore?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(20)
  maxAttempts?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(720)
  cooldownHours?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(600)
  timeLimitMin?: number | null;

  @IsOptional() @IsBoolean()
  isBank?: boolean;
}

class QuestionDto {
  @IsString() @MaxLength(2000)
  text!: string;

  @IsArray() @ArrayMinSize(2) @IsString({ each: true })
  options!: string[];

  @Type(() => Number) @IsInt() @Min(0)
  correctIndex!: number;
}

class UpdateQuestionDto {
  @IsOptional() @IsString() @MaxLength(2000)
  text?: string;

  @IsOptional() @IsArray() @ArrayMinSize(2) @IsString({ each: true })
  options?: string[];

  @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  correctIndex?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  sortOrder?: number;
}

class ImportDto {
  @IsString()
  sourceExamId!: string;
}

const EXAM_LIST_SELECT = {
  id: true,
  courseId: true,
  title: true,
  passScore: true,
  maxAttempts: true,
  cooldownHours: true,
  timeLimitMin: true,
  isBank: true,
  _count: { select: { questions: true, attempts: true } },
} satisfies Prisma.ExamSelect;

/**
 * Exam builder — teachers manage exams/question banks for their own
 * courses only (ownership enforced server-side). correctIndex is only
 * ever returned here; student endpoints never expose it.
 */
@ApiTags('teacher')
@Controller('teacher')
@Roles('TEACHER')
export class ExamBuilderController {
  constructor(private readonly prisma: PrismaService) {}

  private async ownedCourse(user: AuthUser, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, teacherId: true },
    });
    if (!course || course.teacherId !== user.id) throw new NotFoundException('Course not found');
    return course;
  }

  private async ownedExam(user: AuthUser, examId: string) {
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      select: { id: true, courseId: true, course: { select: { teacherId: true } } },
    });
    if (!exam || exam.course.teacherId !== user.id) throw new NotFoundException('Exam not found');
    return exam;
  }

  private async ownedQuestion(user: AuthUser, questionId: string) {
    const q = await this.prisma.question.findUnique({
      where: { id: questionId },
      select: { id: true, examId: true, exam: { select: { course: { select: { teacherId: true } } } } },
    });
    if (!q || q.exam.course.teacherId !== user.id) throw new NotFoundException('Question not found');
    return q;
  }

  // ── Exams ──────────────────────────────────────────────────────────

  @Get('courses/:id/exams')
  async listExams(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    await this.ownedCourse(user, id);
    return this.prisma.exam.findMany({
      where: { courseId: id },
      orderBy: { id: 'asc' },
      select: EXAM_LIST_SELECT,
    });
  }

  @Post('courses/:id/exams')
  async createExam(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: ExamConfigDto) {
    await this.ownedCourse(user, id);
    return this.prisma.exam.create({
      data: {
        courseId: id,
        title: dto.title.trim(),
        passScore: dto.passScore ?? 70,
        maxAttempts: dto.maxAttempts ?? 3,
        cooldownHours: dto.cooldownHours ?? 24,
        timeLimitMin: dto.timeLimitMin ?? null,
        isBank: dto.isBank ?? false,
      },
      select: EXAM_LIST_SELECT,
    });
  }

  @Get('exams/:examId')
  async getExam(@CurrentUser() user: AuthUser, @Param('examId') examId: string) {
    await this.ownedExam(user, examId);
    return this.prisma.exam.findUnique({
      where: { id: examId },
      select: {
        ...EXAM_LIST_SELECT,
        questions: { orderBy: { sortOrder: 'asc' } },
      },
    });
  }

  @Patch('exams/:examId')
  async updateExam(@CurrentUser() user: AuthUser, @Param('examId') examId: string, @Body() dto: UpdateExamDto) {
    await this.ownedExam(user, examId);
    const data: Prisma.ExamUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.passScore !== undefined) data.passScore = dto.passScore;
    if (dto.maxAttempts !== undefined) data.maxAttempts = dto.maxAttempts;
    if (dto.cooldownHours !== undefined) data.cooldownHours = dto.cooldownHours;
    if (dto.timeLimitMin !== undefined) data.timeLimitMin = dto.timeLimitMin;
    if (dto.isBank !== undefined) data.isBank = dto.isBank;
    if (Object.keys(data).length === 0) throw new BadRequestException('Nothing to update');
    return this.prisma.exam.update({ where: { id: examId }, data, select: EXAM_LIST_SELECT });
  }

  @Delete('exams/:examId')
  async deleteExam(@CurrentUser() user: AuthUser, @Param('examId') examId: string) {
    await this.ownedExam(user, examId);
    const attempts = await this.prisma.attempt.count({ where: { examId } });
    if (attempts > 0) {
      throw new BadRequestException({
        code: 'EXAM_HAS_ATTEMPTS',
        message: 'This exam has student attempts and cannot be deleted — past results must be preserved.',
      });
    }
    await this.prisma.exam.delete({ where: { id: examId } });
    return { deleted: true };
  }

  // ── Questions ──────────────────────────────────────────────────────

  @Post('exams/:examId/questions')
  async addQuestion(@CurrentUser() user: AuthUser, @Param('examId') examId: string, @Body() dto: QuestionDto) {
    const exam = await this.ownedExam(user, examId);
    if (dto.correctIndex >= dto.options.length) {
      throw new BadRequestException('correctIndex out of range');
    }
    const max = await this.prisma.question.aggregate({ where: { examId }, _max: { sortOrder: true } });
    return this.prisma.question.create({
      data: {
        examId,
        text: dto.text.trim(),
        options: dto.options.map((o) => o.trim()),
        correctIndex: dto.correctIndex,
        sortOrder: (max._max.sortOrder ?? -1) + 1,
      },
    });
  }

  /** Copy questions from another exam/bank into this exam (snapshot). */
  @Post('exams/:examId/questions/import')
  async importQuestions(@CurrentUser() user: AuthUser, @Param('examId') examId: string, @Body() dto: ImportDto) {
    const exam = await this.ownedExam(user, examId);
    const source = await this.ownedExam(user, dto.sourceExamId);
    if (source.id === exam.id) throw new BadRequestException('Cannot import from the same exam');
    const questions = await this.prisma.question.findMany({
      where: { examId: source.id },
      orderBy: { sortOrder: 'asc' },
    });
    if (questions.length === 0) throw new BadRequestException('Source exam has no questions');
    const max = await this.prisma.question.aggregate({ where: { examId }, _max: { sortOrder: true } });
    let order = max._max.sortOrder ?? -1;
    await this.prisma.question.createMany({
      data: questions.map((q) => ({
        examId: exam.id,
        text: q.text,
        options: q.options as Prisma.InputJsonValue,
        correctIndex: q.correctIndex,
        sortOrder: ++order,
      })),
    });
    return { imported: questions.length };
  }

  @Patch('questions/:questionId')
  async updateQuestion(@CurrentUser() user: AuthUser, @Param('questionId') questionId: string, @Body() dto: UpdateQuestionDto) {
    const q = await this.ownedQuestion(user, questionId);
    const data: Prisma.QuestionUpdateInput = {};
    if (dto.text !== undefined) data.text = dto.text.trim();
    if (dto.options !== undefined) {
      if (dto.options.length < 2) throw new BadRequestException('At least 2 options required');
      data.options = dto.options.map((o) => o.trim());
    }
    const nextOptions = (dto.options ?? (await this.prisma.question.findUnique({ where: { id: q.id }, select: { options: true } }))!.options) as string[];
    const nextIndex = dto.correctIndex ?? (await this.prisma.question.findUnique({ where: { id: q.id }, select: { correctIndex: true } }))!.correctIndex;
    if (nextIndex >= nextOptions.length) throw new BadRequestException('correctIndex out of range');
    if (dto.correctIndex !== undefined) data.correctIndex = dto.correctIndex;
    if (dto.sortOrder !== undefined) data.sortOrder = dto.sortOrder;
    if (Object.keys(data).length === 0) throw new BadRequestException('Nothing to update');
    // Past attempts are unaffected: grading is snapshotted at submit time.
    return this.prisma.question.update({ where: { id: questionId }, data });
  }

  @Delete('questions/:questionId')
  async deleteQuestion(@CurrentUser() user: AuthUser, @Param('questionId') questionId: string) {
    await this.ownedQuestion(user, questionId);
    await this.prisma.question.delete({ where: { id: questionId } });
    return { deleted: true };
  }
}
