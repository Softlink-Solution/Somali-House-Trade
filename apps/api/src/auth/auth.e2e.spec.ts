/**
 * Phase 1 e2e: proves every role is refused what it should not reach
 * (docs/PLAN.md section 4) and that staff roles are confined to 2FA setup
 * until two-factor is enabled (PLAN.md section 9).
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
import * as OTPAuth from 'otpauth';
import { randomBytes } from 'node:crypto';

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://sth:sth_dev_password@localhost:5432/somali_trade_house_test';
process.env.SESSION_SECRET ??= 'e2e-test-secret-not-for-production';
process.env.EMAIL_TRANSPORT ??= 'mailpit';

import { AppModule } from '../app.module';
import { PrismaService } from '../prisma/prisma.service';
import { encryptSecret, sha256 } from '../common/crypto';
import { SESSION_COOKIE } from '../common/session-cookie';

const RUN = !!process.env.RUN_E2E;
const ARGON2 = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;
const STAFF = new Set(['SUPER_ADMIN', 'ADMIN', 'FINANCE', 'SUPPORT', 'TEACHER']);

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
  // Staff fixtures have 2FA enabled, so password login returns a challenge;
  // these tests use direct sessions instead (see sessionAgent).
  expect(res.body.twoFactorRequired).toBe(false);
  return agent;
}

describe.skipIf(!RUN)('Phase 1 auth + role matrix (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const password = 'Test1234';
  let passwordHash: string;
  const users: Record<string, { id: string; email: string }> = {};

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

    // One user per role. Staff fixtures get 2FA enabled directly in the DB
    // (secret encrypted like production) so they can hold real sessions.
    for (const [key, role] of [
      ['super', 'SUPER_ADMIN'],
      ['admin', 'ADMIN'],
      ['finance', 'FINANCE'],
      ['support', 'SUPPORT'],
      ['teacher', 'TEACHER'],
      ['student', 'STUDENT'],
      // Staff account WITHOUT 2FA — used by the mandatory-2FA tests.
      ['adminNo2fa', 'ADMIN'],
    ] as const) {
      const email = `e2e-${key}@example.com`;
      const staff = STAFF.has(role);
      const with2fa = staff && key !== 'adminNo2fa';
      const secretB32 = with2fa ? new OTPAuth.Secret({ size: 20 }).base32 : null;
      const u = await prisma.user.upsert({
        where: { email },
        update: {
          role,
          passwordHash,
          twoFactorEnabled: with2fa,
          twoFactorSecret: secretB32 ? encryptSecret(secretB32) : null,
          recoveryCodes: null,
        },
        create: {
          email,
          name: `E2E ${key}`,
          role,
          passwordHash,
          emailVerifiedAt: new Date(),
          twoFactorEnabled: with2fa,
          twoFactorSecret: secretB32 ? encryptSecret(secretB32) : null,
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

  /** Session for a fixture user, injected straight into the cookie jar. */
  async function sessionAgent(key: string): Promise<Agent> {
    const token = randomBytes(32).toString('base64url');
    await prisma.session.create({
      data: {
        id: sha256(token),
        userId: users[key].id,
        expiresAt: new Date(Date.now() + 3600_000),
      },
    });
    const agent = request.agent(app.getHttpServer());
    agent.set('Cookie', `${SESSION_COOKIE}=${token}`);
    return agent;
  }

  it('rejects unauthenticated requests', async () => {
    await request(app.getHttpServer()).get('/api/auth/me').expect(401);
    await request(app.getHttpServer()).get('/api/admin/users').expect(401);
  });

  it('registers a student and logs in', async () => {
    const email = `e2e-new-${Date.now()}@example.com`;
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'New Student', email, password: 'Test1234' })
      .expect(201);
    const agent = await loginAgent(app, email, password);
    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user.role).toBe('STUDENT');
  });

  it('enforces the role matrix on every protected area', async () => {
    const agents: Record<string, Agent> = {};
    for (const key of ['super', 'admin', 'finance', 'support', 'teacher']) {
      agents[key] = await sessionAgent(key);
    }
    agents.student = await loginAgent(app, 'e2e-student@example.com', password);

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

  it('confines staff without 2FA to setup endpoints only', async () => {
    const agent = await sessionAgent('adminNo2fa');

    // Identity + setup endpoints stay reachable.
    await agent.get('/api/auth/me').expect(200);
    const setup = await agent.post('/api/auth/2fa/setup').expect(201);
    expect(setup.body.secret).toBeTruthy();

    // Everything the role could otherwise reach is refused with the
    // setup-required code; areas the role never had stay plain 403.
    for (const [path, own] of [
      ['/api/admin/users', true],
      ['/api/admin/overview', true],
      ['/api/support/tickets', true],
      ['/api/finance/overview', false],
    ] as const) {
      const res = await agent.get(path).expect(403);
      if (own) {
        expect(res.body.code).toBe('TWO_FACTOR_SETUP_REQUIRED');
      }
    }

    // Complete setup with a real TOTP code, then access opens up.
    const secretB32 = setup.body.secret as string;
    const totp = new OTPAuth.TOTP({
      issuer: 'Somali Trade House',
      label: users.adminNo2fa.email,
      secret: OTPAuth.Secret.fromBase32(secretB32),
    });
    await agent
      .post('/api/auth/2fa/enable')
      .send({ code: totp.generate() })
      .expect(201);

    await agent.get('/api/admin/users').expect(200);
  });

  it('rejects invite creation for SUPER_ADMIN and duplicate emails', async () => {
    const admin = await sessionAgent('admin');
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
