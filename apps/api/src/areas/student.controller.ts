import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';

@ApiTags('student')
@Controller('student')
@Roles('STUDENT')
export class StudentController {
  /** Enrolments land in Phase 3; the endpoint proves role scoping now. */
  @Get('enrollments')
  enrollments(@CurrentUser() user: AuthUser) {
    return { userId: user.id, items: [] as unknown[] };
  }
}
