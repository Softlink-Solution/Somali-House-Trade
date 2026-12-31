'use client';

import Link from 'next/link';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import type { Icon } from '@phosphor-icons/react';
import {
  ChartLineUp, Brain, TrendUp, ChartBar, ShieldCheck, ClipboardText,
  Bank, Monitor, Rocket,
} from '@phosphor-icons/react/dist/ssr';
import { t, tc, ti, type Locale } from '@/lib/i18n';
import type { Category } from '@/lib/catalog-api';
import { CourseCover } from '@/components/public/course-cover';
import { Reveal, staggerContainer, staggerItem } from './motion';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { useReducedMotion } from 'motion/react';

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

/** Asymmetric bento: first category spans 2 cols on lg, rest fill the grid. */
export function CategoryBento({ locale, categories }: { locale: Locale; categories: Category[] }) {
  if (!categories.length) return null;
  return (
    <section id="categories" className="bg-surface py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {t(locale, 'pub.cats_title')}
            </h2>
            <p className="mt-2 text-base text-muted">{t(locale, 'pub.cats_sub')}</p>
          </div>
          <Link href="/courses" className="group inline-flex items-center gap-1.5 text-sm font-bold text-blue hover:underline">
            {t(locale, 'pub.view_all')}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
          </Link>
        </Reveal>

        <BentoGrid categories={categories} locale={locale} />
      </div>
    </section>
  );
}

function BentoGrid({ categories, locale }: { categories: Category[]; locale: Locale }) {
  const reduce = useReducedMotion();
  const item = staggerItem(reduce);
  return (
    <motion.div
      className="mt-10 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-4"
      variants={staggerContainer(0.09)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
    >
      {categories.map((c, i) => {
        const Icon = (c.icon && CAT_ICONS[c.icon]) || Rocket;
        // asymmetric: first card spans 2 cols + taller image on lg; 5th wraps naturally
        const span = i === 0 ? 'min-[1024px]:col-span-2' : '';
        return (
          <motion.div key={c.id} variants={item} className={cn(span)}>
            <Link
              href={`/courses?category=${c.slug}`}
              className="group relative flex h-full flex-col overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-menu"
            >
              <div className="relative overflow-hidden">
                <CourseCover
                  slug={c.slug}
                  icon={c.icon}
                  imageUrl={c.imageUrl}
                  alt={ti(locale, 'img.alt_category', { name: c.name })}
                  className={cn('w-full', i === 0 ? 'aspect-[16/9] min-[1024px]:aspect-[2/1]' : 'aspect-[16/9]')}
                  iconClassName="h-10 w-10"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden />
                <span className="absolute bottom-3 left-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-navy shadow-card transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <Icon className="h-5 w-5" weight="duotone" />
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-heading text-lg font-bold text-ink transition-colors group-hover:text-blue">{c.name}</h3>
                {c.description && (
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{c.description}</p>
                )}
                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="text-xs font-bold text-muted">{tc(locale, 'pub.courses_count', c.courseCount)}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-shell text-muted transition-all duration-300 group-hover:bg-blue group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" weight="bold" />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
