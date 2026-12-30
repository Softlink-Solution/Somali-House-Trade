import { PrismaClient } from '@prisma/client';
async function main() {
  const p = new PrismaClient();
  const rows = await p.course.findMany({ select: { slug: true, status: true } });
  console.log(rows);
  const cats = await p.category.findMany({ select: { slug: true } });
  console.log(cats.map((c) => c.slug));
  await p.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
