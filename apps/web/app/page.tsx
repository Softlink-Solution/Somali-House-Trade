import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, ArrowUpRight, BookOpen, ChatsCircle,
  GraduationCap, SealCheck, ChartLineUp, Brain, TrendUp, ChartBar,
  ShieldCheck, ClipboardText, Bank, Monitor, DeviceMobile, Rocket
} from '@phosphor-icons/react/dist/ssr';
import type { Icon } from '@phosphor-icons/react';
import { t, tc, ti } from '@/lib/i18n';
import { pageLocale, getCategories, getCourses, getTeachers, type CourseCardData } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CourseCard } from '@/components/public/course-card';
import { CourseCover } from '@/components/public/course-cover';
import { Carousel } from '@/components/public/course-carousel';
import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Home' };

const CAT_ICONS: Record<string, Icon> = {
  'chart-line': ChartLineUp,
  brain: Brain,
  'trend-up': TrendUp,
  'chart-bar': ChartBar,
  shield: ShieldCheck,
  clipboard: ClipboardText,
  bank: Bank,
  monitor: Monitor,
};

const HOW_STEPS = [
  { icon: BookOpen, t: 'pub.how_1_t', d: 'pub.how_1_d' },
  { icon: ChatsCircle, t: 'pub.how_2_t', d: 'pub.how_2_d' },
  { icon: SealCheck, t: 'pub.how_3_t', d: 'pub.how_3_d' },
];

const FAQ_KEYS = [1, 2, 3, 4, 5];
const PAY_METHODS = ['Zaad', 'eDahab', 'M-Pesa', 'Binance Pay'];

function HeroVisual({ course, locale, stats }: { course?: CourseCardData; locale: 'en' | 'so'; stats: { value: string; label: string }[] }) {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      {/* glow */}
      <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-br from-blue/20 via-transparent to-gold/20 blur-2xl" aria-hidden />
      {course ? (
        <Link
          href={`/courses/${course.slug}`}
          className="relative block overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-menu transition-transform duration-300 hover:-translate-y-1"
        >
          <CourseCover slug={course.slug} icon={course.category.icon} imageUrl={course.imageUrl} alt={ti(locale, 'img.alt_course', { name: course.title })} className="aspect-[16/10]" iconClassName="h-14 w-14" priority />
          <div className="p-5">
            <div className="flex items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-full bg-tint-blue px-2.5 py-1 text-blue">{course.category.name}</span>
              <span className="rounded-full bg-shell px-2.5 py-1 uppercase text-muted">{course.language}</span>
            </div>
            <h3 className="mt-2.5 font-heading text-xl font-bold leading-snug text-ink">{course.title}</h3>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{course.summary}</p>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy font-heading text-xs font-bold text-white">
                  {course.teacher.name.charAt(0)}
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink">{course.teacher.name}</p>
                  <p className="text-[11px] text-muted">{t(locale, `pub.level_${course.level}`)}</p>
                </div>
              </div>
              <span className="font-heading text-lg font-bold text-navy">{formatPrice(course.priceCents, locale)}</span>
            </div>
          </div>
        </Link>
      ) : (
        <div className="relative overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-menu">
          <CourseCover slug="hero" icon="chart-line" imageUrl="/img/banner/hero.webp" alt={t(locale, 'img.alt_hero')} className="aspect-[16/10]" iconClassName="h-14 w-14" priority />
          <div className="p-5">
            <div className="h-4 w-2/3 animate-pulse rounded bg-shell" />
            <div className="mt-2 h-3 w-full animate-pulse rounded bg-shell" />
            <div className="mt-1 h-3 w-4/5 animate-pulse rounded bg-shell" />
          </div>
        </div>
      )}

      {/* stat chips — in flow below the card so they never cover content */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-3 backdrop-blur sm:gap-3 sm:px-4"
            style={{ animation: `floatY 5s ease-in-out ${i * 0.6}s infinite` }}
          >
            <span className="num whitespace-nowrap font-heading text-lg font-bold text-white sm:text-xl">{s.value}</span>
            <span className="text-[10px] font-semibold leading-tight text-white/60 sm:text-[11px]">{s.label}</span>
          </div>
        ))}
      </div>
      <style>{`@keyframes floatY { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }`}</style>
    </div>
  );
}

export default async function HomePage() {
  const locale = await pageLocale();
  const [categories, featured, teachers] = await Promise.all([
    getCategories(),
    getCourses({ sort: 'popular', pageSize: 8 }),
    getTeachers(),
  ]);

  const totalCourses = categories?.reduce((s, c) => s + c.courseCount, 0) ?? 0;
  const teacherCount = teachers?.length ?? 0;
  const categoryCount = categories?.length ?? 0;

  const stats = [
    { value: String(totalCourses || '—'), label: t(locale, 'pub.stats_courses') },
    { value: String(teacherCount || '—'), label: t(locale, 'pub.stats_teachers') },
    { value: String(categoryCount || '—'), label: t(locale, 'pub.stats_categories') },
  ];

  const heroCourse = featured?.items.find((c) => !c.isSample) ?? featured?.items[0];
  const cats = categories ?? [];

  return (
    <PublicShell locale={locale}>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden bg-navy text-white">
        {/* mesh gradients */}
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 8% 0%, rgba(1,120,215,0.5), transparent 60%), radial-gradient(45% 80% at 92% 100%, rgba(220,142,6,0.3), transparent 60%)' }} />
        {/* grid texture */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)', backgroundSize: '56px 56px' }} />
        {/* emblem watermark */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/emblem.png" alt="" aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-[480px] w-[480px] object-contain opacity-[0.07] select-none" />

        <div className="relative mx-auto grid max-w-7xl gap-14 px-4 pb-20 pt-14 min-[768px]:px-6 min-[768px]:pt-20 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pb-28 lg:pt-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-(--radius-pill) border border-gold/40 bg-gold/15 px-4 py-1.5 text-xs font-bold text-gold backdrop-blur">
              <GraduationCap className="h-4 w-4" weight="duotone" />
              {t(locale, 'pub.hero_badge')}
            </span>
            <h1 className="mt-6 font-heading text-[40px] font-extrabold leading-[1.05] tracking-tight min-[768px]:text-6xl min-[1024px]:text-[64px]">
              {t(locale, 'pub.hero_title')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 min-[768px]:text-lg">
              {t(locale, 'pub.hero_sub')}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/courses"
                className="inline-flex h-12 items-center gap-2 rounded-(--radius-pill) bg-blue px-7 text-[15px] font-bold text-white shadow-[0_8px_24px_rgba(1,120,215,0.45)] transition-all hover:bg-blue/90 hover:shadow-[0_10px_30px_rgba(1,120,215,0.55)]"
              >
                {t(locale, 'pub.hero_cta_courses')} <ArrowRight className="h-4 w-4" weight="bold" />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-12 items-center rounded-(--radius-pill) border border-white/25 px-7 text-[15px] font-bold text-white transition-colors hover:bg-white/10"
              >
                {t(locale, 'pub.hero_cta_start')}
              </Link>
            </div>
          </div>

          <HeroVisual course={heroCourse} locale={locale} stats={stats} />
        </div>

        {/* wave edge */}
        <svg className="relative block w-full text-surface" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden>
          <path d="M0,24 C240,48 480,0 720,24 C960,48 1200,0 1440,24 L1440,48 L0,48 Z" fill="currentColor" />
        </svg>
      </section>

      {/* ============ CATEGORIES BENTO ============ */}
      {cats.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-4 pt-14 min-[768px]:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-ink min-[768px]:text-3xl">{t(locale, 'pub.cats_title')}</h2>
              <p className="mt-1 text-sm text-muted">{t(locale, 'pub.cats_sub')}</p>
            </div>
            <Link href="/courses" className="hidden items-center gap-1 text-sm font-bold text-blue hover:underline min-[640px]:inline-flex">
              {t(locale, 'pub.view_all')} <ArrowRight className="h-4 w-4" weight="bold" />
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            {cats.map((c) => {
              const Icon = (c.icon && CAT_ICONS[c.icon]) || Rocket;
              return (
                <Link
                  key={c.id}
                  href={`/courses?category=${c.slug}`}
                  className="group relative flex min-w-0 flex-[1_1_260px] flex-col overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-menu min-[1024px]:flex-[1_1_calc(33.333%-11px)]"
                >
                  <CourseCover
                    slug={c.slug}
                    icon={c.icon}
                    imageUrl={c.imageUrl}
                    alt={ti(locale, 'img.alt_category', { name: c.name })}
                    className="aspect-[16/8]"
                    iconClassName="h-9 w-9"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tint-blue text-blue transition-transform group-hover:scale-110">
                        <Icon className="h-4.5 w-4.5" weight="duotone" />
                      </span>
                      <h3 className="font-heading text-[15px] font-bold text-ink group-hover:text-blue">{c.name}</h3>
                    </div>
                    {c.description && <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">{c.description}</p>}
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <span className="text-xs font-bold text-muted">
                        {tc(locale, 'pub.courses_count', c.courseCount)}
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-shell text-muted transition-all group-hover:bg-blue group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" weight="bold" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ============ FEATURED COURSES ============ */}
      <section className="mt-16">
        <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-ink min-[768px]:text-3xl">{t(locale, 'pub.featured_title')}</h2>
              <p className="mt-1 text-sm text-muted">{t(locale, 'pub.featured_sub')}</p>
            </div>
            <Link href="/courses" className="hidden items-center gap-1 text-sm font-bold text-blue hover:underline min-[640px]:inline-flex">
              {t(locale, 'pub.view_all')} <ArrowRight className="h-4 w-4" weight="bold" />
            </Link>
          </div>
        </div>
        {/* scroll-snap carousel with arrows; touch swipe is native */}
        <div className="mt-8">
        <Carousel label={t(locale, 'pub.featured_title')}>
          {(featured?.items ?? []).map((c) => (
            <div key={c.id} data-carousel-card className="w-[280px] shrink-0 snap-start min-[640px]:w-[300px] min-[1024px]:w-[calc(33.333%-14px)]">
              <CourseCard course={c} locale={locale} />
            </div>
          ))}
        </Carousel>
        </div>
        <div className="mx-auto mt-2 max-w-7xl px-4 min-[768px]:px-6">
          <Link href="/courses" className="inline-flex items-center gap-1 text-sm font-bold text-blue hover:underline min-[640px]:hidden">
            {t(locale, 'pub.view_all')} <ArrowRight className="h-4 w-4" weight="bold" />
          </Link>
        </div>
      </section>

      {/* ============ HOW IT WORKS — timeline ============ */}
      <section className="mx-auto max-w-7xl px-4 py-20 min-[768px]:px-6">
        <h2 className="text-center font-heading text-2xl font-bold tracking-tight text-ink min-[768px]:text-3xl">{t(locale, 'pub.how_title')}</h2>
        <p className="mt-1 text-center text-sm text-muted">{t(locale, 'pub.how_sub')}</p>
        <div className="relative mt-12 grid grid-cols-1 gap-10 min-[768px]:grid-cols-3 min-[768px]:gap-6">
          {/* connector line */}
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-border min-[768px]:block" aria-hidden />
          {HOW_STEPS.map((s, i) => (
            <div key={s.t} className="relative flex flex-col items-center text-center">
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-surface bg-navy text-white shadow-card">
                <s.icon className="h-6 w-6" weight="duotone" />
              </span>
              <p className="mt-5 font-heading text-base font-bold text-ink">
                <span className="mr-1.5 text-blue">{i + 1}.</span>{t(locale, s.t)}
              </p>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{t(locale, s.d)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ TEACHER SPOTLIGHT ============ */}
      {(teachers ?? []).length > 0 && (
        <section className="bg-card py-16">
          <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl font-bold tracking-tight text-ink min-[768px]:text-3xl">{t(locale, 'pub.teachers_title')}</h2>
                <p className="mt-1 text-sm text-muted">{t(locale, 'pub.teachers_sub')}</p>
              </div>
              <Link href="/teachers" className="hidden items-center gap-1 text-sm font-bold text-blue hover:underline min-[640px]:inline-flex">
                {t(locale, 'pub.view_all')} <ArrowRight className="h-4 w-4" weight="bold" />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-5 min-[640px]:grid-cols-3">
              {(teachers ?? []).slice(0, 3).map((teacher, i) => (
                <Link
                  key={teacher.id}
                  href={`/teachers/${teacher.id}`}
                  className={cn(
                    'group relative overflow-hidden rounded-(--radius-card) border border-border bg-card p-6 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-menu',
                    i === 0 && 'min-[640px]:col-span-1',
                  )}
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy font-heading text-2xl font-bold text-white shadow-card">
                      {teacher.name.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-heading text-lg font-bold text-ink group-hover:text-blue">{teacher.name}</p>
                      {teacher.headline && <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted">{teacher.headline}</p>}
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-xs font-bold text-muted">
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
          </div>
        </section>
      )}

      {/* ============ PAYMENT METHODS ============ */}
      <section className="border-y border-border bg-surface py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 min-[768px]:px-6">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-muted">
            {t(locale, 'pub.payments_title')}
            <span className="rounded-(--radius-pill) border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[10px] font-bold normal-case tracking-normal text-gold-text">
              {t(locale, 'pub.coming_soon')}
            </span>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {PAY_METHODS.map((m) => (
              <span key={m} className="flex items-center gap-2 rounded-(--radius-pill) border border-border bg-card px-4 py-2 text-sm font-bold text-ink shadow-card">
                <DeviceMobile className="h-4 w-4 text-blue" weight="duotone" />
                {m}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="bg-card py-16">
        <div className="mx-auto max-w-3xl px-4 min-[768px]:px-6">
          <h2 className="text-center font-heading text-2xl font-bold tracking-tight text-ink min-[768px]:text-3xl">{t(locale, 'pub.faq_title')}</h2>
          <div className="mt-8 space-y-3">
            {FAQ_KEYS.map((n) => (
              <details key={n} className="group rounded-(--radius-card) border border-border bg-card p-4 shadow-card open:shadow-menu">
                <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-semibold text-ink">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-tint-blue text-blue">
                    <BookOpen className="h-4 w-4" weight="duotone" />
                  </span>
                  {t(locale, `pub.faq_${n}_q`)}
                  <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-full bg-shell text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 pl-11 text-sm leading-relaxed text-muted">{t(locale, `pub.faq_${n}_d`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="mx-auto max-w-7xl px-4 py-16 min-[768px]:px-6">
        <div className="relative overflow-hidden rounded-(--radius-card) bg-navy px-6 py-14 text-center text-white shadow-menu min-[768px]:px-12">
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 100% at 15% 0%, rgba(1,120,215,0.5), transparent 60%), radial-gradient(40% 90% at 90% 100%, rgba(220,142,6,0.35), transparent 60%)' }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/emblem.png" alt="" aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 object-contain opacity-[0.08] select-none" />
          <div className="relative">
            <div className="relative mx-auto mb-7 w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.3)]">
              <Image src="/img/banner/cta.webp" alt={t(locale, 'img.alt_cta')} width={1200} height={675} className="h-auto w-full" />
            </div>
            <Rocket className="mx-auto h-11 w-11 text-gold" weight="duotone" />
            <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight min-[768px]:text-4xl">{t(locale, 'pub.cta_title')}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/75 min-[768px]:text-base">{t(locale, 'pub.cta_sub')}</p>
            <Link
              href="/register"
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-(--radius-pill) bg-gold px-8 text-[15px] font-bold text-navy shadow-[0_8px_24px_rgba(220,142,6,0.4)] transition-all hover:bg-gold/90"
            >
              {t(locale, 'pub.cta_button')} <ArrowRight className="h-4 w-4" weight="bold" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
