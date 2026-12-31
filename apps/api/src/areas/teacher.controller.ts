import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';

class UpdateProfileDto {
  @IsOptional() @IsString() @MaxLength(2000)
  bio?: string;
}

class CourseImageDto {
  @IsOptional() @IsString() @MaxLength(500)
  imageUrl?: string | null;
}

@ApiTags('teacher')
@Controller('teacher')
@Roles('TEACHER')
export class TeacherController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('profile')
  async profile(@CurrentUser() user: AuthUser) {
    const profile = await this.prisma.teacherProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });
    return { profile, user: { id: user.id, name: user.name, email: user.email } };
  }

  @Patch('profile')
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.prisma.teacherProfile.update({
      where: { userId: user.id },
      data: { bio: dto.bio ?? null },
    });
  }

  /** Own courses — for the image manager and course builder. */
  @Get('courses')
  courses(@CurrentUser() user: AuthUser) {
    return this.prisma.course.findMany({
      where: { teacherId: user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        imageUrl: true,
        status: true,
        priceCents: true,
        modules: { select: { _count: { select: { lessons: true } } } },
      },
    });
  }

  /** Replace the cover image of a course the teacher owns. */
  @Patch('courses/:id/image')
  async setCourseImage(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: CourseImageDto,
  ) {
    const imageUrl = dto.imageUrl ?? null;
    if (imageUrl !== null && !/^\/(img|brand|uploads)\/[\w./-]+$/.test(imageUrl)) {
      throw new BadRequestException('imageUrl must be a self-hosted path like /img/course/x.webp');
    }
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course || course.teacherId !== user.id) throw new NotFoundException('Course not found');
    return this.prisma.course.update({
      where: { id },
      data: { imageUrl },
      select: { id: true, slug: true, imageUrl: true },
    });
  }
}
