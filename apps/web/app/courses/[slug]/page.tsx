import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft, Award, BookOpen, CheckCircle2, Clock, PlayCircle,
  ShoppingCart, Star, Users,
} from 'lucide-react';
import { t, ti, type Locale } from '@/lib/i18n';
import { pageLocale, getCourse } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CatalogError } from '@/components/public/catalog-error';
import { CourseCover } from '@/components/public/course-cover';
import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourse(slug);
  return { title: course?.title ?? 'Course' };
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await pageLocale();
  const course = await getCourse(slug);
  if (course === undefined) {
    return (
      <PublicShell locale={locale}>
        <CatalogError locale={locale} backHref="/courses" />
      </PublicShell>
    );
  }
  if (!course) notFound();

  const modules = course.curriculum ?? [];
  const totalLessons = modules.reduce((s, m) => s + m.lessons.length, 0);
  const totalMinutes = modules.reduce((s, m) => s + m.lessons.reduce((a, l) => a + l.durationMin, 0), 0);
  const previewCount = modules.reduce((s, m) => s + m.lessons.filter((l) => l.preview).length, 0);

  return (
    <PublicShell locale={locale}>
      <div className="mx-auto max-w-7xl px-4 py-8 min-[768px]:px-6">
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> {t(locale, 'pub.back_to_courses')}
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 min-[1024px]:grid-cols-[1fr_340px]">
          {/* Main column */}
          <div className="min-w-0">
            <CourseCover slug={course.slug} icon={course.category.icon} className="aspect-[21/9] rounded-2xl" iconClassName="h-16 w-16" />

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="rounded-full bg-shell px-2.5 py-1 text-blue">{course.category.name}</span>
              <span className="rounded-full bg-shell px-2.5 py-1 text-muted uppercase">{course.language.toUpperCase()}</span>
              <span className="rounded-full bg-shell px-2.5 py-1 text-muted">
                {t(locale, `pub.level_${course.level}`)}
              </span>
              {course.isSample && (
                <span className="rounded-full bg-tint-gold px-2.5 py-1 font-semibold text-gold-text">
                  {t(locale, 'pub.sample_badge')}
                </span>
              )}
            </div>

            <h1 className="mt-3 font-heading text-2xl font-bold leading-tight text-ink min-[768px]:text-3xl">
              {course.title}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{course.summary}</p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted">
              {!course.isSample && (
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-blue" />
                  {course.studentsCount.toLocaleString(locale === 'so' ? 'so-SO' : 'en-US')} {t(locale, 'pub.students_label')}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-blue" />
                {ti(locale, 'pub.lessons', { n: String(totalLessons) })} · {ti(locale, 'pub.modules', { n: String(modules.length) })}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-blue" />
                {Math.round(totalMinutes / 60 * 10) / 10}h
              </span>
            </div>

            {/* About */}
            <section className="mt-10">
              <h2 className="font-heading text-xl font-bold text-ink">{t(locale, 'pub.about_course')}</h2>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-muted">{course.description}</p>
            </section>

            {/* Outcomes */}
            {course.outcomes.length > 0 && (
              <section className="mt-10">
                <h2 className="font-heading text-xl font-bold text-ink">{t(locale, 'pub.outcomes')}</h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 min-[640px]:grid-cols-2">
                  {course.outcomes.map((o, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-ink">
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-green-text" />
                      {o}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Curriculum */}
            {modules.length > 0 && (
              <section className="mt-10">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-heading text-xl font-bold text-ink">{t(locale, 'pub.curriculum')}</h2>
                  {previewCount > 0 && (
                    <span className="text-xs font-medium text-muted">
                      {previewCount} {t(locale, 'pub.preview').toLowerCase()}
                    </span>
                  )}
                </div>
                <div className="mt-4 space-y-3">
                  {modules.map((m, mi) => (
                    <details key={mi} className="group rounded-xl border border-border bg-card open:shadow-card" open={mi === 0}>
                      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5">
                        <BookOpen className="h-4.5 w-4.5 shrink-0 text-blue" />
                        <span className="text-sm font-semibold text-ink">
                          {mi + 1}. {m.title}
                        </span>
                        <span className="ml-auto text-xs text-muted">
                          {ti(locale, 'pub.lessons', { n: String(m.lessons.length) })}
                        </span>
                        <span className="text-muted transition-transform group-open:rotate-180">▾</span>
                      </summary>
                      <ul className="border-t border-border">
                        {m.lessons.map((l, li) => (
                          <li
                            key={li}
                            className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5 last:border-0"
                          >
                            {l.preview ? (
                              <PlayCircle className="h-4 w-4 shrink-0 text-green-text" />
                            ) : (
                              <Clock className="h-4 w-4 shrink-0 text-muted" />
                            )}
                            <span className="min-w-0 flex-1 truncate text-sm text-ink">{l.title}</span>
                            {l.preview && (
                              <span className="rounded-full bg-tint-green px-2 py-0.5 text-[10px] font-semibold uppercase text-green-text">
                                {t(locale, 'pub.preview')}
                              </span>
                            )}
                            <span className="text-xs text-muted">{l.durationMin}{t(locale, 'pub.minutes')}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Teacher */}
            <section className="mt-10 rounded-xl border border-border bg-card p-5">
              <h2 className="font-heading text-lg font-bold text-ink">{t(locale, 'pub.about_teacher')}</h2>
              <div className="mt-4 flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-xl font-bold text-white">
                  {course.teacher.name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <Link href={`/teachers/${course.teacher.id}`} className="font-heading text-base font-semibold text-ink hover:text-blue">
                    {course.teacher.name}
                  </Link>
                  {course.teacher.headline && (
                    <p className="mt-0.5 text-sm text-muted">{course.teacher.headline}</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Buy card */}
          <aside className="min-[1024px]:sticky min-[1024px]:top-24 min-[1024px]:self-start">
            <div className="rounded-xl border border-border bg-card p-5 shadow-card">
              <p className="font-heading text-3xl font-bold text-navy">{formatPrice(course.priceCents, locale)}</p>
              <Link
                href="/register"
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-blue px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue/90"
              >
                <ShoppingCart className="h-4 w-4" /> {t(locale, 'pub.buy_now')}
              </Link>
              <p className="mt-3 text-center text-xs leading-relaxed text-muted">{t(locale, 'pub.buy_note')}</p>
              <ul className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted">
                <li className="flex items-center gap-2"><Award className="h-4 w-4 text-blue" /> {t(locale, 'pub.how_3_t')}</li>
                <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-blue" /> {Math.round(totalMinutes / 60 * 10) / 10}h</li>
                {!course.isSample && (
                  <li className="flex items-center gap-2"><Users className="h-4 w-4 text-blue" /> {course.studentsCount.toLocaleString(locale === 'so' ? 'so-SO' : 'en-US')} {t(locale, 'pub.students_label')}</li>
                )}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </PublicShell>
  );
}
