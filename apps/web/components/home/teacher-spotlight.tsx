import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import { t, tc, type Locale } from '@/lib/i18n';
import type { Teacher, TeacherDetail } from '@/lib/catalog-api';
import { Reveal } from './motion';

/**
 * Teacher spotlight — large profile layout. Works with one teacher or many:
 * featured teacher gets the big card, others render as compact rows below.
 */
export function TeacherSpotlight({
  locale,
  teachers,
  featured,
}: {
  locale: Locale;
  teachers: Teacher[];
  featured: TeacherDetail | null;
}) {
  if (!teachers.length) return null;
  const [first, ...rest] = teachers;
  const detail = featured?.id === first.id ? featured : null;
  const courses = detail?.courseGroups.flatMap((g) => g.courses) ?? [];

  return (
    <section id="teachers" className="relative overflow-hidden bg-navy py-20 text-white sm:py-28">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 70% at 85% 15%, rgba(1,120,215,0.2), transparent 60%), radial-gradient(40% 60% at 10% 90%, rgba(220,142,6,0.12), transparent 60%)',
        }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 min-[768px]:px-6">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">{t(locale, 'pub.spot_title')}</p>
          <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{first.name}</h2>
          {first.headline && <p className="mt-2 text-base text-white/65">{first.headline}</p>}
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* profile panel */}
          <Reveal delay={0.1}>
            <div className="flex h-full flex-col rounded-(--radius-card) border border-white/12 bg-white/8 p-7 backdrop-blur-sm sm:p-8">
              <div className="flex items-center gap-5">
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-gold to-[#b54708] font-heading text-3xl font-extrabold text-navy shadow-[0_12px_32px_rgba(220,142,6,0.35)]">
                  {first.name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <h3 className="font-heading text-2xl font-bold">{first.name}</h3>
                  {first.headline && <p className="mt-0.5 text-sm text-white/60">{first.headline}</p>}
                </div>
              </div>
              {first.bio && (
                <p className="mt-6 flex-1 text-sm leading-relaxed text-white/75">{first.bio}</p>
              )}
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                <span className="text-xs font-bold text-white/50">
                  {tc(locale, 'pub.courses_count', first.courseCount)}
                </span>
                <Link
                  href={`/teachers/${first.id}`}
                  className="group inline-flex items-center gap-1.5 text-sm font-bold text-gold hover:underline"
                >
                  {t(locale, 'pub.spot_cta')}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* course rail */}
          <div className="flex flex-col gap-4">
            {courses.slice(0, 3).map((c, i) => (
              <Reveal key={c.id} delay={0.15 + i * 0.08}>
                <Link
                  href={`/courses/${c.slug}`}
                  className="group flex items-center gap-4 rounded-(--radius-card) border border-white/12 bg-white/8 p-4 backdrop-blur-sm transition-all duration-300 hover:border-blue/50 hover:bg-white/12"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-base font-bold text-white group-hover:text-gold">{c.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-[13px] text-white/55">{c.summary}</p>
                    <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/40">
                      {c.category.name} · {t(locale, `pub.level_${c.level}`)}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/70 transition-all group-hover:bg-gold group-hover:text-navy">
                    <ArrowUpRight className="h-4.5 w-4.5" weight="bold" />
                  </span>
                </Link>
              </Reveal>
            ))}
            {courses.length === 0 && (
              <Reveal delay={0.15}>
                <Link
                  href={`/teachers/${first.id}`}
                  className="flex h-full min-h-40 flex-col items-center justify-center gap-3 rounded-(--radius-card) border border-dashed border-white/20 p-6 text-center transition-colors hover:border-gold/60"
                >
                  <p className="text-sm text-white/60">{t(locale, 'pub.spot_sub')}</p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-gold">
                    {t(locale, 'pub.spot_cta')} <ArrowRight className="h-4 w-4" weight="bold" />
                  </span>
                </Link>
              </Reveal>
            )}

            {/* additional teachers (future-proof) */}
            {rest.length > 0 && (
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {rest.map((teacher) => (
                  <Link
                    key={teacher.id}
                    href={`/teachers/${teacher.id}`}
                    className="group flex items-center gap-3 rounded-(--radius-card) border border-white/12 bg-white/8 p-4 backdrop-blur-sm transition-colors hover:border-blue/50"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 font-heading text-sm font-bold text-gold">
                      {teacher.name.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white group-hover:text-gold">{teacher.name}</p>
                      <p className="text-[11px] text-white/50">{tc(locale, 'pub.courses_count', teacher.courseCount)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

