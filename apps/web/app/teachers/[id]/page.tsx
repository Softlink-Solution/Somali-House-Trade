import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, GraduationCap } from '@phosphor-icons/react/dist/ssr';
import { t, tc } from '@/lib/i18n';
import { pageLocale, getTeacher } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CatalogError } from '@/components/public/catalog-error';
import { CourseCard } from '@/components/public/course-card';
import { EmptyState } from '@/components/ui/data-state';
import { BookOpen } from '@phosphor-icons/react/dist/ssr';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await getTeacher(id);
  return { title: teacher?.name ?? 'Teacher' };
}

export default async function TeacherPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await pageLocale();
  const teacher = await getTeacher(id);
  if (teacher === undefined) {
    return (
      <PublicShell locale={locale}>
        <CatalogError locale={locale} backHref="/teachers" />
      </PublicShell>
    );
  }
  if (!teacher) notFound();

  const totalCourses = teacher.courseGroups.reduce((s, g) => s + g.courses.length, 0);

  return (
    <PublicShell locale={locale}>
      <div className="mx-auto max-w-7xl px-4 py-8 min-[768px]:px-6">
        <Link href="/teachers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink">
          <ArrowLeft className="h-4 w-4" weight="bold" /> {t(locale, 'pub.nav_teachers')}
        </Link>

        {/* Profile card */}
        <div className="relative mt-6 overflow-hidden rounded-(--radius-card) border border-border bg-card p-6 shadow-card min-[768px]:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-tint-blue blur-3xl" aria-hidden />
          <div className="relative flex flex-col items-center gap-5 text-center min-[768px]:flex-row min-[768px]:items-start min-[768px]:text-left">
            <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-navy font-heading text-4xl font-bold text-white shadow-menu">
              {teacher.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-ink min-[768px]:text-3xl">{teacher.name}</h1>
              {teacher.headline && <p className="mt-1.5 text-[15px] font-medium text-muted">{teacher.headline}</p>}
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-(--radius-pill) bg-tint-blue px-3.5 py-1.5 text-sm font-bold text-blue">
                <GraduationCap className="h-4 w-4" weight="duotone" />
                {tc(locale, 'pub.courses_count', totalCourses)}
              </p>
              {/* Bio renders in full — never clamped or faded. */}
              {teacher.bio && <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-muted">{teacher.bio}</p>}
            </div>
          </div>
        </div>

        {teacher.courseGroups.length === 0 ? (
          <div className="mt-10 rounded-(--radius-card) border border-border bg-card shadow-card">
            <EmptyState
              icon={<BookOpen className="h-7 w-7" weight="duotone" />}
              title={t(locale, 'pub.no_results')}
            />
          </div>
        ) : (
          teacher.courseGroups.map((group) => (
            <section key={group.category.slug} className="mt-12">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-heading text-xl font-bold tracking-tight text-ink">{group.category.name}</h2>
                <Link
                  href={`/courses?category=${group.category.slug}`}
                  className="hidden items-center gap-1 text-sm font-bold text-blue hover:underline min-[640px]:inline-flex"
                >
                  {t(locale, 'pub.view_all')} <ArrowUpRight className="h-4 w-4" weight="bold" />
                </Link>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
                {group.courses.map((c) => (
                  <CourseCard key={c.id} course={c} locale={locale} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </PublicShell>
  );
}
