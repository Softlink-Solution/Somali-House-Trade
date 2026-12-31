import {
  pageLocale,
  getCategories,
  getCourses,
  getTeachers,
  getTeacher,
  getCourse,
} from '@/lib/catalog-api';
import { Hero } from '@/components/home/hero';
import { Benefits } from '@/components/home/benefits';
import { CategoryBrowser } from '@/components/home/category-browser';
import { TeacherSpread } from '@/components/home/teacher-spread';
import { Certificate } from '@/components/home/certificate';
import { Faq } from '@/components/home/faq';
import { FinalCta } from '@/components/home/final-cta';
import { SectionDivider } from '@/components/home/section-divider';
import { PublicShell } from '@/components/public/public-shell';
import type { TeacherDetail } from '@/lib/catalog-api';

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
  const totalCourses = cats.reduce((s, c) => s + c.courseCount, 0);

  // Teacher details + per-course lesson/duration meta from the real curriculum.
  const teacherDetails = (
    await Promise.all(teacherList.map((t) => getTeacher(t.id)))
  ).filter((d): d is TeacherDetail => !!d);
  const metaSlugs = [
    ...new Set(
      teacherDetails.flatMap((d) => d.courseGroups.flatMap((g) => g.courses.map((c) => c.slug))),
    ),
  ];
  const metaCourses = await Promise.all(metaSlugs.map((s) => getCourse(s)));
  const courseMeta: Record<string, { lessons: number; minutes: number }> = {};
  metaSlugs.forEach((s, i) => {
    const d = metaCourses[i];
    if (!d || !Array.isArray(d.curriculum)) return;
    const lessons = d.curriculum.flatMap((m) => m.lessons);
    courseMeta[s] = {
      lessons: lessons.length,
      minutes: lessons.reduce((a, l) => a + (l.durationMin ?? 0), 0),
    };
  });

  return (
    <PublicShell locale={locale}>
      <Hero
        locale={locale}
        stats={{ courses: totalCourses, teachers: teacherList.length, categories: cats.length }}
      />
      <Benefits locale={locale} />

      <SectionDivider to="dark" />
      <CategoryBrowser locale={locale} categories={cats} courses={items} />

      <SectionDivider to="light" />
      <TeacherSpread locale={locale} teachers={teacherList} details={teacherDetails} courseMeta={courseMeta} />

      <SectionDivider to="dark" />
      <Certificate locale={locale} />

      <SectionDivider to="light" />
      <Faq locale={locale} />
      {/* testimonials intentionally omitted until real approved quotes exist */}

      <FinalCta locale={locale} />
      <SectionDivider to="dark" />
    </PublicShell>
  );
}
