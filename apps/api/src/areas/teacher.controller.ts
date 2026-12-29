import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';

class UpdateProfileDto {
  @IsOptional() @IsString() @MaxLength(2000)
  bio?: string;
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
}
