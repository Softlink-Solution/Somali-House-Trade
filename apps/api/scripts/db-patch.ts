// Ad-hoc DB patch for QA scripts: tsx scripts/db-patch.ts '<json ops>'
// ops: [{"model":"course","id":"...","data":{"status":"PUBLISHED"}}]
import { PrismaClient } from '@prisma/client';

async function main() {
  const ops = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8')) as {
    model: string; id: string; data: Record<string, unknown>;
  }[];
  const prisma = new PrismaClient() as unknown as Record<string, { update: (a: unknown) => Promise<unknown> }>;
  for (const op of ops) {
    await prisma[op.model].update({ where: { id: op.id }, data: op.data });
  }
  await prisma.$disconnect();
  console.log('patched', ops.length);
}
main().catch((e) => { console.error(e); process.exit(1); });
