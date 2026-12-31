'use client';

import { useEffect, useId, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowCounterClockwise, Pause, Play } from '@phosphor-icons/react';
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
const TP_L = 0.8;         // target — exactly 1:2 RR from entry (0.48 + 2×0.16)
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

const STAGE_MS = 2400;
const HOLD_MS = 5600; // stage 4 needs room for the step-by-step labels + price travel

/* ------------------------------------------------------------------ */
/* geometry                                                           */
/* ------------------------------------------------------------------ */

interface Geo {
  W: number; H: number;
  padL: number; padR: number; padT: number; padB: number;
  plotW: number; plotH: number;
  fs: number; fsTag: number; fsAxis: number;
}

function geo(compact: boolean): Geo {
  if (compact) {
    return { W: 430, H: 430, padL: 14, padR: 152, padT: 16, padB: 26, plotW: 264, plotH: 388, fs: 17, fsTag: 15, fsAxis: 16 };
  }
  return { W: 1200, H: 500, padL: 20, padR: 280, padT: 20, padB: 30, plotW: 900, plotH: 450, fs: 20, fsTag: 20, fsAxis: 19 };
}

/* price labels — y positions chosen to sit between the annotation tags */
const PRICE_YS = { desk: [60, 170, 290, 420], mob: [55, 135, 260, 365] } as const;

type Tone = 'gold' | 'red' | 'teal' | 'blue';
const TONE: Record<Tone, { stroke: string; text: string }> = {
  gold: { stroke: '#FBBF24', text: '#FDE68A' },
  red: { stroke: '#FF5C6C', text: '#FDA4AF' },
  teal: { stroke: '#22D3A6', text: '#6EE7B7' },
  blue: { stroke: '#60A5FA', text: '#BFDBFE' },
};
const PILL_BG = 'rgba(8,17,33,0.92)';

function pillSize(text: string, fs: number) {
  return { w: fs * text.length * 0.56 + fs * 0.9, h: fs * 1.55 };
}

/** Right-margin price-axis tag. */
function AxisTag({ g, y, tone, text, lines }: { g: Geo; y: number; tone: Tone; text?: string; lines?: string[] }) {
  const s = TONE[tone];
  const arr = lines ?? [text ?? ''];
  const longest = Math.max(...arr.map((l) => l.length));
  const { w, h } = pillSize(longest > 0 ? 'X'.repeat(longest) : '', g.fsTag);
  const hh = arr.length > 1 ? g.fsTag * 1.9 * arr.length : h;
  return (
    <g>
      <rect x={g.W - w - 10} y={y - hh / 2} width={w} height={hh} rx={g.fsTag * 0.45}
        fill={PILL_BG} stroke={s.stroke} strokeWidth="1.2" />
      {arr.map((ln, i) => (
        <text key={i} x={g.W - w / 2 - 10} y={y - hh / 2 + g.fsTag * 1.15 + i * g.fsTag * 1.9}
          textAnchor="middle" fontSize={g.fsTag} fontWeight="700"
          fontFamily="ui-monospace, monospace" fill={s.text} letterSpacing="0.5">
          {ln.toUpperCase()}
        </text>
      ))}
      <line x1={g.W - g.padR} y1={y} x2={g.W - w - 12} y2={y} stroke={s.stroke} strokeWidth="1" opacity="0.7" />
    </g>
  );
}

/** Inline tinted label pill. */
function Tag({ x, y, anchor, tone, text, fs }: { x: number; y: number; anchor?: 'start' | 'middle' | 'end'; tone: Tone; text: string; fs: number }) {
  const s = TONE[tone];
  const { w, h } = pillSize(text, fs);
  const rx = x - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
  return (
    <g>
      <rect x={rx} y={y - h / 2} width={w} height={h} rx={h / 2}
        fill={PILL_BG} stroke={s.stroke} strokeWidth="1.2" />
      <text x={rx + w / 2} y={y + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight="700"
        fontFamily="ui-monospace, monospace" fill={s.text} letterSpacing="0.5">
        {text.toUpperCase()}
      </text>
    </g>
  );
}

const UP = '#22D3A6';
const DOWN = '#FF5C6C';

/** Typewriter sentence inside the panel. */
function TypeLine({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) { setN(text.length); return; }
    setN(0);
    const id = setInterval(() => {
      setN((v) => {
        if (v >= text.length) { clearInterval(id); return v; }
        return v + 1;
      });
    }, 14);
    return () => clearInterval(id);
  }, [text, reduce]);
  return (
    <span>
      {text.slice(0, n)}
      {!reduce && n < text.length && <span className="ml-0.5 inline-block h-3 w-[2px] animate-pulse bg-amber-300 align-middle" />}
    </span>
  );
}

/**
 * "One trade setup" story chart — dark trading terminal. Four stages
 * loop with a 4s hold on the finished chart. Pause on hover / off
 * screen; stage tabs hold until Play; reduced motion = final chart.
 */
export function TradeStory({ locale }: { locale: Locale }) {
  const reduce = useReducedMotion();
  const uid = useId();
  const [compact, setCompact] = useState(false);
  const [stage, setStage] = useState(reduce ? 4 : 1);
  const [playing, setPlaying] = useState(!reduce);
  const [hovered, setHovered] = useState(false);
  const [cross, setCross] = useState<{ x: number; y: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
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
  const rEnd = Math.round(n * 0.35);
  const bEnd = Math.round(n * 0.62);
  const counts = useMemo(() => [rEnd, rEnd + 1, bEnd, n], [rEnd, bEnd, n]);

  // candles print progressively; stage 1 always restarts from zero
  const [shown, setShown] = useState(reduce ? n : 0);
  const shownRef = useRef(shown);
  useEffect(() => {
    const target = counts[stage - 1];
    if (reduce) { shownRef.current = target; setShown(target); return; }
    const from = stage === 1 ? 0 : shownRef.current;
    const dur = stage === 1 ? 1500 : stage === 4 ? 1700 : 900;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (target - from) * e;
      shownRef.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stage, reduce, counts]);
  const visible = Math.min(n, Math.floor(shown));

  // auto loop: stages 1-3 advance, stage 4 holds 4s, then restart
  const active = playing && inView && !hovered && !reduce;
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => setStage((s) => (s >= 4 ? 1 : s + 1)), stage === 4 ? HOLD_MS : STAGE_MS);
    return () => clearTimeout(id);
  }, [active, stage]);

  const jump = (s: number) => setStage(s); // non-stop: the loop keeps auto-replaying
  const replay = () => { setStage(1); setPlaying(true); };

  const yOf = (level: number) => {
    const t = Math.min(1, Math.max(0, (level - L_MIN) / (L_MAX - L_MIN)));
    return g.padT + (1 - t) * g.plotH;
  };
  const levelOfY = (y: number) => {
    const t = Math.min(1, Math.max(0, 1 - (y - g.padT) / g.plotH));
    return L_MIN + t * (L_MAX - L_MIN);
  };
  const priceOf = (level: number) => (1.048 + (level - L_MIN) * 0.145).toFixed(4);
  const cw = g.plotW / n;
  const xOf = (i: number) => g.padL + i * cw + cw / 2;
  const bodyW = Math.max(compact ? 6 : 12, cw * 0.55);

  const zoneY1 = yOf(ZONE_HI);
  const zoneY2 = yOf(ZONE_LO);
  const zoneX = Math.max(g.padL, xOf(rEnd) - cw);
  const entryY = yOf(ENTRY_L);
  const slY = yOf(SL_L);
  const tpY = yOf(TP_L);
  const liqY = yOf(RANGE_LOW);
  const bosY = yOf(RANGE_HIGH);
  const sweepIdx = rEnd;
  const sweepX = xOf(sweepIdx);
  const sweepY = yOf(SWEEP_L);
  const axisX = g.W - g.padR;
  const lowIdx = [rEnd - 3, rEnd - 1];

  // camera: gentle vertical zoom toward each stage's action (x untouched,
  // so right-margin labels can never be pushed out of the viewBox)
  const zoom = (() => {
    if (reduce) return { y: 0, sy: 1 };
    const foci: [number, number][] = compact
      ? [[278, 1.1], [sweepY - 15, 1.12], [yOf(0.72), 1.1], [(entryY + tpY) / 2, 1.08]]
      : [[324, 1.12], [sweepY - 20, 1.15], [yOf(0.72), 1.12], [(entryY + tpY) / 2, 1.1]];
    const [fy, sy] = foci[stage - 1];
    return { y: fy * (1 - sy), sy };
  })();

  // price-travel tracer path (closes from last BoS candle to target)
  const tracerPath = candles
    .slice(Math.max(0, bEnd - 1))
    .map((c, k) => `${k === 0 ? 'M' : 'L'}${xOf(bEnd - 1 + k)},${yOf(c.c)}`)
    .join(' ');

  const glowIdx = Math.min(
    [rEnd - 1, sweepIdx, bEnd - 1, n - 1][stage - 1],
    Math.max(0, visible - 1),
  );

  const onMove = (e: ReactMouseEvent<SVGSVGElement>) => {
    const el = svgRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = Math.min(r.width / g.W, r.height / g.H);
    const ox = (r.width - g.W * s) / 2;
    const oy = (r.height - g.H * s) / 2;
    const vx = (e.clientX - r.left - ox) / s;
    const vy = (e.clientY - r.top - oy) / s;
    if (vx < g.padL || vx > axisX || vy < g.padT || vy > g.H - g.padB) { setCross(null); return; }
    setCross({ x: vx, y: vy });
  };

  const priceYs = compact ? PRICE_YS.mob : PRICE_YS.desk;
  const stageName = t(locale, `pub.ts_${stage}_t`);

  return (
    <div ref={rootRef} className="flex h-full min-h-0 flex-col">
      {/* ===== dark terminal panel ===== */}
      <div
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-sky-300/15 bg-[#07111F] shadow-[0_0_0_1px_rgba(56,189,248,0.06),0_24px_60px_-18px_rgba(2,132,199,0.4),0_0_90px_-30px_rgba(220,142,6,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]"
        style={{ backgroundImage: 'linear-gradient(165deg,#07111F 0%,#0B1B33 55%,#081226 100%)' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setCross(null); }}
      >
        {/* top bar */}
        <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-3 sm:px-4">
          <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            EUR/USD · M15 · {t(locale, 'pub.chart_example')}
          </span>
          <span className="flex items-center gap-2">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500 sm:inline">{stageName}</span>
            <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-slate-300">
              {String(stage).padStart(2, '0')} / 04
            </span>
            {!reduce && (
              <>
                <button
                  type="button"
                  onClick={() => setPlaying((v) => !v)}
                  aria-label={playing ? t(locale, 'pub.pause') : t(locale, 'pub.play')}
                  aria-pressed={playing}
                  className="flex h-6 w-6 items-center justify-center rounded border border-white/15 text-slate-300 transition-colors hover:border-amber-300/50 hover:text-amber-200"
                >
                  {playing ? <Pause className="h-3 w-3" weight="bold" /> : <Play className="h-3 w-3" weight="bold" />}
                </button>
                <button
                  type="button"
                  onClick={replay}
                  aria-label={t(locale, 'pub.replay')}
                  className="flex h-6 w-6 items-center justify-center rounded border border-white/15 text-slate-300 transition-colors hover:border-amber-300/50 hover:text-amber-200"
                >
                  <ArrowCounterClockwise className="h-3 w-3" weight="bold" />
                </button>
              </>
            )}
          </span>
        </div>

        {/* chart */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${g.W} ${g.H}`}
          className={cn('block w-full', compact ? 'shrink-0' : 'min-h-0 flex-1')}
          style={compact ? { aspectRatio: `${g.W} / ${g.H}` } : undefined}
          role="img"
          aria-label={t(locale, 'pub.chart_example')}
          preserveAspectRatio="xMidYMid meet"
          onMouseMove={onMove}
          onMouseLeave={() => setCross(null)}
        >
          <defs>
            <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-tr`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* faint grid + price axis */}
          {priceYs.map((y) => (
            <g key={y}>
              <line x1={g.padL} y1={y} x2={axisX} y2={y} stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
              <text x={g.W - 8} y={y + g.fsAxis * 0.36} textAnchor="end" fontSize={g.fsAxis}
                fontFamily="ui-monospace, monospace" fill="#475569" letterSpacing="0.5">
                {priceOf(levelOfY(y))}
              </text>
            </g>
          ))}
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={g.padL + f * g.plotW} y1={g.padT} x2={g.padL + f * g.plotW} y2={g.H - g.padB}
              stroke="rgba(148,163,184,0.05)" strokeWidth="1" />
          ))}
          <line x1={axisX} y1={g.padT} x2={axisX} y2={g.H - g.padB} stroke="rgba(148,163,184,0.3)" strokeWidth="1" />

          {/* camera — gently zooms toward the action */}
          <motion.g
            animate={{ y: zoom.y, scaleY: zoom.sy }}
            transition={{ duration: 0.9, ease: EASE }}
            style={{ transformBox: 'view-box', transformOrigin: '0px 0px' }}
          >
            {/* risk / reward shading — stage 4 */}
            {stage >= 4 && (
              <g>
                <motion.rect x={g.padL} y={entryY} width={g.plotW} height={slY - entryY}
                  fill="#FF5C6C" initial={{ opacity: 0 }} animate={{ opacity: 0.07 }} transition={{ duration: 0.8 }} />
                <motion.rect x={g.padL} y={tpY} width={g.plotW} height={entryY - tpY}
                  fill="#FBBF24" initial={{ opacity: 0 }} animate={{ opacity: 0.05 }} transition={{ duration: 0.8, delay: 0.15 }} />
                {/* demand zone — behind the candles, at the move's origin */}
                <motion.rect x={zoneX} y={zoneY1} width={axisX - zoneX} height={zoneY2 - zoneY1}
                  fill="rgba(96,165,250,0.12)" stroke="rgba(96,165,250,0.4)" strokeWidth="1"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }} />
              </g>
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
                const yL = i === sweepIdx && stage >= 2 && !reduce ? yOf(0.47) : yOf(cd.l);
                const top = Math.min(yO, yC);
                const bh = Math.max(3, Math.abs(yC - yO));
                const isSweep = i === sweepIdx;
                const isGlow = i === glowIdx && visible > 0;
                return (
                  <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ duration: 0.25, delay: Math.min(0.5, (i % 12) * 0.02) }}>
                    {isGlow && (
                      <circle cx={x} cy={(yH + yL) / 2} r={bodyW * 2.1} fill={`url(#${uid}-glow)`} opacity={active ? 0.55 : 0.3} />
                    )}
                    {isSweep && stage >= 2 && !reduce ? (
                      <>
                        <line x1={x} y1={yH} x2={x} y2={yL} stroke={col} strokeWidth={compact ? 1.6 : 2.2} opacity="0.95" />
                        <motion.line x1={x} y1={yL} x2={x} y2={yOf(cd.l)} stroke={col} strokeWidth={compact ? 1.6 : 2.2}
                          pathLength={1} strokeDasharray="1" initial={{ strokeDashoffset: 1 }}
                          animate={{ strokeDashoffset: 0 }} transition={{ duration: 0.45, delay: 0.35, ease: 'easeIn' }} />
                      </>
                    ) : (
                      <line x1={x} y1={yH} x2={x} y2={yL} stroke={col} strokeWidth={compact ? 1.6 : 2.2} opacity="0.95" />
                    )}
                    <rect x={x - bodyW / 2} y={top} width={bodyW} height={bh} fill={col} opacity="0.95" rx="1" />
                  </motion.g>
                );
              })}
            </g>

            {/* ---- stage annotations ---- */}
            {/* 1 — liquidity: equal lows pulse + resting-order dots */}
            {stage >= 1 && (
              <g>
                <line x1={g.padL} y1={liqY} x2={axisX} y2={liqY} stroke="#FBBF24" strokeWidth="1" strokeDasharray="5 6" opacity="0.55" />
                {stage === 1 && !reduce && lowIdx.map((li) => (
                  <g key={li}>
                    <motion.circle cx={xOf(li)} cy={liqY} r={compact ? 4 : 5} fill="none" stroke="#FBBF24" strokeWidth="1.5"
                      animate={{ r: [4, 9, 4], opacity: [0.9, 0.15, 0.9] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
                    <motion.g
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + li * 0.08, type: 'spring', stiffness: 300, damping: 15 }}
                      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    >
                      <circle cx={xOf(li)} cy={liqY + (compact ? 20 : 26)} r={compact ? 7 : 9} fill="#FBBF24" opacity="0.18" />
                      <motion.circle cx={xOf(li)} cy={liqY + (compact ? 20 : 26)} r={compact ? 3 : 3.6} fill="#FBBF24"
                        animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
                    </motion.g>
                  </g>
                ))}
                {/* stage 2 — the dots burst and vanish */}
                {stage === 2 && !reduce && lowIdx.map((li) => (
                  <motion.circle key={li} cx={xOf(li)} cy={liqY + (compact ? 20 : 26)} fill="none" stroke="#FBBF24" strokeWidth="2"
                    initial={{ r: 4, opacity: 0.9 }} animate={{ r: 34, opacity: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} />
                ))}
                {compact ? (
                  <Tag x={axisX - 8} y={liqY - 12} anchor="end" tone="gold" text={t(locale, 'pub.lbl_liquidity')} fs={g.fs} />
                ) : (
                  <AxisTag g={g} y={liqY} tone="gold" text={t(locale, 'pub.lbl_liquidity')} />
                )}
              </g>
            )}

            {/* 2 — sweep: wick shot + label in the empty space right of it */}
            {stage === 2 && (
              <g>
                <circle cx={sweepX} cy={sweepY} r={compact ? 6 : 8} fill="none" stroke={DOWN} strokeWidth="2" opacity="0.9" />
                <Tag x={sweepX + 16} y={sweepY - (compact ? 26 : 34)} anchor="start" tone="red" text={t(locale, 'pub.lbl_sweep')} fs={compact ? g.fs : g.fs} />
              </g>
            )}

            {/* 3 — break of structure: level flashes */}
            {stage >= 3 && (
              <g>
                <motion.line x1={g.padL} y1={bosY} x2={axisX} y2={bosY} stroke="#34D399" strokeWidth="1" strokeDasharray="5 6"
                  animate={stage === 3 && !reduce ? { opacity: [0.9, 0.15, 0.9, 0.15, 0.9] } : { opacity: 0.65 }}
                  transition={stage === 3 && !reduce ? { duration: 1.6, repeat: 1, ease: 'easeInOut' } : { duration: 0.3 }} />
                {compact ? (
                  <AxisTag g={g} y={bosY} tone="teal" lines={[t(locale, 'pub.lbl_bos_a'), t(locale, 'pub.lbl_bos_b')]} />
                ) : (
                  <AxisTag g={g} y={bosY} tone="teal" text={t(locale, 'pub.lbl_bos')} />
                )}
              </g>
            )}

            {/* 4 — entry zone: zone → entry → stop → target, step by step */}
            {stage >= 4 && (
              <g>
                {([
                  { y: entryY, line: '#60A5FA', tone: 'blue' as Tone, key: 'entry', d: 'pub.lbl_entry', delay: 0.9 },
                  { y: slY, line: DOWN, tone: 'red' as Tone, key: 'stop', d: 'pub.lbl_stop', delay: 1.55 },
                  { y: tpY, line: '#FBBF24', tone: 'gold' as Tone, key: 'target', d: 'pub.lbl_target', delay: 2.2 },
                ]).map((lv) => (
                  <motion.g key={lv.key}
                    initial={{ opacity: 0, x: 26 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: lv.delay, ease: EASE }}>
                    <line x1={g.padL} y1={lv.y} x2={axisX} y2={lv.y} stroke={lv.line} strokeWidth="1.5" strokeDasharray="7 5" />
                    <AxisTag g={g} y={lv.y} tone={lv.tone} text={t(locale, lv.d)} />
                  </motion.g>
                ))}
              </g>
            )}

            {/* price tracer — travels to target */}
            {stage >= 4 && !reduce && (
              <motion.g
                key={`tr-${stage}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                transition={{ duration: 3.1, delay: 2.3, times: [0, 0.05, 0.9, 1] }}
              >
                <motion.circle r="10" fill={`url(#${uid}-tr)`}>
                  <animateMotion dur="2.1s" begin="2.3s" fill="freeze" path={tracerPath} />
                </motion.circle>
                <motion.circle r="3.4" fill="#FDE68A">
                  <animateMotion dur="2.1s" begin="2.3s" fill="freeze" path={tracerPath} />
                </motion.circle>
              </motion.g>
            )}

            {/* crosshair */}
            {cross && (
              <g pointerEvents="none">
                <line x1={cross.x} y1={g.padT} x2={cross.x} y2={g.H - g.padB} stroke="rgba(203,213,225,0.4)" strokeWidth="1" strokeDasharray="4 4" />
                <line x1={g.padL} y1={cross.y} x2={axisX} y2={cross.y} stroke="rgba(203,213,225,0.4)" strokeWidth="1" strokeDasharray="4 4" />
                <g transform={`translate(${Math.min(cross.x + 10, axisX - 70)},${Math.max(g.padT + 4, Math.min(cross.y - 30, g.H - g.padB - 24))})`}>
                  <rect width="64" height="20" rx="4" fill={PILL_BG} stroke="rgba(148,163,184,0.4)" />
                  <text x="32" y="14" textAnchor="middle" fontSize={g.fsAxis} fontFamily="ui-monospace, monospace" fill="#E2E8F0">
                    {priceOf(levelOfY(cross.y))}
                  </text>
                </g>
              </g>
            )}
          </motion.g>
        </svg>

        {/* sentence — types inside the panel */}
        <div className="flex h-10 shrink-0 items-center border-t border-white/10 px-3 sm:px-4">
          <p className="line-clamp-2 font-mono text-[11px] leading-snug text-slate-300 sm:text-xs">
            <TypeLine text={t(locale, `pub.ts_${stage}_d`)} />
          </p>
        </div>

        {/* connected timeline — progress fills during each stage */}
        <div className="relative h-[52px] shrink-0">
          <div className="absolute inset-x-3 top-[13px] h-px bg-white/12 sm:inset-x-4">
            <motion.div
              key={stage}
              className="absolute inset-y-0 left-0 h-px bg-gradient-to-r from-[#B7750A] to-[#FBBF24]"
              initial={{ width: `${((stage - 1) / 4) * 100}%` }}
              animate={{ width: `${(stage / 4) * 100}%` }}
              transition={{ duration: playing && !reduce ? 2.4 : 0.3, ease: 'linear' }}
            />
          </div>
          <div className="absolute inset-x-3 top-0 bottom-0 sm:inset-x-4">
            {[1, 2, 3, 4].map((s) => {
              const pos = ((s - 0.5) / 4) * 100;
              const done = stage > s;
              const act = stage === s;
              return (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={act}
                  onClick={() => jump(s)}
                  className="group absolute top-0 flex -translate-x-1/2 flex-col items-center"
                  style={{ left: `${pos}%` }}
                >
                  <span className={cn(
                    'mt-[9px] block h-2 w-2 rounded-full border transition-all',
                    act ? 'scale-125 border-amber-300 bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                      : done ? 'border-teal-300 bg-teal-300/70'
                      : 'border-slate-500 bg-[#0B1B33] group-hover:border-slate-300',
                  )} />
                  <span className={cn(
                    'mt-1 block text-center font-mono text-[9px] font-semibold uppercase tracking-wide sm:w-auto sm:whitespace-nowrap sm:text-[10px]',
                    act ? 'text-amber-200' : done ? 'text-slate-400' : 'text-slate-500 group-hover:text-slate-300',
                  )}>
                    {compact && s === 3 ? (
                      <>
                        <span className="block w-16">{t(locale, 'pub.lbl_bos_a')}</span>
                        <span className="block w-16">{t(locale, 'pub.lbl_bos_b')}</span>
                      </>
                    ) : (
                      <span className={cn('block', compact ? 'w-16 truncate' : 'whitespace-nowrap')}>{t(locale, `pub.ts_${s}_t`)}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
