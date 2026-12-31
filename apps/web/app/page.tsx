import {
  pageLocale,
  getCategories,
  getCourses,
  getTeachers,
  getTeacher,
  getCourse,
} from '@/lib/catalog-api';
import { Hero } from '@/components/home/hero';
import { LearningPath } from '@/components/home/learning-path';
import { CategoryIndex } from '@/components/home/category-index';
import { FeaturedCourses } from '@/components/home/featured-courses';
import { ProductStory } from '@/components/home/product-story';
import { TeacherSpread } from '@/components/home/teacher-spread';
import { Faq } from '@/components/home/faq';
import { ClosingScene } from '@/components/home/closing-scene';
import { PublicShell } from '@/components/public/public-shell';
import type { CourseCardData } from '@/lib/catalog-api';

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
  const featuredCourses = (featured?.items ?? []).filter((c) => !c.isSample).slice(0, 8);

  const coursesByCategory: Record<string, CourseCardData[]> = {};
  for (const c of items) {
    (coursesByCategory[c.category.slug] ??= []).push(c);
  }

  const totalCourses = cats.reduce((s, c) => s + c.courseCount, 0);

  // Featured teacher detail → real course list for the spread.
  const featuredTeacher = teacherList[0] ? await getTeacher(teacherList[0].id) : null;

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
      <LearningPath locale={locale} coursesByCategory={coursesByCategory} />
      <CategoryIndex locale={locale} categories={cats} coursesByCategory={coursesByCategory} />
      <FeaturedCourses locale={locale} courses={featuredCourses} />
      <ProductStory locale={locale} sample={storySample} />
      <TeacherSpread locale={locale} teachers={teacherList} featured={featuredTeacher ?? null} />
      <Faq locale={locale} />
    </PublicShell>
  );
}
