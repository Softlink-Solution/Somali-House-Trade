import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import type { Request } from 'express';
import { clientIp } from './common/client-ip';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { HealthModule } from './health/health.module';
import { RealtimeModule } from './realtime/realtime.module';
import { AuditModule } from './audit/audit.module';
import { EmailModule } from './email/email.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { AreasModule } from './areas/areas.module';
import { CatalogModule } from './catalog/catalog.module';
import { ReportsModule } from './reports/reports.module';
import { LearnModule } from './learn/learn.module';
import { CertificatesModule } from './certificates/certificates.module';
import { WebhooksModule } from './webhooks/webhooks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Baseline rate limit per real client IP (CF-Connecting-IP via tunnel,
    // see src/common/client-ip.ts). Auth routes tighten this further.
    ThrottlerModule.forRoot([
      { ttl: 60_000, limit: 300, getTracker: (req) => clientIp(req as Request) },
    ]),
    PrismaModule,
    RedisModule,
    AuditModule,
    EmailModule,
    AuthModule,
    AdminModule,
    AreasModule,
    CatalogModule,
    ReportsModule,
    LearnModule,
    CertificatesModule,
    WebhooksModule,
    HealthModule,
    RealtimeModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
