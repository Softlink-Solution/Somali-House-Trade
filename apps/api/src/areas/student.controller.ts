import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('student')
@Controller('student')
@Roles('STUDENT')
export class StudentController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('enrollments')
  async enrollments(@CurrentUser() user: AuthUser) {
    const items = await this.prisma.enrollment.findMany({
      where: { userId: user.id },
      orderBy: { enrolledAt: 'desc' },
      select: {
        id: true,
        status: true,
        enrolledAt: true,
        completedAt: true,
        course: { select: { id: true, slug: true, title: true, imageUrl: true } },
        _count: { select: { progress: { where: { completedAt: { not: null } } } } },
      },
    });
    return { userId: user.id, items };
  }
}
