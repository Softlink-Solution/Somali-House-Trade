import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, GraduationCap, Users } from '@phosphor-icons/react/dist/ssr';
import { t, tc } from '@/lib/i18n';
import { pageLocale, getTeachers } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { EmptyState } from '@/components/ui/data-state';

export const metadata = { title: 'Teachers' };

export default async function TeachersPage() {
  const locale = await pageLocale();
  const teachers = await getTeachers();

  return (
    <PublicShell locale={locale}>
      <div className="mx-auto max-w-7xl px-4 py-12 min-[768px]:px-6">
        <div className="max-w-2xl">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-ink min-[768px]:text-3xl">{t(locale, 'pub.teachers_title')}</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted">{t(locale, 'pub.teachers_sub')}</p>
        </div>

        <div className="mt-8 overflow-hidden rounded-(--radius-card) border border-border shadow-card">
          <Image src="/img/banner/teachers.webp" alt={t(locale, 'img.alt_teachers')} width={1200} height={675} className="h-auto w-full" />
        </div>

        {(teachers ?? []).length === 0 ? (
          <div className="mt-10 rounded-(--radius-card) border border-border bg-card shadow-card">
            <EmptyState
              icon={<Users className="h-7 w-7" weight="duotone" />}
              title={t(locale, 'pub.no_results')}
            />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
            {(teachers ?? []).map((teacher) => (
              <Link
                key={teacher.id}
                href={`/teachers/${teacher.id}`}
                className="group relative flex flex-col overflow-hidden rounded-(--radius-card) border border-border bg-card p-6 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-menu"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy font-heading text-2xl font-bold text-white shadow-card">
                    {teacher.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-heading text-lg font-bold text-ink transition-colors group-hover:text-blue">{teacher.name}</h2>
                    {teacher.headline && (
                      <p className="mt-0.5 text-[13px] leading-snug text-muted">{teacher.headline}</p>
                    )}
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
                    <GraduationCap className="h-4 w-4 text-blue" weight="duotone" />
                    {tc(locale, 'pub.courses_count', teacher.courseCount)}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tint-blue text-blue transition-colors group-hover:bg-blue group-hover:text-white">
                    <ArrowUpRight className="h-4.5 w-4.5" weight="bold" />
                  </span>
                </div>
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-tint-blue blur-xl" aria-hidden />
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
