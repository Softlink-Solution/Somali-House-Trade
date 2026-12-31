import { pageLocale, getCategories, getCourses, getTeachers, type CourseCardData } from '@/lib/catalog-api';
import { Hero } from '@/components/home/hero';
import { CategoryIndex } from '@/components/home/category-index';
import { PublicShell } from '@/components/public/public-shell';

export const metadata = { title: 'Home' };

export default async function HomePage() {
  const locale = await pageLocale();
  const [categories, allCourses, teachers] = await Promise.all([
    getCategories(),
    getCourses({ sort: 'newest', pageSize: 48 }),
    getTeachers(),
  ]);

  const cats = categories ?? [];
  const teacherList = teachers ?? [];
  const items = (allCourses?.items ?? []).filter((c) => !c.isSample);

  const coursesByCategory: Record<string, CourseCardData[]> = {};
  for (const c of items) {
    (coursesByCategory[c.category.slug] ??= []).push(c);
  }

  const totalCourses = cats.reduce((s, c) => s + c.courseCount, 0);

  return (
    <PublicShell locale={locale}>
      {/* gold spine — the price line that runs down the page */}
      <div className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-30 w-px bg-gradient-to-b from-gold/80 via-gold/50 to-gold/20"
        />
        <Hero
          locale={locale}
          stats={{ courses: totalCourses, teachers: teacherList.length, categories: cats.length }}
        />
        <CategoryIndex locale={locale} categories={cats} coursesByCategory={coursesByCategory} />
      </div>
    </PublicShell>
  );
}
