/**
 * One-off: create (or reset) a role test account for dashboard QA.
 * Role dashboards redirect to the role home, so each role needs its own login.
 *
 *   pnpm --filter api exec tsx --env-file=.env scripts/make-test-user.ts <email> <password> <ROLE> [name]
 *   e.g. ... scripts/make-test-user.ts teacher@example.com Teacher-1212 TEACHER "Test Teacher"
 */
import { PrismaClient, Role } from '@prisma/client';
import { hash } from '@node-rs/argon2';

const prisma = new PrismaClient();
const ARGON2_OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

const main = async () => {
  const [email = '', password = '', roleArg = 'STUDENT', name = 'Test User'] = process.argv.slice(2);
  const role = roleArg.toUpperCase() as Role;
  if (!email.includes('@') || password.length < 8 || !(role in Role)) {
    console.error('Usage: make-test-user.ts <email> <password> <ROLE> [name]  (ROLE: STUDENT|TEACHER|FINANCE|SUPPORT|ADMIN|SUPER_ADMIN)');
    process.exit(1);
  }
  const passwordHash = await hash(password, ARGON2_OPTS);
  const user = await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash, role, twoFactorEnabled: false, twoFactorSecret: null },
    create: {
      email: email.toLowerCase(),
      name,
      passwordHash,
      role,
      emailVerifiedAt: new Date(),
    },
  });
  console.log('test user ready:', user.email, user.role);
};

main().finally(() => prisma.$disconnect());
