import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  BellRinging, BookOpen, CaretRight, Clock, DeviceMobile, MonitorPlay, PlayCircle,
  SealCheck, Users,
} from '@phosphor-icons/react/dist/ssr';
import { t, tc, ti, type Locale } from '@/lib/i18n';
import { pageLocale, getCourse, getCategories, getCourses } from '@/lib/catalog-api';
import type { CourseDetail, CurriculumLesson, CurriculumModule } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CatalogError } from '@/components/public/catalog-error';
import { CourseCover } from '@/components/public/course-cover';
import { CourseCard } from '@/components/public/course-card';
import { PurchaseCard } from '@/components/public/purchase-card';
import { CourseAccordion } from '@/components/public/course-accordion';
import { OutcomesGrid } from '@/components/public/outcomes';
import { ShowMore } from '@/components/public/show-more';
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

function fmtDate(iso: string | null, locale: Locale) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString(locale === 'so' ? 'so-SO' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function totalSeconds(lessons: CurriculumLesson[]) {
  return lessons.reduce((s, l) => s + (l.durationSec ?? (l.durationMin || 0) * 60), 0);
}

function fmtHours(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

async function RelatedRow({ slug, locale }: { slug: string; locale: Locale }) {
  const c = await getCourse(slug);
  if (!c) return null;
  const lessons = (c.curriculum ?? []).flatMap((m) => m.lessons);
  const hours = fmtHours(totalSeconds(lessons));
  const updated = fmtDate(c.updatedAt ?? c.publishedAt, locale);
  return (
    <Link
      href={`/courses/${c.slug}`}
      className="group flex items-center gap-4 rounded-xl border border-border bg-card p-3 transition-colors hover:border-blue/40"
    >
      <CourseCover
        slug={c.slug}
        icon={c.category.icon}
        imageUrl={c.imageUrl}
        alt={ti(locale, 'img.alt_course', { name: c.title })}
        className="h-16 w-24 shrink-0 rounded-lg"
        iconClassName="h-6 w-6"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink transition-colors group-hover:text-blue">{c.title}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{hours}</span>
          {updated && <span>{updated}</span>}
        </p>
      </div>
      <span className="shrink-0 text-sm font-extrabold text-ink">{c.priceCents === 0 ? t(locale, 'pub.free') : `$${(c.priceCents / 100).toFixed(0)}`}</span>
    </Link>
  );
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

  // Prefer real builder modules; fall back to the legacy curriculum JSON.
  const modules: CurriculumModule[] = course.modules?.length
    ? course.modules.map((m) => ({
        title: m.title,
        lessons: m.lessons.map((l) => ({
          title: l.title,
          durationMin: l.durationMin ?? 0,
          durationSec: l.durationMin != null ? l.durationMin * 60 : null,
          preview: l.isPreview,
          videoUrl: l.videoUrl,
        })),
      }))
    : course.curriculum ?? [];
  const allLessons = modules.flatMap((m) => m.lessons);
  const totalLessons = allLessons.length;
  const totalMin = Math.round(totalSeconds(allLessons) / 60);
  const hours = Math.round((totalMin / 60) * 10) / 10;
  const playableCount = allLessons.filter((l) => l.videoUrl).length;
  const updated = fmtDate(course.updatedAt ?? course.publishedAt, locale);
  const showStats = course.studentsCount > 0 || course.ratingAvg != null;

  const [categories, teacherPage, relatedPage] = await Promise.all([
    getCategories(),
    getCourses({ teacher: course.teacher.id, pageSize: 4 }),
    getCourses({ category: course.category.slug, pageSize: 5 }),
  ]);
  const teacherCourses = (teacherPage?.items ?? []).filter((c) => c.slug !== slug).slice(0, 3);
  const related = (relatedPage?.items ?? []).filter((c) => c.slug !== slug).slice(0, 3);
  const relatedRows = await Promise.all(related.map((c) => RelatedRow({ slug: c.slug, locale })));
  const topicChips = (categories ?? []).filter((c) => c.slug !== course.category.slug).slice(0, 8);

  const includes: { icon: typeof MonitorPlay; label: string }[] = [
    ...(playableCount > 0 ? [{ icon: PlayCircle, label: tc(locale, 'pub.inc_video', playableCount) }] : []),
    { icon: BookOpen, label: tc(locale, 'pub.inc_lessons', totalLessons) },
    { icon: Clock, label: `${hours}h · ${t(locale, 'pub.inc_hours')}` },
    { icon: DeviceMobile, label: t(locale, 'pub.inc_mobile') },
  ];

  return (
    <PublicShell locale={locale}>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 90% at 10% 0%, rgba(1,120,215,0.5), transparent 60%), radial-gradient(40% 80% at 90% 100%, rgba(220,142,6,0.3), transparent 60%)' }} />
        <div className="relative mx-auto max-w-[1184px] px-4 pb-40 pt-8 min-[768px]:px-6 min-[768px]:pt-10">
          {/* breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-white/60">
            <Link href="/" className="hover:text-white">{t(locale, 'pub.home_crumb')}</Link>
            <CaretRight className="h-3 w-3" />
            <Link href="/courses" className="hover:text-white">{t(locale, 'pub.nav_courses')}</Link>
            <CaretRight className="h-3 w-3" />
            <Link href={`/courses?category=${course.category.slug}`} className="hover:text-white">{course.category.name}</Link>
            <CaretRight className="h-3 w-3" />
            <span className="truncate text-white/90">{course.title}</span>
          </nav>

          <div className="mt-6 grid grid-cols-1 items-end gap-8 min-[1024px]:grid-cols-[1fr_420px]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold">{course.category.name}</Badge>
                <Badge variant="outline" className="border-white/25 bg-white/10 text-white">SO</Badge>
                <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', LEVEL_TONE[course.level])}>{t(locale, `pub.level_${course.level}`)}</span>
                {course.isSample && <Badge variant="gold">{t(locale, 'pub.sample_badge')}</Badge>}
              </div>
              <h1 className="mt-4 font-heading text-[26px] font-bold leading-tight tracking-tight min-[768px]:text-[32px] min-[1024px]:text-[32px]">
                {course.title}
              </h1>
              {course.summary && (
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/75">{course.summary}</p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/70">
                <span>
                  {t(locale, 'pub.created_by')}{' '}
                  <Link href={`/teachers/${course.teacher.id}`} className="font-semibold text-gold hover:underline">
                    {course.teacher.name}
                  </Link>
                </span>
                {updated && <span>{t(locale, 'pub.last_updated')}: {updated}</span>}
                <span className="flex items-center gap-1.5"><BookOpen className="h-4 w-4 text-gold" weight="duotone" /> {tc(locale, 'pub.lessons', totalLessons)}</span>
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-gold" weight="duotone" /> {hours}h</span>
              </div>
            </div>
            {/* cover */}
            <div className="hidden overflow-hidden rounded-2xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.35)] min-[1024px]:block">
              <CourseCover slug={course.slug} icon={course.category.icon} imageUrl={course.imageUrl} alt={ti(locale, 'img.alt_course', { name: course.title })} className="aspect-[16/9]" iconClassName="h-14 w-14" priority />
            </div>
          </div>
        </div>
        <svg className="relative block w-full text-surface" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden>
          <path d="M0,20 C240,40 480,0 720,20 C960,40 1200,0 1440,20 L1440,40 L0,40 Z" fill="currentColor" />
        </svg>
      </section>

      {/* ============ BODY ============ */}
      <div className="relative z-10 mx-auto max-w-[1184px] px-4 pb-24 pt-0 min-[768px]:px-6">
        <div className="grid grid-cols-1 gap-10 min-[1024px]:grid-cols-[minmax(0,1fr)_340px] min-[1024px]:gap-10">
          {/* right card — first on mobile (preview first), right column on desktop, overlaps hero */}
          <aside className="order-first min-[1024px]:order-last min-[1024px]:sticky min-[1024px]:top-[calc(var(--header-h)+24px)] min-[1024px]:-mt-56 min-[1024px]:self-start">
            <PurchaseCard
              slug={course.slug}
              priceCents={course.priceCents}
              lessons={allLessons}
              totalLessons={totalLessons}
              hoursLabel={`${hours}h`}
              locale={locale}
            />
          </aside>

          {/* main column */}
          <div className="order-last min-w-0 min-[1024px]:order-first">
            {/* stats strip — real numbers only */}
            {showStats && (
              <div className="mb-10 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-border bg-card px-5 py-4">
                {course.studentsCount > 0 && (
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Users className="h-5 w-5 text-blue" weight="duotone" />
                    {course.studentsCount.toLocaleString(locale === 'so' ? 'so-SO' : 'en-US')} {t(locale, 'pub.students_label')}
                  </span>
                )}
                {course.ratingAvg != null && (
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <SealCheck className="h-5 w-5 text-gold" weight="duotone" />
                    {course.ratingAvg.toFixed(1)} / 5
                  </span>
                )}
              </div>
            )}

            {/* what you'll learn */}
            {course.outcomes.length > 0 && (
              <section className="mb-10">
                <h2 className="font-heading text-[22px] font-bold tracking-tight text-ink">{t(locale, 'pub.what_learn')}</h2>
                <div className="mt-5"><OutcomesGrid outcomes={course.outcomes} locale={locale} /></div>
              </section>
            )}

            {/* related topics */}
            {topicChips.length > 0 && (
              <section className="mb-10">
                <h2 className="font-heading text-[22px] font-bold tracking-tight text-ink">{t(locale, 'pub.related_topics')}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {topicChips.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/courses?category=${c.slug}`}
                      className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-blue/40 hover:text-blue"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* this course includes */}
            <section className="mb-10">
              <h2 className="font-heading text-[22px] font-bold tracking-tight text-ink">{t(locale, 'pub.includes')}</h2>
              <ul className="mt-5 grid grid-cols-1 gap-3 min-[640px]:grid-cols-2">
                {includes.map((inc, i) => (
                  <li key={i} className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-sm font-semibold text-ink">
                    <inc.icon className="h-5 w-5 shrink-0 text-blue" weight="duotone" />
                    {inc.label}
                  </li>
                ))}
              </ul>
            </section>

            {/* course content */}
            <section id="course-content" className="mb-10 scroll-mt-[calc(var(--header-h)+16px)]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-heading text-[22px] font-bold tracking-tight text-ink">{t(locale, 'pub.course_content')}</h2>
                <p className="text-[13px] text-muted">
                  {tc(locale, 'pub.lessons', totalLessons)} · {hours}h · {tc(locale, 'pub.modules', modules.length)}
                </p>
              </div>
              <div className="mt-5">
                {modules.length === 0 ? (
                  <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted">{t(locale, 'pub.no_results')}</p>
                ) : (
                  <CourseAccordion modules={modules} locale={locale} />
                )}
              </div>
            </section>

            {/* description */}
            {course.description && (
              <section className="mb-10">
                <h2 className="font-heading text-[22px] font-bold tracking-tight text-ink">{t(locale, 'pub.about_course')}</h2>
                <div className="mt-4 rounded-xl border border-border bg-card p-5">
                  <ShowMore locale={locale}>
                    <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink/80">{course.description}</p>
                  </ShowMore>
                </div>
              </section>
            )}

            {/* instructor */}
            <section className="mb-10">
              <h2 className="font-heading text-[22px] font-bold tracking-tight text-ink">{t(locale, 'pub.about_teacher')}</h2>
              <div className="mt-5 rounded-xl border border-border bg-card p-6">
                <div className="flex items-start gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-2xl font-bold text-white">
                    {course.teacher.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <Link href={`/teachers/${course.teacher.id}`} className="font-heading text-lg font-bold text-ink transition-colors hover:text-blue">
                      {course.teacher.name}
                    </Link>
                    {course.teacher.headline && (
                      <p className="mt-1 text-sm text-muted">{course.teacher.headline}</p>
                    )}
                    <p className="mt-1 text-xs font-semibold text-blue">
                      {tc(locale, 'pub.teacher_courses', course.teacher.courseCount)}
                    </p>
                  </div>
                </div>
                {course.teacher.bio && (
                  <div className="mt-4 border-t border-border/70 pt-4">
                    <ShowMore locale={locale} lines={6}>
                      <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink/80">{course.teacher.bio}</p>
                    </ShowMore>
                  </div>
                )}
              </div>
            </section>

            {/* more courses by teacher */}
            {teacherCourses.length > 0 && (
              <section className="mb-10">
                <h2 className="font-heading text-[22px] font-bold tracking-tight text-ink">
                  {ti(locale, 'pub.more_by_teacher', { name: course.teacher.name })}
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
                  {teacherCourses.map((c) => <CourseCard key={c.id} course={c} locale={locale} />)}
                </div>
              </section>
            )}

            {/* related courses */}
            {related.length > 0 && (
              <section className="mb-10">
                <h2 className="font-heading text-[22px] font-bold tracking-tight text-ink">{t(locale, 'pub.related_courses')}</h2>
                <div className="mt-5 space-y-3">
                  {relatedRows}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* ============ MOBILE BOTTOM BAR ============ */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 shadow-menu backdrop-blur min-[1024px]:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="num font-heading text-xl font-extrabold text-ink">{course.priceCents === 0 ? t(locale, 'pub.free') : `$${(course.priceCents / 100).toFixed(0)}`}</p>
            <p className="truncate text-[11px] text-muted">{course.title}</p>
          </div>
          {course.priceCents === 0 ? (
            <Link
              href={`/learn/${course.slug}`}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-blue px-6 text-sm font-bold text-white shadow-[0_4px_14px_rgba(1,120,215,0.4)]"
            >
              <BookOpen className="h-4 w-4" weight="duotone" /> {t(locale, 'learn.enroll_now')}
            </Link>
          ) : (
            <Link
              href="/register"
              className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-blue px-6 text-sm font-bold text-white shadow-[0_4px_14px_rgba(1,120,215,0.4)]"
            >
              <BellRinging className="h-4 w-4" weight="duotone" /> {t(locale, 'pub.get_notified')}
            </Link>
          )}
        </div>
      </div>
      <div className="h-20 min-[1024px]:hidden" />
    </PublicShell>
  );
}
