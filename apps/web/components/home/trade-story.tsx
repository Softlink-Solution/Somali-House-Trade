'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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
const RANGE_LOW = 0.38;   // equal lows — the liquidity pool
const RANGE_HIGH = 0.60;  // range high
const BOS_REACH = 0.80;   // break-of-structure reach
const ZONE_LO = 0.55;     // demand zone bottom
const ZONE_HI = 0.63;     // demand zone top
const ENTRY_L = 0.56;     // entry inside the zone
const SL_L = 0.21;        // stop loss below the sweep low (0.235)
const TP_L = 0.885;       // target
const SWEEP_L = 0.235;    // sweep wick low

const L_MIN = 0.2;
const L_MAX = 0.93;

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
    if (phase === 0 || phase === 2) { o = 0.50 + j(0.02); c = 0.57 + j(0.015); }
    else { o = 0.55 + j(0.02); c = 0.46 + j(0.015); }
    const isLow = i === rEnd - 1 || i === rEnd - 3;
    out.push({ o, c, h: Math.max(o, c) + 0.012 + rand() * 0.01, l: isLow ? RANGE_LOW : Math.min(o, c) - 0.01 - rand() * 0.015 });
  }

  // 2 — the sweep: wick below the equal lows, close back inside
  out.push({ o: 0.47, c: 0.52, h: 0.545, l: SWEEP_L });

  // 3 — break of structure: strong leg above the range high
  const bosCount = bEnd - rEnd - 1;
  for (let i = 0; i < bosCount; i++) {
    const f = i / Math.max(1, bosCount - 1);
    const o = 0.52 + f * (BOS_REACH - 0.52) * 0.9;
    const c = Math.min(BOS_REACH - 0.02, o + 0.045 + j(0.008));
    out.push({ o, c, h: c + 0.008, l: Math.min(o, c) - 0.006 });
  }

  // 4 — pullback into the demand zone, closing at the entry level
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
/* chart                                                               */
/* ------------------------------------------------------------------ */

interface Geo {
  W: number; H: number;
  padL: number; padR: number; padT: number; padB: number;
  plotW: number; plotH: number;
  fs: number; fsTag: number;
}

function geo(compact: boolean): Geo {
  if (compact) {
    return { W: 400, H: 430, padL: 14, padR: 58, padT: 22, padB: 20, plotW: 328, plotH: 388, fs: 17, fsTag: 19 };
  }
  return { W: 800, H: 620, padL: 20, padR: 172, padT: 26, padB: 26, plotW: 608, plotH: 568, fs: 14, fsTag: 15 };
}

/** Right-margin price-axis tag. */
function AxisTag({ g, y, color, text }: { g: Geo; y: number; color: string; text: string }) {
  const tw = g.fsTag * text.length * 0.62 + 18;
  const w = Math.min(tw, g.padR - 16);
  const x = g.W - w - 8;
  return (
    <g>
      <rect x={g.W - w - 8} y={y - g.fsTag * 0.85} width={w} height={g.fsTag * 1.7} rx={g.fsTag * 0.35}
        fill={color} fillOpacity="0.14" stroke={color} strokeOpacity="0.65" strokeWidth="1.2" />
      <text x={g.W - w / 2 - 8} y={y + g.fsTag * 0.38} textAnchor="middle" fontSize={g.fsTag} fontWeight="800"
        fontFamily="ui-monospace, monospace" fill={color} letterSpacing="0.5">
        {text.toUpperCase()}
      </text>
      {/* connector to the axis */}
      <line x1={g.W - g.padR} y1={y} x2={g.W - w - 10} y2={y} stroke={color} strokeOpacity="0.4" strokeWidth="1" />
    </g>
  );
}

/**
 * "One trade setup" story chart. Plays once through five stages;
 * four tabs jump stages; Replay restarts. ~40 candles desktop,
 * 25 mobile. Reduced motion: finished annotated chart.
 */
export function TradeStory({ locale }: { locale: Locale }) {
  const reduce = useReducedMotion();
  const [compact, setCompact] = useState(false);
  const [stage, setStage] = useState(reduce ? 5 : 1);
  const [auto, setAuto] = useState(!reduce);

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

  useEffect(() => {
    if (!auto || reduce || stage >= 5) return;
    const id = setTimeout(() => setStage((s) => Math.min(5, s + 1)), 2300);
    return () => clearTimeout(id);
  }, [auto, reduce, stage]);

  const jump = (s: number) => { setStage(s); setAuto(false); };
  const replay = () => { setStage(1); setAuto(true); };

  const yOf = (level: number) => {
    const t = Math.min(1, Math.max(0, (level - L_MIN) / (L_MAX - L_MIN)));
    return g.padT + (1 - t) * g.plotH;
  };
  const cw = g.plotW / n;
  const xOf = (i: number) => g.padL + i * cw + cw / 2;
  const bodyW = Math.max(compact ? 5 : 7, cw * 0.55);

  const zoneY1 = yOf(ZONE_HI);
  const zoneY2 = yOf(ZONE_LO);
  const entryY = yOf(ENTRY_L);
  const slY = yOf(SL_L);
  const tpY = yOf(TP_L);
  const liqY = yOf(RANGE_LOW);
  const bosY = yOf(RANGE_HIGH);
  const sweepY = yOf(SWEEP_L);
  const sweepIdx = Math.round(n * 0.35);
  const sweepX = xOf(sweepIdx);

  const axisX = g.W - g.padR;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* chart panel */}
      <div className={cn('relative flex min-h-0 flex-col overflow-hidden rounded-xl border border-white/15 bg-gradient-to-b from-[#0a2f6e] via-navy to-[#001338] shadow-[0_30px_80px_rgba(0,18,60,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]', !compact && 'flex-1')}>
        <div
          className="pointer-events-none absolute -inset-px rounded-xl"
          style={{ boxShadow: '0 0 60px rgba(220,142,6,0.10), 0 0 120px rgba(1,120,215,0.12)' }}
          aria-hidden
        />

        <svg viewBox={`0 0 ${g.W} ${g.H}`} className={cn('block w-full', compact ? 'aspect-square' : 'min-h-0 flex-1')} role="img" aria-label={t(locale, 'pub.chart_example')} preserveAspectRatio="xMidYMid meet">
          {/* gridlines + axis */}
          {[0.2, 0.4, 0.6, 0.8].map((f) => {
            const y = g.padT + f * g.plotH;
            return <line key={f} x1={g.padL} y1={y} x2={axisX} y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />;
          })}
          <line x1={axisX} y1={g.padT} x2={axisX} y2={g.H - g.padB} stroke="rgba(255,255,255,0.16)" strokeWidth="1" />

          {/* ---- annotations ---- */}
          {/* Liquidity — shown from stage 1 */}
          {stage >= 1 && (
            <g>
              <line x1={g.padL} y1={liqY} x2={axisX} y2={liqY} stroke="rgba(220,142,6,0.55)" strokeWidth="1" strokeDasharray="4 5" />
              {compact ? (
                <text x={axisX - 8} y={liqY - 8} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="#DC8E06" letterSpacing="1">
                  {t(locale, 'pub.lbl_liquidity').toUpperCase()}
                </text>
              ) : (
                <AxisTag g={g} y={liqY} color="#DC8E06" text={t(locale, 'pub.lbl_liquidity')} />
              )}
            </g>
          )}

          {/* Sweep — stage 2; label sits beside the wick, off the candles */}
          {stage >= 2 && (
            <g>
              <circle cx={sweepX} cy={sweepY} r={compact ? 6 : 8} fill="none" stroke="#F87171" strokeWidth="2" opacity="0.9" />
              {compact ? (
                <text x={axisX - 8} y={sweepY - 8} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="#F87171" letterSpacing="1">
                  {t(locale, 'pub.lbl_sweep').toUpperCase()}
                </text>
              ) : (
                <text x={Math.min(sweepX + 14, axisX - 120)} y={sweepY + g.fs * 0.4} fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="#F87171" letterSpacing="1">
                  {t(locale, 'pub.lbl_sweep').toUpperCase()}
                </text>
              )}
            </g>
          )}

          {/* Break of structure — stage 3 */}
          {stage >= 3 && (
            <g>
              <line x1={g.padL} y1={bosY} x2={axisX} y2={bosY} stroke="rgba(52,211,153,0.5)" strokeWidth="1" strokeDasharray="4 5" />
              {compact ? (
                <text x={axisX - 8} y={bosY - 8} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="#34D399" letterSpacing="1">
                  {t(locale, 'pub.lbl_bos').toUpperCase()}
                </text>
              ) : (
                <AxisTag g={g} y={bosY} color="#34D399" text={t(locale, 'pub.lbl_bos')} />
              )}
            </g>
          )}

          {/* demand zone + trade levels — stage 4+ */}
          {stage >= 4 && (
            <g>
              <rect x={g.padL} y={zoneY1} width={axisX - g.padL} height={zoneY2 - zoneY1}
                fill="rgba(1,120,215,0.10)" stroke="rgba(1,120,215,0.45)" strokeWidth="1" />
              <line x1={g.padL} y1={entryY} x2={axisX} y2={entryY} stroke="#34D399" strokeWidth="1.5" strokeDasharray="6 4" />
              <line x1={g.padL} y1={slY} x2={axisX} y2={slY} stroke="#F87171" strokeWidth="1.5" strokeDasharray="6 4" />
              <line x1={g.padL} y1={tpY} x2={axisX} y2={tpY} stroke="#DC8E06" strokeWidth="1.5" strokeDasharray="6 4" />
              {compact ? (
                <text x={axisX - 8} y={entryY - 8} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="#60A5FA" letterSpacing="1">
                  {t(locale, 'pub.lbl_entry').toUpperCase()}
                </text>
              ) : (
                <>
                  <AxisTag g={g} y={entryY} color="#34D399" text={t(locale, 'pub.lbl_entry')} />
                  <AxisTag g={g} y={slY} color="#F87171" text={t(locale, 'pub.lbl_stop')} />
                  <AxisTag g={g} y={tpY} color="#DC8E06" text={t(locale, 'pub.lbl_target')} />
                </>
              )}
            </g>
          )}
          {compact && stage === 5 && (
            <text x={axisX - 8} y={tpY - 8} textAnchor="end" fontSize={g.fs} fontWeight="700" fontFamily="ui-monospace, monospace" fill="#DC8E06" letterSpacing="1">
              {t(locale, 'pub.lbl_target').toUpperCase()}
            </text>
          )}

          {/* candles */}
          <g>
            {candles.map((cd, i) => {
              if (i >= visible) return null;
              const x = xOf(i);
              const up = cd.c >= cd.o;
              const col = up ? '#34D399' : '#F87171';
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
        </svg>

        {/* chrome */}
        <div className="absolute left-3 top-3 rounded-sm border border-white/15 bg-navy/80 px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-white/60 backdrop-blur-sm">
          {t(locale, 'pub.chart_example')}
        </div>
        {stage === 5 && !reduce && (
          <motion.button
            type="button"
            onClick={replay}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute right-3 top-3 rounded-md border border-gold/50 bg-navy/85 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-gold backdrop-blur-sm transition-colors hover:bg-gold/15"
          >
            {t(locale, 'pub.replay')}
          </motion.button>
        )}
      </div>

      {/* step tabs */}
      <div className="mt-4 grid grid-cols-4 gap-1.5 sm:gap-2" role="tablist" aria-label={t(locale, 'pub.chart_example')}>
        {TABS.map((s) => {
          const active = stage === s || (s === 4 && stage === 5);
          return (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={stage === s}
              onClick={() => jump(s)}
              className={cn('rounded-md border px-2 py-2 text-left transition-colors sm:px-3',
                active ? 'border-gold/60 bg-gold/10' : 'border-white/12 bg-white/[0.03] hover:border-white/30')}
            >
              <span className={cn('block font-mono text-[10px] font-bold', active ? 'text-gold' : 'text-white/40')}>
                {String(s).padStart(2, '0')}
              </span>
              <span className={cn('mt-0.5 block truncate text-[11px] font-bold sm:text-xs', active ? 'text-white' : 'text-white/60')}>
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
          className="mt-3 min-h-[2.6em] text-[13px] leading-relaxed text-white/65"
        >
          {t(locale, stage === 5 ? 'pub.ts_4_d' : `pub.ts_${Math.min(stage, 4)}_d`)}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
