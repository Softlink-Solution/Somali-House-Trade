import { pageLocale, getCategories, getCourses, getTeachers, getCourse, getTeacher, type CourseCardData } from '@/lib/catalog-api';
import { Hero } from '@/components/home/hero';
import { StatsStrip } from '@/components/home/stats-strip';
import { LearningPath } from '@/components/home/learning-path';
import { CategoryBento } from '@/components/home/category-bento';
import { FeaturedCourses } from '@/components/home/featured-courses';
import { HowItWorks } from '@/components/home/how-it-works';
import { WhyHere } from '@/components/home/why-here';
import { TeacherSpotlight } from '@/components/home/teacher-spotlight';
import { Payments } from '@/components/home/payments';
import { Faq } from '@/components/home/faq';
import { FinalCta } from '@/components/home/final-cta';
import { PublicShell } from '@/components/public/public-shell';
import type { CurriculumLesson } from '@/lib/catalog-api';


export const metadata = { title: 'Home' };

function playableLessons(lessons: CurriculumLesson[], free: boolean): CurriculumLesson[] {
  const playable = lessons.filter((l) => l.videoUrl);
  return free ? playable : playable.filter((l) => l.preview);
}

export default async function HomePage() {
  const locale = await pageLocale();
  const [categories, featured, teachers] = await Promise.all([
    getCategories(),
    getCourses({ sort: 'popular', pageSize: 8 }),
    getTeachers(),
  ]);

  const cats = categories ?? [];
  const courses = featured?.items ?? [];
  const teacherList = teachers ?? [];

  const totalCourses = cats.reduce((s, c) => s + c.courseCount, 0);
  const heroCourse: CourseCardData | null = courses.find((c) => !c.isSample) ?? courses[0] ?? null;

  // Featured course detail → real preview lessons for the hero card.
  const heroDetail = heroCourse ? await getCourse(heroCourse.slug) : null;
  const heroLessons =
    heroDetail && Array.isArray(heroDetail.curriculum)
      ? playableLessons(heroDetail.curriculum.flatMap((m) => m.lessons), heroCourse?.priceCents === 0)
      : [];

  const featuredTeacher = teacherList[0] ? await getTeacher(teacherList[0].id) : null;

  return (
    <PublicShell locale={locale}>
      <Hero locale={locale} course={heroCourse} lessons={heroLessons} />

      <StatsStrip locale={locale} courses={totalCourses} teachers={teacherList.length} categories={cats.length} />

      <LearningPath locale={locale} />

      <CategoryBento locale={locale} categories={cats} />

      <FeaturedCourses locale={locale} courses={courses} />

      <HowItWorks locale={locale} />

      <WhyHere locale={locale} />

      <TeacherSpotlight locale={locale} teachers={teacherList} featured={featuredTeacher ?? null} />

      <Payments locale={locale} />

      <Faq locale={locale} />

      <FinalCta locale={locale} />
    </PublicShell>
  );
}
