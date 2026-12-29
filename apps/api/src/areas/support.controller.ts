import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators';

@ApiTags('support')
@Controller('support')
// Support staff + admins (admins handle escalations per PLAN.md section 4).
@Roles('SUPPORT', 'ADMIN')
export class SupportController {
  /** Ticket/chat data lands in Phase 5; stub proves the role gate now. */
  @Get('tickets')
  tickets() {
    return { items: [] as unknown[] };
  }
}
