import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import { t, ti, type Locale } from '@/lib/i18n';
import { pageLocale, getTeacher } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CatalogError } from '@/components/public/catalog-error';
import { CourseCard } from '@/components/public/course-card';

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
        <Link href="/teachers" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> {t(locale, 'pub.nav_teachers')}
        </Link>

        <div className="mt-6 flex flex-col items-center gap-5 rounded-2xl border border-border bg-card p-8 text-center shadow-card min-[768px]:flex-row min-[768px]:text-left">
          <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-4xl font-bold text-white">
            {teacher.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <h1 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{teacher.name}</h1>
            {teacher.headline && <p className="mt-1 text-[15px] text-muted">{teacher.headline}</p>}
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-blue">
              <GraduationCap className="h-4 w-4" />
              {ti(locale, 'pub.courses_count', { n: String(totalCourses) })}
            </p>
            {teacher.bio && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{teacher.bio}</p>}
          </div>
        </div>

        {teacher.courseGroups.map((group) => (
          <section key={group.category.slug} className="mt-12">
            <h2 className="font-heading text-xl font-bold text-ink">{group.category.name}</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
              {group.courses.map((c) => (
                <CourseCard key={c.id} course={c} locale={locale} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </PublicShell>
  );
}
