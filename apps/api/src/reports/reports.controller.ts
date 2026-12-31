import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles, type AuthUser } from '../auth/decorators';
import { ReportsService } from './reports.service';
import { RunReportDto, SaveReportDto } from './dto';

@ApiTags('reports')
@Controller('reports')
// SUPER_ADMIN bypasses RolesGuard; ADMIN + FINANCE get the builder (PLAN.md §6).
@Roles('ADMIN', 'FINANCE')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('metrics')
  metrics(@CurrentUser() user: AuthUser) {
    return { items: this.reports.metricsFor(user) };
  }

  @Post('run')
  run(@CurrentUser() user: AuthUser, @Body() dto: RunReportDto) {
    return this.reports.run(user, dto);
  }

  @Get('saved')
  async saved(@CurrentUser() user: AuthUser) {
    return { items: await this.reports.listSaved(user) };
  }

  @Post('saved')
  save(@CurrentUser() user: AuthUser, @Body() dto: SaveReportDto) {
    return this.reports.save(user, dto);
  }

  @Delete('saved/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.reports.remove(user, id);
  }
}
