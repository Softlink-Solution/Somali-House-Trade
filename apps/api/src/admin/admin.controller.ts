import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import type { Request } from 'express';
import type { Role } from '@sth/shared';
import { AdminService, type InviteDto } from './admin.service';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';
import { clientIp } from '../common/client-ip';

class ListUsersQuery {
  @IsOptional() @IsIn(['SUPER_ADMIN', 'ADMIN', 'FINANCE', 'SUPPORT', 'TEACHER', 'STUDENT'])
  role?: Role;

  @IsOptional() @IsString() @MaxLength(120)
  q?: string;

  @IsOptional()
  take?: number;

  @IsOptional()
  skip?: number;
}

class CreateInviteDto {
  @IsEmail() @MaxLength(254)
  email!: string;

  @IsIn(['ADMIN', 'FINANCE', 'SUPPORT', 'TEACHER'])
  role!: InviteDto['role'];

  @IsOptional() @IsIn(['en', 'so'])
  locale?: string;
}

class SetRoleDto {
  @IsIn(['ADMIN', 'FINANCE', 'SUPPORT', 'TEACHER', 'STUDENT'])
  role!: Role;
}

class RevokeCertificateDto {
  @IsString() @MaxLength(500)
  reason!: string;
}

class ReviewCourseDto {
  @IsIn(['approve', 'reject'])
  action!: 'approve' | 'reject';

  @IsOptional() @IsString() @MaxLength(2000)
  note?: string;
}

class ImageUrlDto {
  // Self-hosted path only (e.g. /img/course/x.webp) or null to clear.
  @IsOptional() @IsString() @MaxLength(500)
  imageUrl?: string | null;
}

/** Admin area — ADMIN and SUPER_ADMIN only (RolesGuard bypass for SUPER_ADMIN). */
@ApiTags('admin')
@Controller('admin')
@Roles('ADMIN')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('overview')
  overview() {
    return this.admin.dashboardStats();
  }

  @Get('users')
  users(@Query() query: ListUsersQuery) {
    return this.admin.listUsers({
      role: query.role,
      q: query.q,
      take: query.take ? Number(query.take) : undefined,
      skip: query.skip ? Number(query.skip) : undefined,
    });
  }

  @Get('invitations')
  invitations() {
    return this.admin.listInvitations();
  }

  @Post('invitations')
  invite(
    @Body() dto: CreateInviteDto,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.admin.createInvitation(dto, actor, clientIp(req));
  }

  @Delete('invitations/:id')
  revoke(
    @Param('id') id: string,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.admin.revokeInvitation(id, actor, clientIp(req));
  }

  @Get('certificates')
  certificates() {
    return this.admin.listCertificates();
  }

  @Post('certificates/:id/revoke')
  revokeCertificate(
    @Param('id') id: string,
    @Body() dto: RevokeCertificateDto,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.admin.revokeCertificate(id, dto.reason, actor, clientIp(req));
  }

  @Get('courses')
  courses(@Query('status') status?: string) {
    return this.admin.listCourses(status);
  }

  @Get('categories')
  categories() {
    return this.admin.listCategories();
  }

  @Post('courses/:id/review')
  reviewCourse(
    @Param('id') id: string,
    @Body() dto: ReviewCourseDto,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.admin.reviewCourse(id, dto.action, dto.note, actor, clientIp(req));
  }

  @Post('courses/:id/unpublish')
  unpublishCourse(
    @Param('id') id: string,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.admin.unpublishCourse(id, actor, clientIp(req));
  }

  @Patch('courses/:id/image')
  setCourseImage(
    @Param('id') id: string,
    @Body() dto: ImageUrlDto,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.admin.setCourseImage(id, dto.imageUrl ?? null, actor, clientIp(req));
  }

  @Patch('categories/:id/image')
  setCategoryImage(
    @Param('id') id: string,
    @Body() dto: ImageUrlDto,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.admin.setCategoryImage(id, dto.imageUrl ?? null, actor, clientIp(req));
  }

  @Patch('users/:id/role')
  setRole(
    @Param('id') id: string,
    @Body() dto: SetRoleDto,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.admin.setUserRole(id, dto.role, actor, clientIp(req));
  }
}
