/**
 * One-off: create (or reset) a STUDENT test account for dashboard QA.
 *   pnpm --filter api exec tsx --env-file=.env scripts/make-student.ts
 */
import { PrismaClient } from '@prisma/client';
import { hash } from '@node-rs/argon2';

const prisma = new PrismaClient();
const EMAIL = 'student@example.com';
const PASSWORD = 'Student-1212';
const ARGON2_OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

const main = async () => {
  const passwordHash = await hash(PASSWORD, ARGON2_OPTS);
  const user = await prisma.user.upsert({
    where: { email: EMAIL },
    update: { passwordHash, role: 'STUDENT', twoFactorEnabled: false, twoFactorSecret: null },
    create: {
      email: EMAIL,
      name: 'Test Student',
      passwordHash,
      role: 'STUDENT',
      emailVerifiedAt: new Date(),
    },
  });
  console.log('student ready:', user.email, user.role);
};

main().finally(() => prisma.$disconnect());
