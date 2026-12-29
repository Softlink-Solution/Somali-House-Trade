/**
 * Seed the first SUPER_ADMIN. Reads credentials from stdin (one per line:
 * email, name, password) so the password is never a CLI argument.
 *
 *   printf 'admin@example.com\nAdmin Name\nStr0ng!Pass\n' | pnpm --filter api exec tsx --env-file=.env scripts/create-super-admin.ts
 */
import 'dotenv/config';
import { hash } from '@node-rs/argon2';
import { PrismaClient } from '@prisma/client';

const ARGON2_OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

async function readStdinLines(): Promise<string[]> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8').split(/\r?\n/).map((l) => l.trim());
}

async function main() {
  const prisma = new PrismaClient();
  try {
    const [email = '', name = '', password = ''] = await readStdinLines();
    const normalizedEmail = email.toLowerCase();

    if (!normalizedEmail.includes('@') || name.length < 2 || password.length < 8) {
      throw new Error(
        'Usage: echo credentials on stdin — email, name, password (one per line). ' +
          'Password must be 8+ chars.',
      );
    }
    const passwordHash = await hash(password, ARGON2_OPTS);
    const user = await prisma.user.upsert({
      where: { email: normalizedEmail },
      update: { role: 'SUPER_ADMIN', passwordHash },
      create: {
        email: normalizedEmail,
        name,
        passwordHash,
        role: 'SUPER_ADMIN',
        emailVerifiedAt: new Date(),
      },
    });
    console.log(`SUPER_ADMIN ready: ${user.email} (${user.id})`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
