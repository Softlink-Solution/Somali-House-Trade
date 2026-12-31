/**
 * Phase 3 backfill — converts each course's legacy `curriculum` JSON
 * ([{ title, lessons: [{ title, durationMin, durationSec?, preview?,
 * videoUrl?, sourceUrl? }] }]) into real Module + Lesson rows.
 *
 * Idempotent: courses that already have modules are skipped, so teacher
 * edits made in the course builder are never clobbered.
 *
 *   pnpm --filter api exec tsx --env-file=.env scripts/sync-curriculum.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CurriculumLesson {
  title: string;
  durationMin?: number | null;
  preview?: boolean;
  videoUrl?: string;
  sourceUrl?: string;
}
interface CurriculumSection {
  title?: string;
  lessons?: CurriculumLesson[];
}

async function main() {
  const courses = await prisma.course.findMany({
    where: { curriculum: { not: null } },
    select: { id: true, slug: true, curriculum: true, modules: { select: { id: true } } },
  });

  let synced = 0;
  for (const course of courses) {
    if (course.modules.length > 0) {
      console.log(`  · ${course.slug} — already has modules, skipped`);
      continue;
    }
    const sections = (course.curriculum as CurriculumSection[] | null) ?? [];
    for (const [sIdx, section] of sections.entries()) {
      const lessons = section.lessons ?? [];
      if (lessons.length === 0) continue;
      const module = await prisma.module.create({
        data: {
          courseId: course.id,
          title: section.title?.trim() || `Module ${sIdx + 1}`,
          sortOrder: sIdx,
          lessons: {
            create: lessons.map((l, lIdx) => ({
              title: l.title,
              kind: l.videoUrl ? 'VIDEO' : 'TEXT',
              durationMin: l.durationMin ?? null,
              videoUrl: l.videoUrl ?? null,
              // Lessons without a playable video keep their source page link.
              content: l.videoUrl ? null : l.sourceUrl ?? null,
              isPreview: l.preview ?? false,
              sortOrder: lIdx,
            })),
          },
        },
      });
      console.log(`  ✓ ${course.slug} — module "${module.title}" (${lessons.length} lessons)`);
    }
    synced++;
  }
  console.log(`Done — ${synced} course(s) synced.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
