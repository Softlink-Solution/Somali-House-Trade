'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Pause, Play } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

/* ------------------------------------------------------------------ */
/* deterministic candlestick story dataset                             */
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

// ---- trade levels (0 = bottom, 1 = top of the price scale) ----------
const RANGE_LOW = 0.42;   // equal lows — the liquidity pool
const RANGE_HIGH = 0.62;  // range high
const BOS_REACH = 0.82;   // break-of-structure reach
const ZONE_LO = 0.44;     // demand zone bottom (origin of the strong move)
const ZONE_HI = 0.56;     // demand zone top
const ENTRY_L = 0.48;     // entry, lower inside the corrected zone
const SL_L = 0.32;        // stop loss — below the sweep wick low (0.34)
const TP_L = 0.88;        // target — 2.5R from entry
const SWEEP_L = 0.34;     // sweep wick low

const L_MIN = 0.3;
const L_MAX = 0.92;

function buildCandles(n: number): Candle[] {
  const rand = mulberry32(20260214);
  const j = (amt: number) => (rand() - 0.5) * amt;
  const rEnd = Math.round(n * 0.35);
  const bEnd = Math.round(n * 0.62);
  const pEnd = Math.round(n * 0.82);
  const out: Candle[] = [];

  // 1 — range with equal lows
  for (let i = 0; i < rEnd; i++) {
    const phase = i % 4;
    let o: number, c: number;
    if (phase === 0 || phase === 2) { o = 0.52 + j(0.02); c = 0.58 + j(0.015); }
    else { o = 0.56 + j(0.02); c = 0.48 + j(0.015); }
    const isLow = i === rEnd - 1 || i === rEnd - 3;
    out.push({ o, c, h: Math.max(o, c) + 0.012 + rand() * 0.01, l: isLow ? RANGE_LOW : Math.min(o, c) - 0.01 - rand() * 0.015 });
  }

  // 2 — the sweep: wick below the equal lows, close back inside
  out.push({ o: 0.49, c: 0.54, h: 0.565, l: SWEEP_L });

  // 3 — break of structure: strong leg above the range high
  const bosCount = bEnd - rEnd - 1;
  for (let i = 0; i < bosCount; i++) {
    const f = i / Math.max(1, bosCount - 1);
    const o = 0.54 + f * (BOS_REACH - 0.54) * 0.9;
    const c = Math.min(BOS_REACH - 0.02, o + 0.045 + j(0.008));
    out.push({ o, c, h: c + 0.008, l: Math.min(o, c) - 0.006 });
  }

  // 4 — deep pullback into the corrected demand zone, closing at entry
  const pullCount = pEnd - bEnd;
  for (let i = 0; i < pullCount; i++) {
    const f = i / Math.max(1, pullCount - 1);
    const c = BOS_REACH - f * (BOS_REACH - ENTRY_L) + j(0.006);
    const o = i === 0 ? BOS_REACH - 0.01 : out[out.length - 1].c;
    out.push({ o, c, h: Math.max(o, c) + 0.01, l: Math.min(o, c) - 0.008 - (i === pullCount - 1 ? 0.012 : 0) });
  }

  // 5 — target hit on the final candle, then hold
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

function stageCounts(n: number): number[] {
  const rEnd = Math.round(n * 0.35);
  const bEnd = Math.round(n * 0.62);
  const pEnd = Math.round(n * 0.82);
  return [rEnd, rEnd + 1, bEnd, pEnd, n];
}

const TABS = [1, 2, 3, 4] as const;

/** tween a numeric value toward target with rAF */
function useTween(target: number, duration = 900) {
  const [val, setVal] = useState(target);
  const valRef = useRef(target);
  const rafRef = useRef(0);
  useEffect(() => {
    const from = valRef.current;
    if (from === target) return;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (target - from) * e;
      valRef.current = v;
      setVal(v);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);
  return val;
}

/* ------------------------------------------------------------------ */
/* light-theme chart                                                   */
/* ------------------------------------------------------------------ */

interface Geo {
  W: number; H: number;
  padL: number; padR: number; padT: number; padB: number;
  plotW: number; plotH: number;
  fs: number; fsTag: number;
}

function geo(compact: boolean): Geo {
  if (compact) {
    return { W: 400, H: 430, padL: 14, padR: 60, padT: 22, padB: 20, plotW: 326, plotH: 388, fs: 17, fsTag: 19 };
  }
  return { W: 800, H: 620, padL: 20, padR: 176, padT: 26, padB: 26, plotW: 604, plotH: 568, fs: 14, fsTag: 15 };
}

type PillTone = 'gold' | 'red' | 'green' | 'blue';
const PILL: Record<PillTone, { bg: string; fg: string; stroke: string }> = {
  gold: { bg: '#FFFBEB', fg: '#8A5A00', stroke: '#FCD34D' },
  red: { bg: '#FEF2F2', fg: '#B91C1C', stroke: '#FECACA' },
  green: { bg: '#ECFDF5', fg: '#047857', stroke: '#A7F3D0' },
  blue: { bg: '#EFF6FF', fg: '#1D4ED8', stroke: '#BFDBFE' },
};

/** Right-margin price-axis tag — tinted pill, dark text. */
function AxisTag({ g, y, tone, text }: { g: Geo; y: number; tone: PillTone; text: string }) {
  const s = PILL[tone];
  const w = Math.min(g.fsTag * text.length * 0.62 + 20, g.padR - 14);
  return (
    <g>
      <rect x={g.W - w - 8} y={y - g.fsTag * 0.85} width={w} height={g.fsTag * 1.7} rx={g.fsTag * 0.4}
        fill={s.bg} stroke={s.stroke} strokeWidth="1.2" />
      <text x={g.W - w / 2 - 8} y={y + g.fsTag * 0.38} textAnchor="middle" fontSize={g.fsTag} fontWeight="800"
        fontFamily="ui-monospace, monospace" fill={s.fg} letterSpacing="0.5">
        {text.toUpperCase()}
      </text>
      <line x1={g.W - g.padR} y1={y} x2={g.W - w - 10} y2={y} stroke={s.stroke} strokeWidth="1" />
    </g>
  );
}

/** Inline tinted label pill. */
function Tag({ x, y, anchor, tone, text, fs }: { x: number; y: number; anchor?: 'start' | 'middle' | 'end'; tone: PillTone; text: string; fs: number }) {
  const s = PILL[tone];
  const w = fs * text.length * 0.62 + fs * 0.9;
  const h = fs * 1.7;
  const rx = x - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
  return (
    <g>
      <rect x={rx} y={y - h / 2} width={w} height={h} rx={h / 2} fill={s.bg} stroke={s.stroke} strokeWidth="1.2" />
      <text x={rx + w / 2} y={y + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight="800"
        fontFamily="ui-monospace, monospace" fill={s.fg} letterSpacing="0.5">
        {text.toUpperCase()}
      </text>
    </g>
  );
}

const UP = '#0F9D6E';
const DOWN = '#D64545';

/**
 * "One trade setup" story chart — light theme. Plays once through five
 * stages; four tabs jump stages; Replay restarts. ~40 candles desktop,
 * 25 mobile. Reduced motion: finished annotated chart.
 */
export function TradeStory({ locale }: { locale: Locale }) {
  const reduce = useReducedMotion();
  const [compact, setCompact] = useState(false);
  const [stage, setStage] = useState(reduce ? 5 : 1);
  const [playing, setPlaying] = useState(!reduce);
  const [hovered, setHovered] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: '-10% 0px' });

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const f = () => setCompact(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  const g = useMemo(() => geo(compact), [compact]);
  const n = compact ? 25 : 40;
  const candles = useMemo(() => buildCandles(n), [n]);
  const counts = useMemo(() => stageCounts(n), [n]);
  const shown = useTween(counts[stage - 1], 1000);
  const visible = Math.floor(shown);

  // loop: stages 1-4 advance, stage 5 holds 4s, then restart
  const active = playing && inView && !hovered && !reduce;
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => setStage((s) => (s >= 5 ? 1 : s + 1)), stage === 5 ? 4000 : 2400);
    return () => clearTimeout(id);
  }, [active, stage]);

  const jump = (s: number) => { setStage(s); setPlaying(false); };
  const replay = () => { setStage(1); setPlaying(true); };

  const yOf = (level: number) => {
    const t = Math.min(1, Math.max(0, (level - L_MIN) / (L_MAX - L_MIN)));
    return g.padT + (1 - t) * g.plotH;
  };
  const cw = g.plotW / n;
  const xOf = (i: number) => g.padL + i * cw + cw / 2;
  const bodyW = Math.max(compact ? 5 : 7, cw * 0.55);

  const zoneY1 = yOf(ZONE_HI);
  const zoneY2 = yOf(ZONE_LO);
  const zoneX = Math.max(g.padL, xOf(Math.round(n * 0.35)) - cw);
  const entryY = yOf(ENTRY_L);
  const slY = yOf(SL_L);
  const tpY = yOf(TP_L);
  const liqY = yOf(RANGE_LOW);
  const bosY = yOf(RANGE_HIGH);
  const sweepIdx = Math.round(n * 0.35);
  const sweepX = xOf(sweepIdx);
  const sweepY = yOf(SWEEP_L);

  const axisX = g.W - g.padR;

  return (
    <div ref={rootRef} className="flex h-full min-h-0 flex-col">
      {/* chart panel — white, soft shadow, hairline border */}
      <div
        className={cn('relative flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_2px_4px_rgba(15,23,42,0.04),0_18px_40px_-12px_rgba(15,23,42,0.16),0_48px_90px_-32px_rgba(1,120,215,0.25)]', !compact && 'flex-1')}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <svg viewBox={`0 0 ${g.W} ${g.H}`} className={cn('block w-full', compact ? 'aspect-square' : 'min-h-0 flex-1')} role="img" aria-label={t(locale, 'pub.chart_example')} preserveAspectRatio="xMidYMid meet">
          {/* gridlines + axis */}
          {[0.2, 0.4, 0.6, 0.8].map((f) => {
            const y = g.padT + f * g.plotH;
            return <line key={f} x1={g.padL} y1={y} x2={axisX} y2={y} stroke="#EEF2F7" strokeWidth="1" />;
          })}
          <line x1={axisX} y1={g.padT} x2={axisX} y2={g.H - g.padB} stroke="#CBD5E1" strokeWidth="1" />

          {/* demand zone — behind the candles */}
          {stage >= 4 && (
            <rect x={zoneX} y={zoneY1} width={axisX - zoneX} height={zoneY2 - zoneY1}
              fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1" />
          )}

          {/* candles */}
          <g>
            {candles.map((cd, i) => {
              if (i >= visible) return null;
              const x = xOf(i);
              const up = cd.c >= cd.o;
              const col = up ? UP : DOWN;
              const yO = yOf(cd.o);
              const yC = yOf(cd.c);
              const yH = yOf(cd.h);
              const yL = yOf(cd.l);
              const top = Math.min(yO, yC);
              const bh = Math.max(3, Math.abs(yC - yO));
              return (
                <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: Math.min(0.5, (i % 12) * 0.02) }}>
                  <line x1={x} y1={yH} x2={x} y2={yL} stroke={col} strokeWidth={compact ? 1.4 : 1.8} opacity="0.95" />
                  <rect x={x - bodyW / 2} y={top} width={bodyW} height={bh} fill={col} opacity="0.95" rx="1" />
                </motion.g>
              );
            })}
          </g>

          {/* ---- annotations ---- */}
          {/* Liquidity — shown from stage 1 */}
          {stage >= 1 && (
            <g>
              <line x1={g.padL} y1={liqY} x2={axisX} y2={liqY} stroke="#D97706" strokeWidth="1" strokeDasharray="4 5" opacity="0.7" />
              {compact ? (
                <Tag x={axisX - 8} y={liqY - 10} anchor="end" tone="gold" text={t(locale, 'pub.lbl_liquidity')} fs={g.fs} />
              ) : (
                <AxisTag g={g} y={liqY} tone="gold" text={t(locale, 'pub.lbl_liquidity')} />
              )}
            </g>
          )}

          {/* Sweep — stage 2; label sits beside the wick */}
          {stage >= 2 && (
            <g>
              <circle cx={sweepX} cy={sweepY} r={compact ? 6 : 8} fill="none" stroke={DOWN} strokeWidth="2" opacity="0.9" />
              {compact ? (
                <Tag x={axisX - 8} y={sweepY - 10} anchor="end" tone="red" text={t(locale, 'pub.lbl_sweep')} fs={g.fs} />
              ) : (
                <Tag x={Math.min(sweepX + 16, axisX - 140)} y={sweepY} tone="red" text={t(locale, 'pub.lbl_sweep')} fs={g.fs} />
              )}
            </g>
          )}

          {/* Break of structure — stage 3 */}
          {stage >= 3 && (
            <g>
              <line x1={g.padL} y1={bosY} x2={axisX} y2={bosY} stroke="#059669" strokeWidth="1" strokeDasharray="4 5" opacity="0.7" />
              {compact ? (
                <Tag x={axisX - 8} y={bosY - 10} anchor="end" tone="green" text={t(locale, 'pub.lbl_bos')} fs={g.fs} />
              ) : (
                <AxisTag g={g} y={bosY} tone="green" text={t(locale, 'pub.lbl_bos')} />
              )}
            </g>
          )}

          {/* demand zone + trade levels — stage 4+ */}
          {stage >= 4 && (
            <g>
              <line x1={g.padL} y1={entryY} x2={axisX} y2={entryY} stroke="#0178D7" strokeWidth="1.5" strokeDasharray="6 4" />
              <line x1={g.padL} y1={slY} x2={axisX} y2={slY} stroke={DOWN} strokeWidth="1.5" strokeDasharray="6 4" />
              <line x1={g.padL} y1={tpY} x2={axisX} y2={tpY} stroke="#B7750A" strokeWidth="1.5" strokeDasharray="6 4" />
              {compact ? (
                <Tag x={axisX - 8} y={entryY - 10} anchor="end" tone="blue" text={t(locale, 'pub.lbl_entry')} fs={g.fs} />
              ) : (
                <>
                  <AxisTag g={g} y={entryY} tone="blue" text={t(locale, 'pub.lbl_entry')} />
                  <AxisTag g={g} y={slY} tone="red" text={t(locale, 'pub.lbl_stop')} />
                  <AxisTag g={g} y={tpY} tone="gold" text={t(locale, 'pub.lbl_target')} />
                </>
              )}
            </g>
          )}
          {compact && stage === 5 && (
            <Tag x={axisX - 8} y={tpY - 10} anchor="end" tone="gold" text={t(locale, 'pub.lbl_target')} fs={g.fs} />
          )}
        </svg>

        {/* chrome */}
        <div className="absolute left-3 top-3 rounded-sm border border-[#E2E8F0] bg-white/85 px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500 backdrop-blur-sm">
          {t(locale, 'pub.chart_example')}
        </div>
        {/* pause / play */}
        {!reduce && (
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? t(locale, 'pub.pause') : t(locale, 'pub.play')}
            aria-pressed={playing}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-white/90 text-slate-600 shadow-sm backdrop-blur-sm transition-colors hover:border-[#8A5A00]/50 hover:text-[#8A5A00]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" weight="bold" /> : <Play className="h-3.5 w-3.5" weight="bold" />}
          </button>
        )}
        {stage === 5 && !reduce && (
          <motion.button
            type="button"
            onClick={replay}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute right-3 top-12 rounded-md border border-[#E2E8F0] bg-white/90 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A5A00] shadow-sm backdrop-blur-sm transition-colors hover:border-[#8A5A00]/50"
          >
            {t(locale, 'pub.replay')}
          </motion.button>
        )}
      </div>

      {/* step tabs — white, active = navy fill + progress bar */}
      <div className="mt-4 grid grid-cols-4 gap-1.5 sm:gap-2" role="tablist" aria-label={t(locale, 'pub.chart_example')}>
        {TABS.map((s) => {
          const active = stage === s || (s === 4 && stage === 5);
          const showProgress = active && playing && !reduce && stage < 5;
          return (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={stage === s}
              onClick={() => jump(s)}
              className={cn('relative overflow-hidden rounded-md border px-2 py-2 text-left transition-colors sm:px-3',
                active ? 'border-navy bg-navy' : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]')}
            >
              {showProgress && (
                <motion.span
                  key={`tab-${stage}`}
                  className="absolute inset-x-0 bottom-0 h-[3px] bg-gold"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 2.3, ease: 'linear' }}
                  style={{ transformOrigin: 'left' }}
                />
              )}
              <span className={cn('block font-mono text-[10px] font-bold', active ? 'text-gold' : 'text-slate-500')}>
                {String(s).padStart(2, '0')}
              </span>
              <span className={cn('mt-0.5 block truncate text-[11px] font-bold sm:text-xs', active ? 'text-white' : 'text-slate-600')}>
                {t(locale, `pub.ts_${s}_t`)}
              </span>
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={stage}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="mt-3 min-h-[2.6em] text-[13px] leading-relaxed text-slate-600"
        >
          {t(locale, stage === 5 ? 'pub.ts_4_d' : `pub.ts_${Math.min(stage, 4)}_d`)}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
