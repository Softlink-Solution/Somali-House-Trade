import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';

/** Public catalogue endpoints (docs/PLAN.md section 5) — no auth required. */
@Module({
  controllers: [CatalogController],
})
export class CatalogModule {}
