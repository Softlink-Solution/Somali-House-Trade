import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft, ArrowSquareOut, BellRinging, SealCheck, BookOpen, CheckCircle, Clock, PlayCircle,
  Users, Warning,
} from '@phosphor-icons/react/dist/ssr';
import { LessonPlay } from '@/components/public/lesson-play';
import { t, ti, tc } from '@/lib/i18n';
import { pageLocale, getCourse } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CatalogError } from '@/components/public/catalog-error';
import { CourseCover } from '@/components/public/course-cover';
import { formatPrice } from '@/lib/format-price';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourse(slug);
  return { title: course?.title ?? 'Course' };
}

const LEVEL_TONE: Record<string, string> = {
  BEGINNER: 'bg-tint-green text-green-text',
  INTERMEDIATE: 'bg-tint-blue text-blue',
  ADVANCED: 'bg-tint-gold text-gold-text',
};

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
  const hours = Math.round((totalMinutes / 60) * 10) / 10;

  const fmtDuration = (l: { durationMin: number; durationSec?: number | null }) => {
    if (l.durationSec) {
      const s = l.durationSec;
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
    }
    return l.durationMin > 0 ? `${l.durationMin}${t(locale, 'pub.minutes')}` : '—';
  };

  const meta = [
    { icon: BookOpen, text: tc(locale, 'pub.lessons', totalLessons) },
    { icon: Clock, text: `${hours}h` },
    { icon: SealCheck, text: t(locale, `pub.level_${course.level}`) },
    ...(!course.isSample ? [{ icon: Users, text: `${course.studentsCount.toLocaleString(locale === 'so' ? 'so-SO' : 'en-US')} ${t(locale, 'pub.students_label')}` }] : []),
  ];

  return (
    <PublicShell locale={locale}>
      {/* ============ IMMERSIVE HEADER ============ */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 90% at 10% 0%, rgba(1,120,215,0.5), transparent 60%), radial-gradient(40% 80% at 90% 100%, rgba(220,142,6,0.3), transparent 60%)' }} />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8 min-[768px]:px-6 min-[768px]:pt-10">
          <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" weight="bold" /> {t(locale, 'pub.back_to_courses')}
          </Link>

          <div className="mt-6 grid grid-cols-1 items-end gap-8 min-[1024px]:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold">{course.category.name}</Badge>
                <Badge variant="outline" className="border-white/25 bg-white/10 text-white">{course.language.toUpperCase()}</Badge>
                <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', LEVEL_TONE[course.level])}>{t(locale, `pub.level_${course.level}`)}</span>
                {course.isSample && <Badge variant="gold">{t(locale, 'pub.sample_badge')}</Badge>}
              </div>
              <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-tight min-[768px]:text-4xl min-[1024px]:text-[42px]">
                {course.title}
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/75 min-[768px]:text-base">{course.summary}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
                {meta.map((m, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    <m.icon className="h-4 w-4 text-gold" weight="duotone" /> {m.text}
                  </span>
                ))}
              </div>
            </div>

            {/* cover card */}
            <div className="overflow-hidden rounded-(--radius-card) border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
              <CourseCover slug={course.slug} icon={course.category.icon} className="aspect-[16/9]" iconClassName="h-14 w-14" />
            </div>
          </div>
        </div>
        <svg className="relative block w-full text-surface" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden>
          <path d="M0,20 C240,40 480,0 720,20 C960,40 1200,0 1440,20 L1440,40 L0,40 Z" fill="currentColor" />
        </svg>
      </section>

      {/* ============ BODY ============ */}
      <div className="mx-auto max-w-7xl px-4 py-10 min-[768px]:px-6">
        <div className="grid grid-cols-1 gap-10 min-[1024px]:grid-cols-[1fr_360px]">
          {/* Main column */}
          <div className="min-w-0">
            <Tabs defaultValue="overview">
              <TabsList className="w-full justify-start overflow-x-auto">
                <TabsTrigger value="overview">{t(locale, 'pub.tab_overview')}</TabsTrigger>
                <TabsTrigger value="curriculum">{t(locale, 'pub.tab_curriculum')}</TabsTrigger>
                <TabsTrigger value="teacher">{t(locale, 'pub.tab_teacher')}</TabsTrigger>
              </TabsList>

              {/* OVERVIEW */}
              <TabsContent value="overview" className="mt-6 space-y-10">
                <div className="flex items-start gap-3 rounded-(--radius-card) border border-gold/40 bg-tint-gold p-4">
                  <Warning className="mt-0.5 h-5 w-5 shrink-0 text-gold-text" weight="duotone" />
                  <p className="text-[13px] leading-relaxed text-ink/80">{t(locale, 'pub.risk_disclaimer')}</p>
                </div>
                <section>
                  <h2 className="font-heading text-xl font-bold tracking-tight text-ink">{t(locale, 'pub.about_course')}</h2>
                  <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-muted">{course.description}</p>
                </section>

                {course.outcomes.length > 0 && (
                  <section>
                    <h2 className="font-heading text-xl font-bold tracking-tight text-ink">{t(locale, 'pub.outcomes')}</h2>
                    <ul className="mt-4 grid grid-cols-1 gap-3 min-[640px]:grid-cols-2">
                      {course.outcomes.map((o, i) => (
                        <li key={i} className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-sm font-medium text-ink shadow-card">
                          <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green-text" weight="duotone" />
                          {o}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </TabsContent>

              {/* CURRICULUM */}
              <TabsContent value="curriculum" className="mt-6">
                {modules.length === 0 ? (
                  <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted">{t(locale, 'pub.no_results')}</p>
                ) : (
                  <div className="space-y-3">
                    {modules.map((m, mi) => (
                      <details key={mi} className="group rounded-(--radius-card) border border-border bg-card open:shadow-card" open={mi === 0}>
                        <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tint-blue font-heading text-sm font-bold text-blue">{mi + 1}</span>
                          <span className="text-sm font-bold text-ink">{m.title}</span>
                          <span className="ml-auto text-xs font-medium text-muted">
                            {tc(locale, 'pub.lessons', m.lessons.length)}
                          </span>
                          <span className="text-muted transition-transform group-open:rotate-180">▾</span>
                        </summary>
                        <ul className="border-t border-border">
                          {m.lessons.map((l, li) =>
                            l.videoUrl ? (
                              <li key={li} className="border-b border-border/60 last:border-0">
                                <LessonPlay videoUrl={l.videoUrl} title={l.title} locale={locale} />
                              </li>
                            ) : (
                              <li key={li} className="flex items-center gap-3 border-b border-border/60 px-5 py-3 last:border-0">
                                <Clock className="h-4 w-4 shrink-0 text-muted" weight="duotone" />
                                <span className="min-w-0 flex-1 truncate text-sm text-ink">{l.title}</span>
                                {l.sourceUrl && (
                                  <a
                                    href={l.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-blue hover:underline"
                                  >
                                    {t(locale, 'pub.view_source')} <ArrowSquareOut className="h-3 w-3" />
                                  </a>
                                )}
                                <span className="text-xs text-muted">{fmtDuration(l)}</span>
                              </li>
                            ),
                          )}
                        </ul>
                      </details>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* TEACHER */}
              <TabsContent value="teacher" className="mt-6">
                <div className="rounded-(--radius-card) border border-border bg-card p-6 shadow-card">
                  <h2 className="font-heading text-lg font-bold text-ink">{t(locale, 'pub.about_teacher')}</h2>
                  <div className="mt-5 flex items-start gap-4">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy font-heading text-2xl font-bold text-white shadow-card">
                      {course.teacher.name.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <Link href={`/teachers/${course.teacher.id}`} className="font-heading text-lg font-bold text-ink transition-colors hover:text-blue">
                        {course.teacher.name}
                      </Link>
                      {course.teacher.headline && (
                        <p className="mt-1 text-sm text-muted">{course.teacher.headline}</p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* ============ PURCHASE CARD ============ */}
          <aside className="min-[1024px]:sticky min-[1024px]:top-24 min-[1024px]:self-start">
            <div className="overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-menu">
              <div className="bg-navy p-5 text-white">
                <p className="num mt-1 font-heading text-4xl font-extrabold tracking-tight">{formatPrice(course.priceCents, locale)}</p>
              </div>
              <div className="p-5">
                <Link
                  href="/register"
                  className="flex h-12 items-center justify-center gap-2 rounded-(--radius-pill) bg-blue text-[15px] font-bold text-white shadow-[0_6px_18px_rgba(1,120,215,0.4)] transition-all hover:bg-blue/90"
                >
                  <BellRinging className="h-5 w-5" weight="duotone" /> {t(locale, 'pub.get_notified')}
                </Link>
                <p className="mt-3 text-center text-xs leading-relaxed text-muted">{t(locale, 'pub.buy_note')}</p>
                <p className="mt-4 border-t border-border pt-4 text-[11px] leading-relaxed text-muted/80">{t(locale, 'pub.risk_disclaimer')}</p>
                <ul className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm text-ink">
                  <li className="flex items-center gap-2.5"><SealCheck className="h-4.5 w-4.5 text-blue" weight="duotone" /> {t(locale, 'pub.how_3_t')}</li>
                  <li className="flex items-center gap-2.5"><Clock className="h-4.5 w-4.5 text-blue" weight="duotone" /> {hours}h · {tc(locale, 'pub.modules', modules.length)}</li>
                  {!course.isSample && (
                    <li className="flex items-center gap-2.5"><Users className="h-4.5 w-4.5 text-blue" weight="duotone" /> {course.studentsCount.toLocaleString(locale === 'so' ? 'so-SO' : 'en-US')} {t(locale, 'pub.students_label')}</li>
                  )}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ============ MOBILE BOTTOM BAR ============ */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 shadow-menu backdrop-blur min-[1024px]:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="num font-heading text-xl font-extrabold text-ink">{formatPrice(course.priceCents, locale)}</p>
            <p className="truncate text-[11px] text-muted">{course.title}</p>
          </div>
          <Link
            href="/register"
            className="flex h-11 shrink-0 items-center gap-2 rounded-(--radius-pill) bg-blue px-6 text-sm font-bold text-white shadow-[0_4px_14px_rgba(1,120,215,0.4)]"
          >
            <BellRinging className="h-4 w-4" weight="duotone" /> {t(locale, 'pub.get_notified')}
          </Link>
        </div>
      </div>
      {/* spacer so bottom bar doesn't cover footer */}
      <div className="h-20 min-[1024px]:hidden" />
    </PublicShell>
  );
}
