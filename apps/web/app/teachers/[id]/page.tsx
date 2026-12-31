import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from '@phosphor-icons/react/dist/ssr';
import { t, type Locale } from '@/lib/i18n';
import { pageLocale, getCourse, getTeacher, type CurriculumLesson } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CatalogError } from '@/components/public/catalog-error';
import { TeacherProfile } from '@/components/teachers/teacher-profile';
import type { TeacherCourseEntry } from '@/components/teachers/teacher-course-card';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await getTeacher(id);
  return { title: teacher?.name ?? 'Teacher' };
}

const YT_RE = /(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/;
const yt = (url?: string | null) => !!url && YT_RE.test(url);

function buildEntry(course: TeacherCourseEntry['course'], detail: Awaited<ReturnType<typeof getCourse>>): TeacherCourseEntry {
  const modules = detail?.curriculum ?? [];
  const lessons: CurriculumLesson[] = modules.flatMap((m) => m.lessons ?? []);
  const playable = lessons.filter((l) => yt(l.videoUrl));
  const previewLessons = course.priceCents === 0
    ? playable
    : lessons.filter((l) => l.preview && yt(l.videoUrl));
  return {
    course,
    lessonCount: lessons.length,
    durationSec: lessons.reduce((s, l) => s + (l.durationSec ?? (l.durationMin || 0) * 60), 0),
    previewLessons,
  };
}

export default async function TeacherPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const locale: Locale = await pageLocale();
  const teacher = await getTeacher(id);
  if (teacher === undefined) {
    return (
      <PublicShell locale={locale}>
        <CatalogError locale={locale} backHref="/teachers" />
      </PublicShell>
    );
  }
  if (!teacher) notFound();

  const flat = teacher.courseGroups.flatMap((g) => g.courses);
  const details = await Promise.all(flat.map((c) => getCourse(c.slug)));
  const courses = flat.map((c, i) => buildEntry(c, details[i]));

  const initial = {
    q: typeof sp.q === 'string' ? sp.q : undefined,
    category: typeof sp.category === 'string' ? sp.category : undefined,
    level: typeof sp.level === 'string' ? sp.level : undefined,
    sort: typeof sp.sort === 'string' ? sp.sort : undefined,
    view: typeof sp.view === 'string' ? sp.view : undefined,
  };

  return (
    <PublicShell locale={locale}>
      <Link
        href="/teachers"
        className="mx-auto flex max-w-[1440px] items-center gap-1.5 px-4 pt-5 text-sm font-semibold text-muted transition-colors hover:text-ink min-[768px]:px-6"
      >
        <ArrowLeft className="h-4 w-4" weight="bold" /> {t(locale, 'pub.nav_teachers')}
      </Link>
      <TeacherProfile
        locale={locale}
        teacher={{
          id: teacher.id,
          name: teacher.name,
          headline: teacher.headline,
          bio: teacher.bio,
          avatarUrl: teacher.avatarUrl,
        }}
        courses={courses}
        initial={initial}
      />
    </PublicShell>
  );
}
