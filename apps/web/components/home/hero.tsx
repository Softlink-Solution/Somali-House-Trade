'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { t, type Locale } from '@/lib/i18n';
import { EASE } from './motion';
import { TradeStory } from './trade-story';

function Line({ children, delay }: { children: ReactNode; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.18em]">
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
 * Hero — "one trade setup, live". Left: kicker, headline, description,
 * buttons and a quiet stats line. Right: the animated trade-story chart.
 * One screen on desktop; stacked on mobile.
 */
export function Hero({ locale, stats }: { locale: Locale; stats: HeroStats }) {
  const units: [number, string][] = [
    [stats.courses, 'pub.unit_courses'],
    [stats.teachers, 'pub.unit_teachers'],
    [stats.categories, 'pub.unit_categories'],
  ];
  const statsLine = units
    .map(([n, key]) => `${n} ${t(locale, n === 1 ? `${key}_one` : key)}`)
    .join(' · ');

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-navy text-white lg:h-[calc(100svh-4rem)]">
      <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-8 px-4 pb-8 pt-10 sm:px-6 lg:grid-cols-[0.4fr_0.6fr] lg:gap-12 lg:pt-14">
        {/* left — pitch */}
        <div className="flex flex-col justify-center">
          <motion.div
            className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold/90"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <span className="h-px w-8 bg-gold/70" aria-hidden />
            {t(locale, 'pub.hero_badge_live')}
          </motion.div>

          <h1 className="mt-5 font-heading text-[clamp(2.1rem,4.8vw,5rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
            <Line delay={0.2}>{t(locale, 'pub.hero_line1')}</Line>
            <Line delay={0.38}>
              <span className="bg-gradient-to-r from-gold via-[#f0b429] to-gold bg-clip-text text-transparent">
                {t(locale, 'pub.hero_line2')}
              </span>
            </Line>
          </h1>

          <motion.p
            className="mt-5 max-w-md text-[15px] leading-relaxed text-white/70"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease: EASE }}
          >
            {t(locale, 'pub.hero2_sub')}
          </motion.p>

          <motion.div
            className="mt-7 flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7, ease: EASE }}
          >
            <Link
              href="/courses"
              className="group inline-flex h-12 items-center gap-2 rounded-md bg-gold px-6 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
            >
              {t(locale, 'pub.hero_cta_courses')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-12 items-center rounded-md border border-white/25 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              {t(locale, 'pub.hero_cta_start')}
            </Link>
          </motion.div>

          <motion.p
            className="mt-8 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            {statsLine}
          </motion.p>
        </div>

        {/* right — the live setup chart */}
        <motion.div
          className="flex min-h-0 flex-col justify-center"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
        >
          <div className="lg:h-[78%] lg:min-h-[420px]">
            <TradeStory locale={locale} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
