import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { LessonKind, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { clientIp } from '../common/client-ip';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';

const KINDS = ['VIDEO', 'PDF', 'TEXT', 'QUIZ'] as const;

class CreateModuleDto {
  @IsString() @MaxLength(200)
  title!: string;
}

class UpdateModuleDto {
  @IsOptional() @IsString() @MaxLength(200)
  title?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  sortOrder?: number;
}

class LessonDto {
  @IsString() @MaxLength(300)
  title!: string;

  @IsOptional() @IsIn(KINDS)
  kind?: LessonKind;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100000)
  durationMin?: number | null;

  /** YouTube/provider URL — video is never self-hosted. */
  @IsOptional() @IsUrl({ require_tld: false }) @MaxLength(500)
  videoUrl?: string | null;

  /** TEXT lessons / PDF description / source link. */
  @IsOptional() @IsString() @MaxLength(20000)
  content?: string | null;

  @IsOptional() @IsBoolean()
  isPreview?: boolean;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  sortOrder?: number;
}

class UpdateLessonDto {
  @IsOptional() @IsString() @MaxLength(300)
  title?: string;

  @IsOptional() @IsIn(KINDS)
  kind?: LessonKind;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100000)
  durationMin?: number | null;

  @IsOptional() @IsUrl({ require_tld: false }) @MaxLength(500)
  videoUrl?: string | null;

  @IsOptional() @IsString() @MaxLength(20000)
  content?: string | null;

  @IsOptional() @IsBoolean()
  isPreview?: boolean;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  sortOrder?: number;
}

const MODULE_SELECT = {
  id: true,
  title: true,
  sortOrder: true,
  lessons: {
    orderBy: { sortOrder: 'asc' as const },
    select: {
      id: true,
      title: true,
      kind: true,
      durationMin: true,
      videoUrl: true,
      content: true,
      isPreview: true,
      sortOrder: true,
      _count: { select: { progress: true } },
    },
  },
} satisfies Prisma.ModuleSelect;

/**
 * Course builder — teachers edit only their own courses (ownership is
 * enforced here on the server, never trusted from the client).
 * Deleting a lesson/module that students have progress on is refused so
 * progress is never silently erased; reorder only touches sortOrder.
 */
@ApiTags('teacher')
@Controller('teacher')
@Roles('TEACHER')
export class CourseBuilderController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /** Ownership check — teachers may only touch courses they own. */
  private async ownedCourse(user: AuthUser, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, teacherId: true, title: true, slug: true, status: true, approvalNote: true, imageUrl: true, description: true },
    });
    if (!course || course.teacherId !== user.id) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  private async ownedModule(user: AuthUser, moduleId: string) {
    const mod = await this.prisma.module.findUnique({
      where: { id: moduleId },
      select: { id: true, courseId: true, course: { select: { teacherId: true } } },
    });
    if (!mod || mod.course.teacherId !== user.id) {
      throw new NotFoundException('Module not found');
    }
    return mod;
  }

  private async ownedLesson(user: AuthUser, lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        moduleId: true,
        module: { select: { courseId: true, course: { select: { teacherId: true } } } },
      },
    });
    if (!lesson || lesson.module.course.teacherId !== user.id) {
      throw new NotFoundException('Lesson not found');
    }
    return lesson;
  }

  /** Full builder view: course meta + ordered modules/lessons. */
  @Get('courses/:id/builder')
  async builder(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const course = await this.ownedCourse(user, id);
    const modules = await this.prisma.module.findMany({
      where: { courseId: course.id },
      orderBy: { sortOrder: 'asc' },
      select: MODULE_SELECT,
    });
    return { course, modules };
  }

  /**
   * Submit a course for admin review: DRAFT/REJECTED → PENDING_REVIEW.
   * Requires a cover image, a description and at least one lesson.
   * Teachers can never set PUBLISHED — only an admin can.
   */
  @Post('courses/:id/submit')
  async submitForReview(@CurrentUser() user: AuthUser, @Param('id') id: string, @Req() req: Request) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      select: {
        id: true, teacherId: true, slug: true, title: true, status: true,
        imageUrl: true, description: true,
        _count: { select: { modules: true } },
      },
    });
    if (!course || course.teacherId !== user.id) throw new NotFoundException('Course not found');
    if (course.status !== 'DRAFT' && course.status !== 'REJECTED') {
      throw new BadRequestException({
        code: 'INVALID_SUBMIT_STATE',
        message: `Course cannot be submitted from status ${course.status}`,
      });
    }
    const missing: string[] = [];
    if (!course.imageUrl) missing.push('cover image');
    if (!course.description?.trim()) missing.push('description');
    const lessonCount = await this.prisma.lesson.count({
      where: { module: { courseId: course.id } },
    });
    if (lessonCount === 0) missing.push('at least one lesson');
    if (missing.length) {
      throw new BadRequestException({
        code: 'SUBMIT_REQUIREMENTS',
        message: `Missing requirements: ${missing.join(', ')}`,
      });
    }

    const updated = await this.prisma.course.update({
      where: { id: course.id },
      data: { status: 'PENDING_REVIEW', approvalNote: null },
      select: { id: true, slug: true, status: true },
    });
    await this.audit.log({
      actorId: user.id,
      action: 'teacher.course.submitted',
      entity: 'course',
      entityId: course.id,
      metadata: { slug: course.slug, title: course.title },
      ip: clientIp(req),
    });
    return updated;
  }

  @Post('courses/:id/modules')
  async addModule(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: CreateModuleDto) {
    const course = await this.ownedCourse(user, id);
    const max = await this.prisma.module.aggregate({
      where: { courseId: course.id },
      _max: { sortOrder: true },
    });
    return this.prisma.module.create({
      data: { courseId: course.id, title: dto.title.trim(), sortOrder: (max._max.sortOrder ?? -1) + 1 },
      select: MODULE_SELECT,
    });
  }

  @Patch('modules/:moduleId')
  async updateModule(
    @CurrentUser() user: AuthUser,
    @Param('moduleId') moduleId: string,
    @Body() dto: UpdateModuleDto,
  ) {
    await this.ownedModule(user, moduleId);
    return this.prisma.module.update({
      where: { id: moduleId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
      select: MODULE_SELECT,
    });
  }

  @Delete('modules/:moduleId')
  async deleteModule(@CurrentUser() user: AuthUser, @Param('moduleId') moduleId: string) {
    await this.ownedModule(user, moduleId);
    const withProgress = await this.prisma.lessonProgress.count({
      where: { lesson: { moduleId } },
    });
    if (withProgress > 0) {
      throw new ConflictException({
        code: 'MODULE_HAS_PROGRESS',
        message: 'This module has student progress and cannot be deleted.',
      });
    }
    await this.prisma.module.delete({ where: { id: moduleId } });
    return { deleted: true };
  }

  @Post('modules/:moduleId/lessons')
  async addLesson(
    @CurrentUser() user: AuthUser,
    @Param('moduleId') moduleId: string,
    @Body() dto: LessonDto,
  ) {
    await this.ownedModule(user, moduleId);
    const max = await this.prisma.lesson.aggregate({
      where: { moduleId },
      _max: { sortOrder: true },
    });
    const { title, kind, durationMin, videoUrl, content, isPreview, sortOrder } = dto;
    return this.prisma.lesson.create({
      data: {
        moduleId,
        title: title.trim(),
        kind: kind ?? 'VIDEO',
        durationMin: durationMin ?? null,
        videoUrl: videoUrl ?? null,
        content: content ?? null,
        isPreview: isPreview ?? false,
        sortOrder: sortOrder ?? (max._max.sortOrder ?? -1) + 1,
      },
      select: {
        id: true, title: true, kind: true, durationMin: true,
        videoUrl: true, content: true, isPreview: true, sortOrder: true,
      },
    });
  }

  @Patch('lessons/:lessonId')
  async updateLesson(
    @CurrentUser() user: AuthUser,
    @Param('lessonId') lessonId: string,
    @Body() dto: UpdateLessonDto,
  ) {
    await this.ownedLesson(user, lessonId);
    const data: Prisma.LessonUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.kind !== undefined) data.kind = dto.kind;
    if (dto.durationMin !== undefined) data.durationMin = dto.durationMin;
    if (dto.videoUrl !== undefined) data.videoUrl = dto.videoUrl;
    if (dto.content !== undefined) data.content = dto.content;
    if (dto.isPreview !== undefined) data.isPreview = dto.isPreview;
    if (dto.sortOrder !== undefined) data.sortOrder = dto.sortOrder;
    if (Object.keys(data).length === 0) throw new BadRequestException('Nothing to update');
    return this.prisma.lesson.update({
      where: { id: lessonId },
      data,
      select: {
        id: true, title: true, kind: true, durationMin: true,
        videoUrl: true, content: true, isPreview: true, sortOrder: true,
      },
    });
  }

  @Delete('lessons/:lessonId')
  async deleteLesson(@CurrentUser() user: AuthUser, @Param('lessonId') lessonId: string) {
    await this.ownedLesson(user, lessonId);
    const progress = await this.prisma.lessonProgress.count({ where: { lessonId } });
    if (progress > 0) {
      throw new ConflictException({
        code: 'LESSON_HAS_PROGRESS',
        message: 'This lesson has student progress and cannot be deleted.',
      });
    }
    await this.prisma.lesson.delete({ where: { id: lessonId } });
    return { deleted: true };
  }
}
