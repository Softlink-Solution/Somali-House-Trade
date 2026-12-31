'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useInView } from 'motion/react';
import { t, type Locale } from '@/lib/i18n';
import { EASE } from './motion';
import { Reveal } from './motion';

const STAGES = [
  { t: 'pub.lp_1_t', d: 'pub.lp_1_d' },
  { t: 'pub.lp_2_t', d: 'pub.lp_2_d' },
  { t: 'pub.lp_3_t', d: 'pub.lp_3_d' },
] as const;

// one rising path, viewBox 0 0 1000 380
const NODES: readonly (readonly [number, number])[] = [
  [150, 290],
  [500, 185],
  [850, 80],
];
const PATH_D = `M 40 330 L ${NODES.map(([x, y]) => `${x} ${y}`).join(' L ')} L 960 30`;

/**
 * Learning path — a single rising route drawn when it enters view,
 * with all three stages visible at once. No pinned scrolling.
 */
export function LearningPath({ locale }: { locale: Locale }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const draw = reduce || inView;

  return (
    <section className="border-t border-white/10 bg-navy px-4 py-16 text-white sm:px-6 sm:py-20" aria-label={t(locale, 'pub.lp_title')}>
      <div className="mx-auto max-w-[1600px]">
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold/80">
            <span className="h-px w-8 bg-gold/70" aria-hidden />
            {t(locale, 'pub.lp_title')}
          </p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">{t(locale, 'pub.lp_sub')}</p>
        </Reveal>

        {/* rising path */}
        <div ref={ref} className="mt-10">
          <svg viewBox="0 0 1000 380" className="block w-full" role="img" aria-label={t(locale, 'pub.lp_title')}>
            {[80, 160, 240, 320].map((y) => (
              <line key={y} x1="0" y1={y} x2="1000" y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            ))}
            <path d={PATH_D} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="4 8" />
            <motion.path
              d={PATH_D}
              fill="none"
              stroke="#DC8E06"
              strokeWidth="3"
              strokeLinecap="round"
              initial={reduce ? { pathLength: 1 } : { pathLength: 0 }}
              animate={draw ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 1.6, ease: EASE }}
            />
            {NODES.map(([nx, ny], i) => (
              <g key={i}>
                <motion.circle
                  cx={nx}
                  cy={ny}
                  r="16"
                  fill="rgba(220,142,6,0.16)"
                  initial={reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
                  animate={draw ? { opacity: 1, scale: 1 } : {}}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.35, ease: EASE }}
                  style={{ transformOrigin: `${nx}px ${ny}px` }}
                />
                <circle cx={nx} cy={ny} r="6" fill="#DC8E06" />
                <circle cx={nx} cy={ny} r="11" fill="none" stroke="rgba(220,142,6,0.6)" strokeWidth="1.5" />
                <text
                  x={nx}
                  y={ny + (i === 0 ? 42 : i === 2 ? -24 : 42)}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.45)"
                  fontSize="13"
                  fontFamily="ui-monospace, monospace"
                  letterSpacing="2"
                >
                  {String(i + 1).padStart(2, '0')}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* stages — all visible at once */}
        <div className="mt-6 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {STAGES.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.12}>
              <div className="border-t border-gold/30 pt-5">
                <p className="font-mono text-xs font-bold text-gold">{String(i + 1).padStart(2, '0')} / 03</p>
                <h3 className="mt-3 font-heading text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">{t(locale, s.t)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{t(locale, s.d)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
