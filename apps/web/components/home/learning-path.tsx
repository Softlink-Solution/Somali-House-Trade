'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowRight, Check } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import type { CourseCardData } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';
import { EASE, Reveal } from './motion';

const STAGE_CATS = ['forex-basics', 'smart-money-ict', 'trading-plans-systems'] as const;
const STAGES = [
  { t: 'pub.lp_1_t', d: 'pub.lp_1_d' },
  { t: 'pub.lp_2_t', d: 'pub.lp_2_d' },
  { t: 'pub.lp_3_t', d: 'pub.lp_3_d' },
] as const;
const AUTO_MS = 2600;

/* ------------------------------------------------------------------ */
/* candle dataset — one series, three readings                          */
/* ------------------------------------------------------------------ */

type Candle = { o: number; h: number; l: number; c: number };

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RANGE_LOW = 0.38;
const RANGE_HIGH = 0.6;
const BOS_REACH = 0.8;
const ZONE_LO = 0.55;
const ZONE_HI = 0.63;
const ENTRY_L = 0.555;
const SL_L = 0.21;
const TP_L = 0.885;
const SWEEP_L = 0.235;
const L_MIN = 0.2;
const L_MAX = 0.93;

function buildCandles(n: number): Candle[] {
  const rand = mulberry32(20260215);
  const j = (amt: number) => (rand() - 0.5) * amt;
  const rEnd = Math.round(n * 0.34);
  const bEnd = Math.round(n * 0.62);
  const pEnd = Math.round(n * 0.8);
  const out: Candle[] = [];

  for (let i = 0; i < rEnd; i++) {
    const phase = i % 4;
    let o: number, c: number;
    if (phase === 0 || phase === 2) { o = 0.5 + j(0.02); c = 0.57 + j(0.015); }
    else { o = 0.55 + j(0.02); c = 0.46 + j(0.015); }
    const isLow = i === rEnd - 1 || i === rEnd - 3;
    out.push({ o, c, h: Math.max(o, c) + 0.012 + rand() * 0.01, l: isLow ? RANGE_LOW : Math.min(o, c) - 0.01 - rand() * 0.015 });
  }
  out.push({ o: 0.47, c: 0.52, h: 0.545, l: SWEEP_L }); // the sweep
  const bosCount = bEnd - rEnd - 1;
  for (let i = 0; i < bosCount; i++) {
    const f = i / Math.max(1, bosCount - 1);
    const o = 0.52 + f * (BOS_REACH - 0.52) * 0.9;
    const c = Math.min(BOS_REACH - 0.02, o + 0.045 + j(0.008));
    out.push({ o, c, h: c + 0.008, l: Math.min(o, c) - 0.006 });
  }
  const pullCount = pEnd - bEnd;
  for (let i = 0; i < pullCount; i++) {
    const f = i / Math.max(1, pullCount - 1);
    const c = BOS_REACH - f * (BOS_REACH - ENTRY_L) + j(0.006);
    const o = i === 0 ? BOS_REACH - 0.01 : out[out.length - 1].c;
    out.push({ o, c, h: Math.max(o, c) + 0.01, l: Math.min(o, c) - 0.008 - (i === pullCount - 1 ? 0.012 : 0) });
  }
  const tgtCount = n - pEnd;
  for (let i = 0; i < tgtCount; i++) {
    const last = i === tgtCount - 1;
    const f = i / Math.max(1, tgtCount - 1);
    const targetC = last ? TP_L : ENTRY_L + f * (TP_L - ENTRY_L) * 0.85 + j(0.005);
    const o = out[out.length - 1].c;
    const c = Math.min(TP_L + 0.003, Math.max(ENTRY_L - 0.01, targetC));
    out.push({ o, c, h: last ? TP_L + 0.006 : Math.max(o, c) + 0.006, l: Math.min(o, c) - 0.006 });
  }
  return out.slice(0, n);
}

/* ------------------------------------------------------------------ */
/* geometry                                                            */
/* ------------------------------------------------------------------ */

interface Geo { W: number; H: number; padL: number; padR: number; padT: number; padB: number; plotW: number; plotH: number; fs: number; fsTag: number }

const GEO_DESKTOP: Geo = { W: 1000, H: 560, padL: 28, padR: 180, padT: 30, padB: 30, plotW: 792, plotH: 500, fs: 15, fsTag: 16 };
const GEO_MOBILE: Geo = { W: 400, H: 400, padL: 14, padR: 66, padT: 24, padB: 24, plotW: 320, plotH: 352, fs: 17, fsTag: 18 };

function AxisTag({ g, y, color, text }: { g: Geo; y: number; color: string; text: string }) {
  const w = Math.min(g.fsTag * text.length * 0.62 + 18, g.padR - 14);
  return (
    <g>
      <rect x={g.W - w - 8} y={y - g.fsTag * 0.85} width={w} height={g.fsTag * 1.7} rx={g.fsTag * 0.35}
        fill={color} fillOpacity="0.14" stroke={color} strokeOpacity="0.65" strokeWidth="1.2" />
      <text x={g.W - w / 2 - 8} y={y + g.fsTag * 0.38} textAnchor="middle" fontSize={g.fsTag} fontWeight="800"
        fontFamily="ui-monospace, monospace" fill={color} letterSpacing="0.5">
        {text.toUpperCase()}
      </text>
      <line x1={g.W - g.padR} y1={y} x2={g.W - w - 10} y2={y} stroke={color} strokeOpacity="0.4" strokeWidth="1" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* section                                                             */
/* ------------------------------------------------------------------ */

export function LearningPath({ locale, coursesByCategory }: { locale: Locale; coursesByCategory: Record<string, CourseCardData[]> }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-12% 0px' });
  const [stage, setStage] = useState(1);
  const [compact, setCompact] = useState(false);
  const interacted = useRef(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const f = () => setCompact(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  // auto-advance once through the stages after the section enters view
  const willAuto = inView && !reduce && !interacted.current && stage < 3;
  useEffect(() => {
    if (!willAuto) return;
    const id = setTimeout(() => {
      if (!interacted.current) setStage((s) => Math.min(3, s + 1));
    }, AUTO_MS);
    return () => clearTimeout(id);
  }, [willAuto, stage]);

  const stopAuto = () => { interacted.current = true; };
  const go = (s: number) => { stopAuto(); setStage(s); };

  const g = compact ? GEO_MOBILE : GEO_DESKTOP;
  const n = compact ? 22 : 36;
  const candles = useMemo(() => buildCandles(n), [n]);
  const yOf = (level: number) => {
    const tt = Math.min(1, Math.max(0, (level - L_MIN) / (L_MAX - L_MIN)));
    return g.padT + (1 - tt) * g.plotH;
  };
  const cw = g.plotW / n;
  const xOf = (i: number) => g.padL + i * cw + cw / 2;
  const bodyW = Math.max(compact ? 5 : 8, cw * 0.55);
  const axisX = g.W - g.padR;

  const liqY = yOf(RANGE_LOW);
  const bosY = yOf(RANGE_HIGH);
  const zoneY1 = yOf(ZONE_HI);
  const zoneY2 = yOf(ZONE_LO);
  const entryY = yOf(ENTRY_L);
  const slY = yOf(SL_L);
  const tpY = yOf(TP_L);
  const sweepIdx = Math.round(n * 0.34);
  const sweepX = xOf(sweepIdx);
  const sweepY = yOf(SWEEP_L);
  const ohlcIdx = Math.max(2, Math.round(n * 0.17));
  const buyIdx = Math.round(n * 0.26);
  const oc = candles[ohlcIdx];
  const ocX = xOf(ohlcIdx);

  const onSwipeStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onSwipeEnd = (e: React.TouchEvent) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 40) return;
    stopAuto();
    setStage((s) => (dx < 0 ? Math.min(3, s + 1) : Math.max(1, s - 1)));
  };

  const stageCourses = STAGE_CATS.map((slug) => (coursesByCategory[slug] ?? []).slice(0, 3));

  return (
    <section
      ref={ref}
      className="relative border-t border-white/10 bg-navy px-4 py-10 text-white sm:px-6 sm:py-14"
      aria-label={t(locale, 'pub.lp_title')}
      onMouseEnter={stopAuto}
      onTouchStart={onSwipeStart}
      onTouchEnd={onSwipeEnd}
    >
      <div className="mx-auto max-w-[1280px]">
        {/* headline */}
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold/80">
            <span className="h-px w-8 bg-gold/70" aria-hidden />
            {t(locale, 'pub.lp_title')}
          </p>
          <h2 className="mt-3 max-w-3xl font-heading text-[clamp(1.7rem,min(3vw,5.5vh),2.4rem)] font-extrabold leading-[1.05] tracking-tight">
            {t(locale, 'pub.lp_headline')}
          </h2>
        </Reveal>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:mt-8 lg:grid-cols-[6fr_4fr] lg:gap-8">
          {/* ---------- chart panel ---------- */}
          <div className="flex min-w-0 flex-col">
            {/* mobile segmented control */}
            <div className="mb-3 flex gap-1 rounded-lg border border-white/12 bg-white/[0.04] p-1 lg:hidden" role="tablist">
              {STAGES.map((s, i) => (
                <button
                  key={s.t}
                  type="button"
                  role="tab"
                  aria-selected={stage === i + 1}
                  onClick={() => go(i + 1)}
                  className={cn(
                    'flex-1 rounded-md px-3 py-2 font-mono text-xs font-bold transition-colors',
                    stage === i + 1 ? 'bg-gold text-navy' : 'text-white/60',
                  )}
                >
                  {String(i + 1).padStart(2, '0')} · {t(locale, s.t)}
                </button>
              ))}
            </div>

            <div className={cn(
              'relative overflow-hidden rounded-xl border border-white/15 bg-gradient-to-b from-[#0a2f6e] via-navy to-[#001338] shadow-[0_24px_60px_rgba(0,18,60,0.5),inset_0_1px_0_rgba(255,255,255,0.08)]',
              compact ? 'aspect-square' : 'h-[280px] sm:h-[340px] lg:h-[min(48vh,430px)]',
            )}>
              <div className="pointer-events-none absolute -inset-px rounded-xl" style={{ boxShadow: '0 0 50px rgba(220,142,6,0.09), 0 0 100px rgba(1,120,215,0.10)' }} aria-hidden />
              <svg viewBox={`0 0 ${g.W} ${g.H}`} className="block h-full w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={t(locale, 'pub.lp_title')}>
                {/* grid + axis */}
                {[0.2, 0.4, 0.6, 0.8].map((f) => {
                  const y = g.padT + f * g.plotH;
                  return <line key={f} x1={g.padL} y1={y} x2={axisX} y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />;
                })}
                <line x1={axisX} y1={g.padT} x2={axisX} y2={g.H - g.padB} stroke="rgba(255,255,255,0.16)" strokeWidth="1" />

                {/* ---------- stage 1: OHLC + pair + buy ---------- */}
                <motion.g animate={{ opacity: stage === 1 && inView ? 1 : 0 }} transition={{ duration: 0.45, ease: EASE }}>
                  {oc && (
                    <g>
                      {/* OHLC leader lines */}
                      <line x1={ocX + bodyW / 2} y1={yOf(oc.o)} x2={axisX - 8} y2={yOf(oc.o)} stroke="rgba(255,255,255,0.25)" strokeWidth="1" strokeDasharray="2 3" />
                      <line x1={ocX + bodyW / 2} y1={yOf(oc.c)} x2={axisX - 8} y2={yOf(oc.c)} stroke="rgba(255,255,255,0.25)" strokeWidth="1" strokeDasharray="2 3" />
                      <line x1={ocX - bodyW / 2} y1={yOf(oc.h)} x2={axisX - 8} y2={yOf(oc.h)} stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="2 3" />
                      <line x1={ocX - bodyW / 2} y1={yOf(oc.l)} x2={axisX - 8} y2={yOf(oc.l)} stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="2 3" />
                      {/* labels */}
                      <text x={axisX - 10} y={yOf(oc.o) + g.fs * 0.36} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="rgba(255,255,255,0.75)">{t(locale, 'pub.ohlc_o')}</text>
                      <text x={axisX - 10} y={yOf(oc.c) + g.fs * 0.36} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="rgba(255,255,255,0.75)">{t(locale, 'pub.ohlc_c')}</text>
                      <text x={axisX - 10} y={yOf(oc.h) - 6} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="rgba(255,255,255,0.6)">{t(locale, 'pub.ohlc_h')}</text>
                      <text x={axisX - 10} y={yOf(oc.l) + g.fs * 1.1} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="rgba(255,255,255,0.6)">{t(locale, 'pub.ohlc_l')}</text>
                    </g>
                  )}
                  {/* buy marker */}
                  {(() => {
                    const bx = xOf(buyIdx);
                    const by = yOf(candles[buyIdx].l) + 14;
                    return (
                      <g>
                        <path d={`M ${bx} ${by - 16} l 7 10 h -14 z`} fill="#34D399" />
                        <text x={bx + 12} y={by - 2} fontSize={g.fs} fontWeight="800" fontFamily="ui-monospace, monospace" fill="#34D399" letterSpacing="1">
                          {t(locale, 'pub.lbl_buy').toUpperCase()}
                        </text>
                      </g>
                    );
                  })()}
                </motion.g>

                {/* ---------- stage 2: smart money ---------- */}
                {stage >= 2 && inView && (
                  <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, ease: EASE }}>
                    <line x1={g.padL} y1={liqY} x2={axisX} y2={liqY} stroke="rgba(220,142,6,0.55)" strokeWidth="1" strokeDasharray="4 5" />
                    <AxisTag g={g} y={liqY} color="#DC8E06" text={t(locale, 'pub.lbl_liquidity')} />
                    <circle cx={sweepX} cy={sweepY} r={compact ? 6 : 8} fill="none" stroke="#F87171" strokeWidth="2" opacity="0.9" />
                    <text x={Math.min(sweepX + 14, axisX - 130)} y={sweepY + g.fs * 0.4} fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="#F87171" letterSpacing="1">
                      {t(locale, 'pub.lbl_sweep').toUpperCase()}
                    </text>
                    <line x1={g.padL} y1={bosY} x2={axisX} y2={bosY} stroke="rgba(52,211,153,0.5)" strokeWidth="1" strokeDasharray="4 5" />
                    {(!compact || stage === 2) && <AxisTag g={g} y={bosY} color="#34D399" text={t(locale, 'pub.lbl_bos')} />}
                    <rect x={g.padL} y={zoneY1} width={axisX - g.padL} height={zoneY2 - zoneY1}
                      fill="rgba(1,120,215,0.10)" stroke="rgba(1,120,215,0.45)" strokeWidth="1" />
                  </motion.g>
                )}

                {/* ---------- stage 3: plan ---------- */}
                {stage >= 3 && inView && (
                  <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, ease: EASE }}>
                    {/* risk / reward shading */}
                    <rect x={g.padL} y={entryY} width={axisX - g.padL} height={slY - entryY} fill="rgba(248,113,113,0.07)" />
                    <rect x={g.padL} y={tpY} width={axisX - g.padL} height={entryY - tpY} fill="rgba(220,142,6,0.09)" />
                    <line x1={g.padL} y1={entryY} x2={axisX} y2={entryY} stroke="#34D399" strokeWidth="1.5" strokeDasharray="6 4" />
                    <line x1={g.padL} y1={slY} x2={axisX} y2={slY} stroke="#F87171" strokeWidth="1.5" strokeDasharray="6 4" />
                    <line x1={g.padL} y1={tpY} x2={axisX} y2={tpY} stroke="#DC8E06" strokeWidth="1.5" strokeDasharray="6 4" />
                    <AxisTag g={g} y={entryY} color="#34D399" text={t(locale, 'pub.lbl_entry')} />
                    <AxisTag g={g} y={slY} color="#F87171" text={t(locale, 'pub.lbl_stop')} />
                    <AxisTag g={g} y={tpY} color="#DC8E06" text={t(locale, 'pub.lbl_target')} />
                  </motion.g>
                )}

                {/* candles — same series in every stage */}
                <g>
                  {candles.map((cd, i) => {
                    const x = xOf(i);
                    const up = cd.c >= cd.o;
                    const col = up ? '#34D399' : '#F87171';
                    const yO = yOf(cd.o);
                    const yC = yOf(cd.c);
                    const top = Math.min(yO, yC);
                    const bh = Math.max(3, Math.abs(yC - yO));
                    return (
                      <g key={i}>
                        <line x1={x} y1={yOf(cd.h)} x2={x} y2={yOf(cd.l)} stroke={col} strokeWidth={compact ? 1.4 : 1.8} opacity="0.95" />
                        <rect x={x - bodyW / 2} y={top} width={bodyW} height={bh} fill={col} opacity="0.95" rx="1" />
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* chrome */}
              <div className="absolute left-3 top-3 rounded-sm border border-white/15 bg-navy/80 px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-white/60 backdrop-blur-sm">
                EUR/USD
              </div>
              <div className="absolute bottom-3 left-3 rounded-sm border border-white/15 bg-navy/80 px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-white/50 backdrop-blur-sm">
                {t(locale, 'pub.chart_example')}
              </div>
            </div>
          </div>

          {/* ---------- desktop stage selectors ---------- */}
          <div className="hidden flex-col gap-3 lg:flex">
            {STAGES.map((s, i) => {
              const st = i + 1;
              const active = stage === st;
              const courses = stageCourses[i];
              return (
                <button
                  key={s.t}
                  type="button"
                  onClick={() => go(st)}
                  aria-expanded={active}
                  className={cn(
                    'relative overflow-hidden rounded-lg border px-4 py-3.5 text-left transition-colors sm:px-5',
                    active ? 'border-gold/60 bg-gold/[0.07]' : 'border-white/12 bg-white/[0.03] hover:border-white/30',
                  )}
                >
                  {/* auto-advance progress bar */}
                  {active && willAuto && (
                    <motion.span
                      key={`p-${st}`}
                      className="absolute inset-x-0 top-0 h-[3px] bg-gold"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: AUTO_MS / 1000, ease: 'linear' }}
                      style={{ transformOrigin: 'left' }}
                    />
                  )}
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex items-baseline gap-3">
                      <span className={cn('font-mono text-xs font-bold', active ? 'text-gold' : 'text-white/40')}>
                        {String(st).padStart(2, '0')}
                      </span>
                      <span className={cn('font-heading text-lg font-extrabold tracking-tight', active ? 'text-white' : 'text-white/75')}>
                        {t(locale, s.t)}
                      </span>
                    </span>
                    <ArrowRight className={cn('h-4 w-4 shrink-0 transition-transform', active ? 'rotate-90 text-gold' : 'text-white/30')} weight="bold" />
                  </span>
                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.span
                        key="body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="block overflow-hidden"
                      >
                        <span className="mt-3 block text-[13px] leading-relaxed text-white/65">{t(locale, s.d)}</span>
                        {courses.length > 0 && (
                          <span className="mt-3 block space-y-1.5">
                            {courses.map((c) => (
                              <span key={c.id} className="flex items-center justify-between gap-3 border-t border-white/10 pt-1.5 text-[13px]">
                                <span className="min-w-0 truncate font-semibold text-white/85">{c.title}</span>
                                <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-white/50">
                                  <span className="uppercase">{c.level}</span>
                                  <span className="tabular-nums text-gold/90">{formatPrice(c.priceCents, locale)}</span>
                                </span>
                              </span>
                            ))}
                          </span>
                        )}
                        <Link
                          href={`/courses?category=${STAGE_CATS[i]}`}
                          onClick={stopAuto}
                          className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-gold hover:text-gold/80"
                        >
                          {t(locale, 'pub.lp_start')}
                          <ArrowRight className="h-3.5 w-3.5" weight="bold" />
                        </Link>
                        {st === 3 && <Checklist locale={locale} />}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------- mobile: active stage detail ---------- */}
        <div className="mt-5 lg:hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="rounded-lg border border-white/12 bg-white/[0.03] px-5 py-4"
            >
              <p className="font-mono text-xs font-bold text-gold">{String(stage).padStart(2, '0')} / 03</p>
              <h3 className="mt-2 font-heading text-xl font-extrabold tracking-tight">{t(locale, STAGES[stage - 1].t)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{t(locale, STAGES[stage - 1].d)}</p>
              {stageCourses[stage - 1].length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {stageCourses[stage - 1].map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-3 border-t border-white/10 pt-1.5 text-sm">
                      <span className="min-w-0 truncate font-semibold text-white/85">{c.title}</span>
                      <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-white/50">
                        <span className="uppercase">{c.level}</span>
                        <span className="tabular-nums text-gold/90">{formatPrice(c.priceCents, locale)}</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <Link
                href={`/courses?category=${STAGE_CATS[stage - 1]}`}
                onClick={stopAuto}
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-gold"
              >
                {t(locale, 'pub.lp_start')}
                <ArrowRight className="h-3.5 w-3.5" weight="bold" />
              </Link>
              {stage === 3 && <Checklist locale={locale} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* three-item pre-trade checklist — ticks itself when stage 3 is active */
function Checklist({ locale }: { locale: Locale }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const items = ['pub.lp_check_1', 'pub.lp_check_2', 'pub.lp_check_3'] as const;
  return (
    <div ref={ref} className="mt-3 rounded-md border border-gold/25 bg-gold/[0.05] px-3.5 py-2.5">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold/80">{t(locale, 'pub.lp_check_title')}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((k, i) => (
          <li key={k} className="flex items-start gap-2.5 text-[13px] leading-snug text-white/75">
            <motion.span
              initial={reduce ? { scale: 1 } : { scale: 0 }}
              animate={inView ? { scale: 1 } : {}}
              transition={{ duration: 0.3, delay: 0.3 + i * 0.4, ease: EASE }}
              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold"
            >
              <Check className="h-2.5 w-2.5" weight="bold" />
            </motion.span>
            {t(locale, k)}
          </li>
        ))}
      </ul>
    </div>
  );
}
