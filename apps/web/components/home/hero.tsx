'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { t, type Locale } from '@/lib/i18n';
import { EASE } from './motion';

// Canvas is heavy — load it only on the client, after hydration.
const HeroCanvas = dynamic(() => import('./hero-canvas').then((m) => m.HeroCanvas), { ssr: false });

function Line({ children, delay }: { children: ReactNode; delay: number }) {
  const reduce = useReducedMotion();
  return (
    // generous bottom padding keeps descenders (g, y, commas) inside the
    // mask; it reads as line spacing, not clipped glyphs.
    <span className="block overflow-hidden pb-[0.22em]">
      <motion.span
        className="block"
        initial={reduce ? { opacity: 0 } : { y: '110%' }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export interface HeroStats {
  courses: number;
  teachers: number;
  categories: number;
}

/**
 * Terminal hero: huge full-width headline, an edge-to-edge chart,
 * then a counts strip — all inside one viewport.
 */
export function Hero({ locale, stats }: { locale: Locale; stats: HeroStats }) {
  const labels: { n: number; key: string }[] = [
    { n: stats.courses, key: 'pub.stats_courses' },
    { n: stats.teachers, key: stats.teachers === 1 ? 'pub.stats_teacher_one' : 'pub.stats_teachers' },
    { n: stats.categories, key: 'pub.stats_categories' },
  ];

  return (
    <section className="relative flex h-[calc(100svh-4rem)] flex-col overflow-hidden bg-navy text-white">
      {/* top field: headline block */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end px-4 pb-5 pt-10 sm:px-6">
        <motion.div
          className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-white/45"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <span className="h-px w-8 bg-gold/70" aria-hidden />
          {t(locale, 'pub.hero_badge_live')}
          <span className="ml-auto hidden text-white/30 sm:inline">Forex · Somali · English</span>
        </motion.div>

        <h1 className="mt-3 font-heading text-[clamp(2.75rem,min(12vw,14vh),9.5rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
          <Line delay={0.2}>{t(locale, 'pub.hero_line1')}</Line>
          <Line delay={0.38}>
            <span className="bg-gradient-to-r from-gold via-[#f0b429] to-gold bg-clip-text text-transparent">
              {t(locale, 'pub.hero_line2')}
            </span>
          </Line>
        </h1>

        <div className="mt-4 flex flex-col gap-5 lg:mt-5 lg:flex-row lg:items-end lg:justify-between">
          <motion.p
            className="max-w-xl text-[13px] leading-relaxed text-white/65 sm:text-sm"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease: EASE }}
          >
            {t(locale, 'pub.hero_sub')}
          </motion.p>
          <motion.div
            className="flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7, ease: EASE }}
          >
            <Link
              href="/courses"
              className="group inline-flex h-11 items-center gap-2 rounded-md bg-gold px-5 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
            >
              {t(locale, 'pub.hero_cta_courses')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-11 items-center rounded-md border border-white/25 px-5 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              {t(locale, 'pub.hero_cta_start')}
            </Link>
          </motion.div>
        </div>
      </div>

      {/* live chart — edge to edge */}
      <div className="relative h-[26svh] min-h-[170px] border-t border-white/10 sm:h-[30svh] sm:min-h-[200px] lg:h-[32svh]">
        <div className="absolute inset-0" aria-hidden>
          <HeroCanvas
            zoneLabels={{
              support: t(locale, 'pub.zone_support'),
              resistance: t(locale, 'pub.zone_resistance'),
              liquidity: t(locale, 'pub.zone_liquidity'),
            }}
          />
        </div>
        {/* legibility gradients */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,28,83,0.65) 0%, rgba(0,28,83,0.1) 30%, rgba(0,28,83,0.05) 60%, rgba(0,28,83,0.55) 100%)',
          }}
          aria-hidden
        />

        {/* honest label — the chart is illustrative */}
        <motion.p
          className="absolute left-4 top-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45 sm:left-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          {t(locale, 'pub.chart_illustrative')}
        </motion.p>
      </div>

      {/* counts strip — never overlaps the chart */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {labels.map((l, i) => (
            <motion.div
              key={l.key}
              className="flex items-baseline gap-2.5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.9 + i * 0.1, ease: EASE }}
            >
              <span className="font-mono text-xl font-bold tabular-nums text-gold sm:text-2xl">
                {String(l.n).padStart(2, '0')}
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55 sm:text-[11px]">
                {t(locale, l.key)}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
