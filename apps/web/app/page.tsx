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
import { LearningPath } from '@/components/home/learning-path';
import { CategoryIndex } from '@/components/home/category-index';
import { FeaturedCourses } from '@/components/home/featured-courses';
import { ProductStory } from '@/components/home/product-story';
import { TeacherSpread } from '@/components/home/teacher-spread';
import { Faq } from '@/components/home/faq';
import { ClosingScene } from '@/components/home/closing-scene';
import { PublicShell } from '@/components/public/public-shell';
import type { CourseCardData, TeacherDetail } from '@/lib/catalog-api';

export const metadata = { title: 'Home' };

export default async function HomePage() {
  const locale = await pageLocale();
  const [categories, allCourses, featured, teachers] = await Promise.all([
    getCategories(),
    getCourses({ sort: 'newest', pageSize: 48 }),
    getCourses({ sort: 'popular', pageSize: 8 }),
    getTeachers(),
  ]);

  const cats = categories ?? [];
  const teacherList = teachers ?? [];
  const items = (allCourses?.items ?? []).filter((c) => !c.isSample);
  const featuredCourses = (featured?.items ?? []).filter((c) => !c.isSample).slice(0, 6);

  const coursesByCategory: Record<string, CourseCardData[]> = {};
  for (const c of items) {
    (coursesByCategory[c.category.slug] ??= []).push(c);
  }

  const totalCourses = cats.reduce((s, c) => s + c.courseCount, 0);

  // Teacher details for every teacher (selector-ready) + per-course
  // lesson/duration meta from the real curriculum.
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

  // Real lesson/course data for the product-story visuals.
  const sampleCourse = featuredCourses[0] ? await getCourse(featuredCourses[0].slug) : null;
  const firstLesson =
    sampleCourse && Array.isArray(sampleCourse.curriculum)
      ? sampleCourse.curriculum.flatMap((m) => m.lessons)[0] ?? null
      : null;
  const storySample = sampleCourse
    ? {
        courseTitle: sampleCourse.title,
        lessonTitle: firstLesson?.title ?? sampleCourse.title,
        durationMin: firstLesson?.durationMin ?? 10,
        imageUrl: sampleCourse.imageUrl,
      }
    : null;

  return (
    <PublicShell locale={locale} footer={<ClosingScene locale={locale} />}>
      <Hero
        locale={locale}
        stats={{ courses: totalCourses, teachers: teacherList.length, categories: cats.length }}
      />
      <Benefits locale={locale} />
      <LearningPath locale={locale} coursesByCategory={coursesByCategory} />
      <CategoryIndex locale={locale} categories={cats} coursesByCategory={coursesByCategory} />
      <FeaturedCourses locale={locale} courses={featuredCourses} />
      <ProductStory locale={locale} sample={storySample} />
      <TeacherSpread locale={locale} teachers={teacherList} details={teacherDetails} courseMeta={courseMeta} />
      <Faq locale={locale} />
    </PublicShell>
  );
}
