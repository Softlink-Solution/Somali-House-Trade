import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import { ti } from '@/lib/i18n';
import { pageLocale, getTeachers } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { t, type Locale } from '@/lib/i18n';

export const metadata = { title: 'Teachers' };

export default async function TeachersPage() {
  const locale = await pageLocale();
  const teachers = await getTeachers();

  return (
    <PublicShell locale={locale}>
      <div className="mx-auto max-w-7xl px-4 py-12 min-[768px]:px-6">
        <h1 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.teachers_title')}</h1>
        <p className="mt-1 text-sm text-muted">{t(locale, 'pub.teachers_sub')}</p>
        <div className="mt-10 grid grid-cols-1 gap-6 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
          {(teachers ?? []).map((teacher) => (
            <Link
              key={teacher.id}
              href={`/teachers/${teacher.id}`}
              className="group rounded-xl border border-border bg-card p-6 text-center shadow-card transition-shadow hover:shadow-lg"
            >
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-navy font-heading text-3xl font-bold text-white">
                {teacher.name.charAt(0)}
              </span>
              <h2 className="mt-4 font-heading text-lg font-bold text-ink group-hover:text-blue">{teacher.name}</h2>
              {teacher.headline && <p className="mt-1 text-sm text-muted">{teacher.headline}</p>}
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue">
                <GraduationCap className="h-3.5 w-3.5" />
                {ti(locale, 'pub.courses_count', { n: String(teacher.courseCount) })}
              </p>
            </Link>
          ))}
        </div>
        {teachers && teachers.length === 0 && (
          <p className="mt-10 text-center text-sm text-muted">{t(locale, 'pub.no_results')}</p>
        )}
      </div>
    </PublicShell>
  );
}
