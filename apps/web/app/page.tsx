import Link from 'next/link';
import {
  ArrowRight, Award, BookOpen, CheckCircle2, HelpCircle,
  MessagesSquare, Rocket, Ship, ShoppingCart, Star, Users, Wallet, Truck, Megaphone,
} from 'lucide-react';
import { t, ti, type Locale } from '@/lib/i18n';
import { pageLocale, getCategories, getCourses, getTeachers } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CourseCard } from '@/components/public/course-card';
import { CourseCover } from '@/components/public/course-cover';
import { BRAND } from '@sth/shared';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Home' };

const CAT_ICONS: Record<string, typeof Ship> = {
  ship: Ship,
  'shopping-cart': ShoppingCart,
  wallet: Wallet,
  truck: Truck,
  megaphone: Megaphone,
  rocket: Rocket,
};

const HOW_STEPS = [
  { icon: BookOpen, t: 'pub.how_1_t', d: 'pub.how_1_d' },
  { icon: MessagesSquare, t: 'pub.how_2_t', d: 'pub.how_2_d' },
  { icon: Award, t: 'pub.how_3_t', d: 'pub.how_3_d' },
];

const FAQ_KEYS = [1, 2, 3, 4, 5];

export default async function HomePage() {
  const locale = await pageLocale();
  const [categories, featured, teachers] = await Promise.all([
    getCategories(),
    getCourses({ sort: 'popular', pageSize: 4 }),
    getTeachers(),
  ]);

  const totalCourses = categories?.reduce((s, c) => s + c.courseCount, 0) ?? 0;
  const totalStudents = featured?.items.reduce((s, c) => s + c.studentsCount, 0) ?? 0;
  const teacherCount = teachers?.length ?? 0;

  const stats = [
    { value: String(totalCourses || '—'), label: 'pub.stats_courses', icon: BookOpen },
    { value: totalStudents ? totalStudents.toLocaleString() : '—', label: 'pub.stats_students', icon: Users },
    { value: String(teacherCount || '—'), label: 'pub.stats_teachers', icon: Award },
  ];

  return (
    <PublicShell locale={locale}>
      {/* Hero */}
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 min-[768px]:px-6 min-[768px]:py-24">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-gold">
            {t(locale, 'pub.hero_badge')}
          </span>
          <h1 className="mt-5 max-w-3xl font-heading text-3xl font-bold leading-tight min-[768px]:text-5xl">
            {t(locale, 'pub.hero_title')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 min-[768px]:text-lg">
            {t(locale, 'pub.hero_sub')}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
            >
              {t(locale, 'pub.hero_cta_courses')} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              {t(locale, 'pub.hero_cta_start')}
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-3 gap-4 px-4 py-8 min-[768px]:px-6">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-shell text-blue">
                <s.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-heading text-xl font-bold text-ink min-[768px]:text-2xl">{s.value}</p>
                <p className="text-xs text-muted min-[768px]:text-sm">{t(locale, s.label)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 min-[768px]:px-6">
        <h2 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.cats_title')}</h2>
        <p className="mt-1 text-sm text-muted">{t(locale, 'pub.cats_sub')}</p>
        <div className="mt-8 grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
          {(categories ?? []).map((c) => {
            const Icon = (c.icon && CAT_ICONS[c.icon]) || Rocket;
            return (
              <Link
                key={c.id}
                href={`/courses?category=${c.slug}`}
                className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-card transition-shadow hover:shadow-lg"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-blue">
                  <Icon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-[15px] font-semibold text-ink group-hover:text-blue">{c.name}</p>
                  <p className="truncate text-xs text-muted">{c.description}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-muted">
                    {ti(locale, 'pub.courses_count', { n: String(c.courseCount) })}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured courses */}
      <section className="bg-card py-14">
        <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.featured_title')}</h2>
              <p className="mt-1 text-sm text-muted">{t(locale, 'pub.featured_sub')}</p>
            </div>
            <Link href="/courses" className="hidden items-center gap-1 text-sm font-semibold text-blue hover:underline min-[640px]:inline-flex">
              {t(locale, 'pub.view_all')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-4">
            {(featured?.items ?? []).map((c) => (
              <CourseCard key={c.id} course={c} locale={locale} />
            ))}
          </div>
          <Link href="/courses" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-blue hover:underline min-[640px]:hidden">
            {t(locale, 'pub.view_all')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 min-[768px]:px-6">
        <h2 className="text-center font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.how_title')}</h2>
        <p className="mt-1 text-center text-sm text-muted">{t(locale, 'pub.how_sub')}</p>
        <div className="mt-10 grid grid-cols-1 gap-6 min-[768px]:grid-cols-3">
          {HOW_STEPS.map((s, i) => (
            <div key={s.t} className="rounded-xl border border-border bg-card p-6 text-center shadow-card">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-white">
                <s.icon className="h-7 w-7" />
              </span>
              <p className="mt-4 font-heading text-base font-bold text-ink">
                {i + 1}. {t(locale, s.t)}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(locale, s.d)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Teachers */}
      <section className="bg-card py-14">
        <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.teachers_title')}</h2>
              <p className="mt-1 text-sm text-muted">{t(locale, 'pub.teachers_sub')}</p>
            </div>
            <Link href="/teachers" className="hidden items-center gap-1 text-sm font-semibold text-blue hover:underline min-[640px]:inline-flex">
              {t(locale, 'pub.view_all')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
            {(teachers ?? []).slice(0, 3).map((teacher) => (
              <Link
                key={teacher.id}
                href={`/teachers/${teacher.id}`}
                className="group rounded-xl border border-border bg-surface p-5 transition-shadow hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-navy font-heading text-lg font-bold text-white">
                    {teacher.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-[15px] font-semibold text-ink group-hover:text-blue">{teacher.name}</p>
                    {teacher.headline && <p className="truncate text-xs text-muted">{teacher.headline}</p>}
                  </div>
                </div>
                <p className="mt-3 text-xs font-medium text-blue">
                  {ti(locale, 'pub.courses_count', { n: String(teacher.courseCount) })}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 min-[768px]:px-6">
        <h2 className="text-center font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.testimonials_title')}</h2>
        <div className="mt-10 grid grid-cols-1 gap-5 min-[768px]:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <figure key={n} className="rounded-xl border border-border bg-card p-6 shadow-card">
              <div className="flex gap-1 text-gold">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-ink">
                “{t(locale, `pub.testi_${n}_q`)}”
              </blockquote>
              <figcaption className="mt-4">
                <p className="text-sm font-semibold text-ink">{t(locale, `pub.testi_${n}_a`)}</p>
                <p className="text-xs text-muted">{t(locale, `pub.testi_${n}_r`)}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-card py-14">
        <div className="mx-auto max-w-3xl px-4 min-[768px]:px-6">
          <h2 className="text-center font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.faq_title')}</h2>
          <div className="mt-8 space-y-3">
            {FAQ_KEYS.map((n) => (
              <details key={n} className="group rounded-xl border border-border bg-surface p-4 open:shadow-card">
                <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-semibold text-ink">
                  <HelpCircle className="h-5 w-5 shrink-0 text-blue" />
                  {t(locale, `pub.faq_${n}_q`)}
                  <span className="ml-auto text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 pl-8 text-sm leading-relaxed text-muted">{t(locale, `pub.faq_${n}_d`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 min-[768px]:px-6">
        <div className="rounded-2xl bg-navy px-6 py-12 text-center text-white min-[768px]:px-12">
          <Rocket className="mx-auto h-10 w-10 text-gold" />
          <h2 className="mt-4 font-heading text-2xl font-bold min-[768px]:text-3xl">{t(locale, 'pub.cta_title')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/75">{t(locale, 'pub.cta_sub')}</p>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
          >
            {t(locale, 'pub.cta_button')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
