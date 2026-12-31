'use client';

import Link from 'next/link';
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
 * Hero — light theme, "one trade setup, live". Left: kicker, headline,
 * description, buttons and a quiet stats line. Right: the animated
 * trade-story chart with a soft blue glow behind it.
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
    <section
      className="relative flex min-h-[calc(100svh-4.5rem)] flex-col overflow-hidden border-b border-[#001B52]/10 bg-[#F7F9FC] text-[#001B52] lg:h-[calc(100svh-4.5rem)]"
      style={{
        backgroundImage:
          'linear-gradient(rgba(0,27,82,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(0,27,82,0.035) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
      }}
    >
      {/* gold hairline — the price line motif hand-off into the navy section */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#B7750A]/50 to-transparent"
        aria-hidden
      />
      <div className="mx-auto grid w-full max-w-[1560px] flex-1 grid-cols-1 gap-8 px-4 pb-5 pt-7 sm:px-6 lg:grid-cols-[0.44fr_0.56fr] lg:gap-10 lg:pt-9 lg:pb-7">
        {/* left — pitch */}
        <div className="flex flex-col justify-center">
          <motion.div
            className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8A5A00]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <span className="h-px w-8 bg-[#B7750A]/70" aria-hidden />
            {t(locale, 'pub.hero_badge_live')}
          </motion.div>

          <h1 className="mt-6 font-heading text-[clamp(2.2rem,min(5vw,9vh),5.25rem)] font-extrabold leading-[1.0] tracking-[-0.03em] text-[#001B52]">
            <Line delay={0.2}>{t(locale, 'pub.hero_line1')}</Line>
            <Line delay={0.38}>
              <span className="text-[#B7750A]">{t(locale, 'pub.hero_line2')}</span>
            </Line>
          </h1>

          <motion.p
            className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600 xl:text-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease: EASE }}
          >
            {t(locale, 'pub.hero2_sub')}
          </motion.p>

          <motion.div
            className="mt-8 flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7, ease: EASE }}
          >
            <Link
              href="/courses"
              className="group inline-flex h-14 items-center gap-2.5 rounded-md bg-[#001B52] px-8 text-base font-bold text-white transition-colors hover:bg-[#0a2a6b]"
            >
              {t(locale, 'pub.hero_cta_courses')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-14 items-center rounded-md border border-[#001B52]/25 bg-white px-8 text-base font-bold text-[#001B52] transition-colors hover:border-[#001B52]/60 hover:bg-[#F1F5F9]"
            >
              {t(locale, 'pub.hero_cta_start')}
            </Link>
          </motion.div>

          <motion.p
            className="mt-10 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-slate-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            {statsLine}
          </motion.p>
        </div>

        {/* right — the live setup chart, with soft blue glow behind */}
        <motion.div
          className="relative flex min-h-0 flex-col justify-center"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
        >
          <div
            className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(closest-side,rgba(1,120,215,0.14),transparent)]"
            aria-hidden
          />
          <div className="relative lg:h-[65vh]">
            <TradeStory locale={locale} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
