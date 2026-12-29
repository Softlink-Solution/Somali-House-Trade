/**
 * Phase 1 e2e: proves every role is refused what it should not reach
 * (docs/PLAN.md section 4). Requires a real Postgres + Redis:
 *
 *   1. createdb somali_trade_house_test   (see README "Tests")
 *   2. DATABASE_URL=...test pnpm --filter api prisma migrate deploy
 *   3. RUN_E2E=1 pnpm --filter api test
 *
 * The spec boots the full Nest app and exercises it over HTTP with
 * supertest — session cookies behave exactly as in production.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { hash } from '@node-rs/argon2';
import cookieParser from 'cookie-parser';

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sth:sth_dev_password@localhost:5432/somali_trade_house_test';
process.env.SESSION_SECRET ??= 'e2e-test-secret-not-for-production';
process.env.EMAIL_TRANSPORT ??= 'mailpit';

import { AppModule } from '../app.module';
import { PrismaService } from '../prisma/prisma.service';

const RUN = !!process.env.RUN_E2E;
const ARGON2 = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

type Agent = ReturnType<typeof request.agent>;

async function loginAgent(
  app: INestApplication,
  email: string,
  password: string,
): Promise<Agent> {
  const agent = request.agent(app.getHttpServer());
  const res = await agent
    .post('/api/auth/login')
    .send({ email, password })
    .expect(200);
  expect(res.body.twoFactorRequired).toBe(false);
  return agent;
}

describe.skipIf(!RUN)('Phase 1 auth + role matrix (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const password = 'Test1234';
  let passwordHash: string;
  const users: Record<string, { id: string }> = {};

  beforeAll(async () => {
    passwordHash = await hash(password, ARGON2);
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    await app.init();
    prisma = app.get(PrismaService);

    // One user per role, created directly (invite flow covered manually).
    for (const [key, role] of [
      ['super', 'SUPER_ADMIN'],
      ['admin', 'ADMIN'],
      ['finance', 'FINANCE'],
      ['support', 'SUPPORT'],
      ['teacher', 'TEACHER'],
      ['student', 'STUDENT'],
    ] as const) {
      const email = `e2e-${key}@example.com`;
      const u = await prisma.user.upsert({
        where: { email },
        update: { role, passwordHash },
        create: {
          email,
          name: `E2E ${key}`,
          role,
          passwordHash,
          emailVerifiedAt: new Date(),
        },
      });
      users[key] = u;
      if (role === 'TEACHER') {
        await prisma.teacherProfile.upsert({
          where: { userId: u.id },
          update: {},
          create: { userId: u.id },
        });
      }
    }
  }, 60_000);

  afterAll(async () => {
    await app?.close();
  });

  it('rejects unauthenticated requests', async () => {
    await request(app.getHttpServer()).get('/api/auth/me').expect(401);
    await request(app.getHttpServer()).get('/api/admin/users').expect(401);
  });

  it('registers, verifies nothing yet, and logs in a student', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'New Student',
        email: 'e2e-new@example.com',
        password: 'Test1234',
      })
      .expect(201);
    const agent = await loginAgent(app, 'e2e-new@example.com', password);
    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user.role).toBe('STUDENT');
  });

  it('enforces the role matrix on every protected area', async () => {
    const agents: Record<string, Agent> = {};
    for (const key of Object.keys(users)) {
      agents[key] = await loginAgent(app, `e2e-${key}@example.com`, password);
    }

    const areas: { path: string; allowed: string[] }[] = [
      { path: '/api/admin/overview', allowed: ['super', 'admin'] },
      { path: '/api/admin/users', allowed: ['super', 'admin'] },
      { path: '/api/teacher/profile', allowed: ['super', 'teacher'] },
      { path: '/api/student/enrollments', allowed: ['super', 'student'] },
      { path: '/api/finance/overview', allowed: ['super', 'finance'] },
      { path: '/api/support/tickets', allowed: ['super', 'admin', 'support'] },
    ];

    for (const area of areas) {
      for (const [key, agent] of Object.entries(agents)) {
        const expected = area.allowed.includes(key) ? 200 : 403;
        const res = await agent.get(area.path);
        expect(
          res.status,
          `${key} -> ${area.path} expected ${expected}, got ${res.status}`,
        ).toBe(expected);
      }
    }
  });

  it('rejects invite creation for SUPER_ADMIN and duplicate emails', async () => {
    const admin = await loginAgent(app, 'e2e-admin@example.com', password);
    await admin
      .post('/api/admin/invitations')
      .send({ email: 'x@example.com', role: 'SUPER_ADMIN' })
      .expect(400);
    await admin
      .post('/api/admin/invitations')
      .send({ email: 'e2e-student@example.com', role: 'ADMIN' })
      .expect(409);
  });

  it('blocks students from admin invite endpoints', async () => {
    const student = await loginAgent(app, 'e2e-student@example.com', password);
    await student
      .post('/api/admin/invitations')
      .send({ email: 'nope@example.com', role: 'ADMIN' })
      .expect(403);
  });
});
