import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators';

@ApiTags('finance')
@Controller('finance')
@Roles('FINANCE')
export class FinanceController {
  /** Payment data lands in Phase 4; stub proves the role gate now. */
  @Get('overview')
  overview() {
    return { revenue: {}, transactions: [], note: 'Payments arrive in Phase 4' };
  }
}
