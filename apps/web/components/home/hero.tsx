'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Play } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { t, type Locale } from '@/lib/i18n';
import { EASE } from './motion';

function Line({ children, delay }: { children: ReactNode; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.14em]">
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
 * Hero — dark cinematic. Left: eyebrow pill, three-line headline
 * ("Step by Step" in red), supporting copy, CTAs and real count metrics.
 * Right: laptop trading-chart visual. Curved light divider at the bottom.
 */
export function Hero({ locale, stats }: { locale: Locale; stats: HeroStats }) {
  const reduce = useReducedMotion();
  const units: [number, string][] = [
    [stats.courses, 'pub.unit_courses'],
    [stats.teachers, 'pub.unit_teachers'],
    [stats.categories, 'pub.unit_categories'],
  ];

  return (
    <section className="relative overflow-hidden bg-coal text-white">
      {/* faint chart-grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden
      />
      {/* navy + red ambient glows */}
      <div className="pointer-events-none absolute -left-40 top-0 h-[480px] w-[480px] rounded-full bg-navy-deep/40 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full bg-brand/10 blur-3xl" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-6 px-5 pb-8 pt-7 sm:px-8 lg:grid-cols-[0.8fr_1fr] lg:gap-5 lg:pb-8 lg:pt-6">
        {/* left — pitch */}
        <div className="flex flex-col">
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="inline-flex w-fit items-center rounded-full border border-brand/60 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-brand-bright"
          >
            {t(locale, 'pub.hero_badge_live')}
          </motion.div>

          <h1 className="mt-5 font-heading text-[clamp(2.1rem,min(5.6vw,8.4vh),4rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
            <Line delay={0.2}>{t(locale, 'pub.hero_l1')}</Line>
            <Line delay={0.34}>{t(locale, 'pub.hero_l2')}</Line>
            <Line delay={0.48}>
              <span className="text-brand-bright">{t(locale, 'pub.hero_l3')}</span>
            </Line>
          </h1>

          <motion.p
            className="mt-4 max-w-[460px] text-base leading-relaxed text-mute-dark sm:text-[15px]"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: EASE }}
          >
            {t(locale, 'pub.hero_sub2')}
          </motion.p>

          <motion.div
            className="mt-6 flex flex-wrap items-center gap-3"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.72, ease: EASE }}
          >
            <Link
              href="/courses"
              className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-brand-press px-6 text-[15px] font-bold text-white transition-all hover:bg-brand-press-hover hover:shadow-[0_14px_34px_-10px_rgba(242,13,37,0.55)]"
            >
              {t(locale, 'pub.cta_browse')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-6 text-[15px] font-bold text-white backdrop-blur transition-colors hover:border-white/40 hover:bg-white/10"
            >
              <Play className="h-4 w-4 text-brand-bright" weight="fill" />
              {t(locale, 'pub.cta_free')}
            </Link>
          </motion.div>

          {/* real count metrics */}
          <motion.dl
            className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2"
            initial={reduce ? { opacity: 0 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.9 }}
          >
            {units.map(([n, key]) => (
              <div key={key} className="flex items-baseline gap-2">
                <dt className="sr-only">{t(locale, key)}</dt>
                <dd className="font-heading text-2xl font-extrabold tabular-nums text-white">{n}</dd>
                <dd className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-mute-dark">
                  {t(locale, n === 1 ? `${key}_one` : key)}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* right — hero visual (single image slot) */}
        <motion.div
          className="relative mx-auto w-full max-w-[720px] lg:max-w-none"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.45, ease: EASE }}
        >
          <Image
            src="/img/hero/futuristic-trading-market-surge.png"
            alt={t(locale, 'pub.hero_visual_alt')}
            width={1536}
            height={1024}
            priority
            sizes="(min-width: 1320px) 720px, (min-width: 1024px) 55vw, 100vw"
            className="h-auto w-full [mask-image:linear-gradient(to_top,transparent_0%,black_14%)] lg:[mask-image:linear-gradient(to_right,transparent_0%,black_20%,black_100%),linear-gradient(to_top,transparent_0%,black_8%)] lg:[mask-composite:intersect]"
          />
        </motion.div>
      </div>

      {/* curved divider into the light section */}
      <svg
        className="relative block h-11 w-full sm:h-12 lg:h-10"
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0,72 C240,20 480,0 720,12 C960,24 1200,44 1440,30 L1440,72 Z" fill="#F6F7FA" />
        <path d="M0,72 C240,20 480,0 720,12 C960,24 1200,44 1440,30" fill="none" stroke="#F20D25" strokeOpacity="0.55" strokeWidth="2.5" />
      </svg>
    </section>
  );
}
