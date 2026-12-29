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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Baseline rate limit per real client IP (CF-Connecting-IP via tunnel,
    // see src/common/client-ip.ts); tighten per-route as auth lands in Phase 1.
    ThrottlerModule.forRoot([
      { ttl: 60_000, limit: 300, getTracker: (req) => clientIp(req as Request) },
    ]),
    PrismaModule,
    RedisModule,
    HealthModule,
    RealtimeModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
