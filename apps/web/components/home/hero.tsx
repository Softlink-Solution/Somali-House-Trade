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
    <span className="block overflow-hidden pb-[0.06em]">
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
 * Terminal hero: huge full-width headline, then an edge-to-edge chart.
 * Everything fits one viewport; the three catalogue counts sit on the
 * chart aligned to the same edges as the header and body copy.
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
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end px-4 pb-6 pt-14 sm:px-6">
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

        <h1 className="mt-4 font-heading text-[clamp(2.4rem,min(11vw,15vh),9.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
          <Line delay={0.2}>{t(locale, 'pub.hero_line1')}</Line>
          <Line delay={0.38}>
            <span className="bg-gradient-to-r from-gold via-[#f0b429] to-gold bg-clip-text text-transparent">
              {t(locale, 'pub.hero_line2')}
            </span>
          </Line>
        </h1>

        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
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
      <div className="relative h-[38svh] min-h-[230px] border-t border-white/10">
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

        {/* counts on the chart, aligned to the layout edges */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <div className="mx-auto flex max-w-[1600px] items-end justify-between px-4 pb-4 sm:px-6">
            {labels.map((l, i) => (
              <motion.div
                key={l.key}
                className="border-l border-gold/50 pl-3 sm:pl-4"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.9 + i * 0.12, ease: EASE }}
              >
                <p className="font-mono text-2xl font-bold leading-none text-white tabular-nums sm:text-4xl">
                  {String(l.n).padStart(2, '0')}
                </p>
                <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
                  {t(locale, l.key)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
