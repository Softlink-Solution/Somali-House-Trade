'use client';

import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useMotionValueEvent, AnimatePresence } from 'motion/react';
import { t, type Locale } from '@/lib/i18n';
import { EASE } from './motion';

const STAGES = [
  { t: 'pub.lp_1_t', d: 'pub.lp_1_d' },
  { t: 'pub.lp_2_t', d: 'pub.lp_2_d' },
  { t: 'pub.lp_3_t', d: 'pub.lp_3_d' },
] as const;

// chart node positions along the path (viewBox 0 0 600 360)
const NODES: readonly (readonly [number, number])[] = [
  [80, 260],
  [260, 170],
  [440, 90],
];
const LINE_PTS = [
  [20, 300],
  ...NODES,
  [580, 40],
] as const;

function pathFrom(pts: readonly (readonly [number, number])[]) {
  return pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
}

/**
 * Pinned learning path (desktop): the chart stays fixed while three
 * stages crossfade on scroll, each lighting a new node on the line.
 * Mobile renders a plain stacked list — no pinned scrolling.
 */
export function LearningPath({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });

  return (
    <>
      {/* ---------- desktop: pinned scroll ---------- */}
      <section ref={ref} className="relative hidden md:block" style={{ height: '340vh' }} aria-label={t(locale, 'pub.lp_title')}>
        <div className="sticky top-0 flex h-svh items-center overflow-hidden bg-navy text-white">
          <PathStage locale={locale} progress={scrollYProgress} reduce={reduce} />
        </div>
      </section>

      {/* ---------- mobile / narrow: static list ---------- */}
      <section className="border-t border-white/10 bg-navy px-4 py-14 text-white md:hidden">
        <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold/80">
          <span className="h-px w-8 bg-gold/70" aria-hidden />
          {t(locale, 'pub.lp_title')}
        </p>
        <div className="mt-8 space-y-8">
          {STAGES.map((s, i) => (
            <div key={s.t} className="flex gap-5">
              <span className="font-mono text-sm font-bold text-gold">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="font-heading text-2xl font-extrabold tracking-tight">{t(locale, s.t)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{t(locale, s.d)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function PathStage({
  locale,
  progress,
  reduce,
}: {
  locale: Locale;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  reduce: boolean | null;
}) {
  const [stage, setStage] = useState(0);

  useMotionValueEvent(progress, 'change', (v) => {
    const s = v < 0.38 ? 0 : v < 0.72 ? 1 : 2;
    setStage((prev) => (prev === s ? prev : s));
  });

  const lit = stage + 1; // nodes lit so far

  return (
    <div className="mx-auto grid w-full max-w-[1600px] grid-cols-[1.1fr_1fr] items-center gap-10 px-4 sm:px-6">
      {/* chart — fixed while stages change */}
      <div className="relative">
        <svg viewBox="0 0 600 360" className="w-full" role="img" aria-label={t(locale, 'pub.lp_title')}>
          {/* grid */}
          {[60, 140, 220, 300].map((y) => (
            <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          ))}
          {/* full path (dim) */}
          <path d={pathFrom(LINE_PTS)} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" strokeDasharray="5 7" />
          {/* lit path up to current node */}
          <motion.path
            key={lit}
            d={pathFrom(LINE_PTS.slice(0, lit + 1))}
            fill="none"
            stroke="#DC8E06"
            strokeWidth="2.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
          />
          {/* nodes */}
          {NODES.map(([nx, ny], i) => {
            const active = i < lit;
            const current = i === stage;
            return (
              <g key={i}>
                {active && (
                  <motion.circle
                    cx={nx}
                    cy={ny}
                    r="14"
                    fill="rgba(220,142,6,0.18)"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    style={{ transformOrigin: `${nx}px ${ny}px` }}
                  />
                )}
                <circle
                  cx={nx}
                  cy={ny}
                  r={current ? 7 : 5}
                  fill={active ? '#DC8E06' : 'rgba(255,255,255,0.35)'}
                  stroke={current ? '#fff' : 'transparent'}
                  strokeWidth="2"
                />
                <text
                  x={nx}
                  y={ny + 30}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.4)"
                  fontSize="11"
                  fontFamily="ui-monospace, monospace"
                  letterSpacing="2"
                >
                  {String(i + 1).padStart(2, '0')}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* stage text — crossfades */}
      <div className="relative min-h-[280px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <p className="font-mono text-sm font-bold text-gold">{String(stage + 1).padStart(2, '0')} / 03</p>
            <h3 className="mt-4 font-heading text-[clamp(2rem,4vw,3.6rem)] font-extrabold leading-[1.02] tracking-tight">
              {t(locale, STAGES[stage].t)}
            </h3>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/65">{t(locale, STAGES[stage].d)}</p>
          </motion.div>
        </AnimatePresence>

        {/* progress ticks */}
        <div className="absolute bottom-0 flex gap-2">
          {STAGES.map((_, i) => (
            <span
              key={i}
              className={`h-1 rounded-full transition-all duration-500 ${i <= stage ? 'w-10 bg-gold' : 'w-5 bg-white/20'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
