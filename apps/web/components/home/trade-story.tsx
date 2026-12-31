'use client';

import { useEffect, useId, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowCounterClockwise, Pause, Play } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

/* ------------------------------------------------------------------ */
/* EUR/USD M15 bullish setup — real prices, ~46 candles                */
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

// ---- trade levels (real prices) ------------------------------------
const ENTRY_P = 1.0840;
const SL_P = 1.0820;    // below the sweep wick (1.0824)
const TP_P = 1.0880;    // 1:2 RR — 20 pips risk, 40 pips reward
const ZONE_HI = 1.0840;
const ZONE_LO = 1.0824;
const BOS_P = 1.0870;   // prior high that gets broken
const HL_P = 1.0832;    // last higher low — liquidity pool
const STOP_LINE = 1.083; // resting sell stops sit just below the HL

const P_MIN = 1.079;
const P_MAX = 1.089;
const PRICE_GRID = [1.08, 1.082, 1.084, 1.086, 1.088];

// candle closes — the swing path: 1.0800 → 1.0830 → 1.0815 → 1.0850 →
// 1.0832 → 1.0870 → pullback → sweep 1.0824/close 1.0838 → rally >1.0870
// (high 1.0878) → pullback 1.0838 → rally 1.0880
const CLOSES = [
  1.0802, 1.0807, 1.0812, 1.0817, 1.0821, 1.0825, 1.0829, 1.083, // HH1 @7
  1.0827, 1.0822, 1.0818, 1.0815, 1.0818,                          // HL1 @11
  1.0823, 1.0829, 1.0835, 1.0841, 1.0846, 1.0849, 1.085, 1.0847,   // HH2 @19
  1.0843, 1.0839, 1.0835, 1.0833, 1.0832, 1.0836,                  // HL2 @25
  1.084, 1.0848, 1.0856, 1.0863, 1.0868, 1.0868,                    // HH3 @32
  1.0866, 1.0859, 1.0853,                                          // pullback
  1.0838,                                                          // sweep @36
  1.0844, 1.0854, 1.0866, 1.0876,                                   // BOS rally @40
  1.0865, 1.0851, 1.084,                                           // pullback to entry
  1.0866, 1.088,                                                   // target @45
];

// swing points for HH/HL labels + trend line (stage 1)
const SWINGS = [
  { i: 7, p: 1.083, k: 'H' as const },
  { i: 11, p: 1.0815, k: 'L' as const },
  { i: 19, p: 1.085, k: 'H' as const },
  { i: 25, p: 1.0832, k: 'L' as const },
  { i: 32, p: 1.087, k: 'H' as const },
];

const SPECIAL: Record<number, Partial<Candle>> = {
  7: { h: 1.0832 },
  11: { l: 1.0815 },
  19: { h: 1.0852 },
  25: { l: 1.0832 },
  32: { h: 1.0872 },
  36: { o: 1.0852, c: 1.0838, h: 1.0856, l: 1.0824 }, // the sweep
  40: { h: 1.0878, c: 1.0876 },                        // breaks 1.0870
  43: { l: 1.0838 },
  45: { c: 1.088, h: 1.0883 },
};

function buildCandles(): Candle[] {
  const rand = mulberry32(20260215);
  const j = (a: number) => (rand() - 0.5) * a;
  const out: Candle[] = [];
  let prev = 1.08;
  for (let i = 0; i < CLOSES.length; i++) {
    let c = CLOSES[i];
    let o = i === 0 ? 1.08 : prev + j(0.0009);
    let h = Math.max(o, c) + 0.0003 + rand() * 0.0009;
    let l = Math.min(o, c) - 0.0003 - rand() * 0.0009;
    const sp = SPECIAL[i];
    if (sp) {
      if (sp.o != null) o = sp.o;
      if (sp.c != null) c = sp.c;
      if (sp.h != null) h = Math.max(h, sp.h);
      if (sp.l != null) l = Math.min(l, sp.l);
    }
    h = Math.min(1.0888, Math.max(h, o, c));
    l = Math.max(1.0793, Math.min(l, o, c));
    out.push({ o, h, l, c });
    prev = c;
  }
  return out;
}

const N_CANDLES = CLOSES.length; // 46
// stage → candles visible
const COUNTS = [33, 36, 37, 41, 46];
// per-stage auto-advance ms — full loop ≈ 27s
const DUR = [4500, 3000, 4000, 3800, 11500];
const SHOWN_DUR = [3200, 1200, 900, 1400, 1700];

/* ------------------------------------------------------------------ */
/* geometry                                                           */
/* ------------------------------------------------------------------ */

interface Geo {
  W: number; H: number;
  padL: number; padR: number; padT: number; padB: number;
  plotW: number; plotH: number;
  fs: number; fsTag: number; fsAxis: number; fsSwing: number;
}

function geo(compact: boolean): Geo {
  if (compact) {
    return { W: 430, H: 430, padL: 62, padR: 158, padT: 16, padB: 26, plotW: 210, plotH: 388, fs: 16, fsTag: 14, fsAxis: 14, fsSwing: 15 };
  }
  return { W: 1200, H: 500, padL: 78, padR: 280, padT: 20, padB: 30, plotW: 842, plotH: 450, fs: 20, fsTag: 20, fsAxis: 18, fsSwing: 20 };
}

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

/** Right-margin price-axis tag with connector. */
function AxisTag({ g, y, tone, text }: { g: Geo; y: number; tone: Tone; text: string }) {
  const s = TONE[tone];
  const { w, h } = pillSize(text, g.fsTag);
  return (
    <g>
      <rect x={g.W - w - 10} y={y - h / 2} width={w} height={h} rx={h / 2}
        fill={PILL_BG} stroke={s.stroke} strokeWidth="1.2" />
      <text x={g.W - w / 2 - 10} y={y + g.fsTag * 0.36} textAnchor="middle" fontSize={g.fsTag} fontWeight="700"
        fontFamily="ui-monospace, monospace" fill={s.text} letterSpacing="0.5">
        {text.toUpperCase()}
      </text>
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
 * EUR/USD M15 bullish setup — dark trading terminal. Five stages loop
 * (~27s): uptrend → liquidity → sweep → BOS → trade plan → target.
 * Pause on hover / off screen; stage tabs jump (loop continues);
 * replay restarts; reduced motion = finished annotated chart.
 */
export function TradeStory({ locale }: { locale: Locale }) {
  const reduce = useReducedMotion();
  const uid = useId();
  const [compact, setCompact] = useState(false);
  const [stage, setStage] = useState(reduce ? 5 : 1);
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

  const g = geo(compact);
  const candles = buildCandles();
  const axisX = g.W - g.padR;

  const yOf = (p: number) => {
    const t = Math.min(1, Math.max(0, (p - P_MIN) / (P_MAX - P_MIN)));
    return g.padT + (1 - t) * g.plotH;
  };
  const priceAtY = (y: number) => P_MIN + (1 - (y - g.padT) / g.plotH) * (P_MAX - P_MIN);
  const cw = g.plotW / N_CANDLES;
  const xOf = (i: number) => g.padL + i * cw + cw / 2;
  const bodyW = Math.max(compact ? 3.5 : 9, cw * 0.55);

  // candles print progressively; stage 1 always restarts from zero
  const [shown, setShown] = useState(reduce ? N_CANDLES : 0);
  const shownRef = useRef(shown);
  useEffect(() => {
    const target = COUNTS[stage - 1];
    if (reduce) { shownRef.current = target; setShown(target); return; }
    const from = stage === 1 ? 0 : shownRef.current;
    const dur = SHOWN_DUR[stage - 1];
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
  }, [stage, reduce]);
  const visible = Math.min(N_CANDLES, Math.floor(shown));

  // auto loop through all five stages
  const active = playing && inView && !hovered && !reduce;
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => setStage((s) => (s >= 5 ? 1 : s + 1)), DUR[stage - 1]);
    return () => clearTimeout(id);
  }, [active, stage]);

  const jump = (s: number) => setStage(s); // non-stop: the loop keeps auto-replaying
  const replay = () => { setStage(1); setPlaying(true); };

  // ---- key coordinates ----
  const entryY = yOf(ENTRY_P);
  const slY = yOf(SL_P);
  const tpY = yOf(TP_P);
  const zoneY1 = yOf(ZONE_HI);
  const zoneY2 = yOf(ZONE_LO);
  const zoneX = xOf(38);
  const bosY = yOf(BOS_P);
  const liqLineY = yOf(STOP_LINE);
  const hlY = yOf(HL_P);
  const sweepY = yOf(1.0824);
  const sweepX = xOf(36);
  const reachedY = tpY + 96;
  const rrY = entryY + 44;

  // resting sell-stop dots below the HL (stage 2) / burst (stage 3)
  const stopXs = [27, 29, 31, 33, 35].map(xOf);

  // camera: gentle vertical zoom toward each stage's action
  const zoom = (() => {
    if (reduce) return { y: 0, sy: 1 };
    const foci: [number, number][] = [
      [yOf(1.0842), 1.08],
      [yOf(1.0852), 1.1],
      [yOf(1.0832), 1.14],
      [yOf(1.0862), 1.12],
      [yOf(1.0848), 1.1],
    ];
    const [fy, sy] = foci[stage - 1];
    return { y: fy * (1 - sy), sy };
  })();

  // stage-5 price travel: entry pause then up to target (duplicated
  // entry point = the pause; linear pacing gives it a ~0.5s dwell)
  const travelIdx = [41, 42, 43, 43, 44, 45];
  const travelPath = travelIdx.map((i, k) => `${k === 0 ? 'M' : 'L'}${xOf(i)},${yOf(candles[i].c)}`).join(' ');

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
              {String(stage).padStart(2, '0')} / 05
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

          {/* faint grid + REAL price axis (left) */}
          {PRICE_GRID.map((p) => {
            const y = yOf(p);
            return (
              <g key={p}>
                <line x1={g.padL} y1={y} x2={axisX} y2={y} stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
                <text x={g.padL - 8} y={y + g.fsAxis * 0.36} textAnchor="end" fontSize={g.fsAxis}
                  fontFamily="ui-monospace, monospace" fill="#8FA3BF" letterSpacing="0.5">
                  {p.toFixed(4)}
                </text>
              </g>
            );
          })}
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={g.padL + f * g.plotW} y1={g.padT} x2={g.padL + f * g.plotW} y2={g.H - g.padB}
              stroke="rgba(148,163,184,0.05)" strokeWidth="1" />
          ))}
          <line x1={g.padL} y1={g.padT} x2={g.padL} y2={g.H - g.padB} stroke="rgba(148,163,184,0.3)" strokeWidth="1" />
          <line x1={axisX} y1={g.padT} x2={axisX} y2={g.H - g.padB} stroke="rgba(148,163,184,0.3)" strokeWidth="1" />

          {/* camera — gentle vertical zoom toward each stage's action */}
          <motion.g
            animate={{ y: zoom.y, scaleY: zoom.sy }}
            transition={{ duration: 1.1, ease: EASE }}
            style={{ transformBox: 'view-box', transformOrigin: '0px 0px' }}
          >
            {/* ===== stage 5: demand zone + risk/reward boxes ===== */}
            {stage >= 5 && (
              <g>
                <motion.rect x={zoneX} y={zoneY1} width={axisX - zoneX} height={zoneY2 - zoneY1}
                  fill="rgba(96,165,250,0.12)" stroke="rgba(96,165,250,0.4)" strokeWidth="1"
                  initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }} />
                <motion.rect x={g.padL} y={entryY} width={g.plotW} height={0}
                  fill="#FF5C6C" initial={reduce ? false : { opacity: 0 }}
                  animate={reduce ? { opacity: 0.09, height: slY - entryY } : { opacity: 0.09, height: slY - entryY }}
                  transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 2.4, ease: EASE }} />
                <motion.rect x={g.padL} y={tpY} width={g.plotW} height={0}
                  fill="#34D399" initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 0.07, height: entryY - tpY }}
                  transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 3.6, ease: EASE }} />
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
                const isSweep = i === 36 && stage >= 3 && !reduce;
                const yL = isSweep ? yOf(1.085) : yOf(cd.l); // wick draws down to 1.0824
                const yLFull = yOf(cd.l);
                const top = Math.min(yO, yC);
                const bh = Math.max(3, Math.abs(yC - yO));
                const isGlow =
                  (stage === 3 && i === 36) ||
                  (stage === 4 && i === 40) ||
                  (stage === 5 && i === 45);
                return (
                  <motion.g key={i} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ duration: reduce ? 0 : 0.25, delay: reduce ? 0 : Math.min(0.5, (i % 12) * 0.02) }}>
                    {isGlow && (
                      <circle cx={x} cy={(yH + yLFull) / 2} r={bodyW * 2} fill={`url(#${uid}-glow)`} opacity={active ? 0.55 : 0.3} />
                    )}
                    <line x1={x} y1={yH} x2={x} y2={yL} stroke={col} strokeWidth={compact ? 1.6 : 2.2} opacity="0.95" />
                    {isSweep && (
                      <motion.line x1={x} y1={yL} x2={x} y2={yLFull} stroke={col} strokeWidth={compact ? 1.6 : 2.2}
                        pathLength={1} strokeDasharray="1" initial={{ strokeDashoffset: 1 }}
                        animate={{ strokeDashoffset: 0 }} transition={{ duration: 1.4, delay: 0.3, ease: 'easeInOut' }} />
                    )}
                    <rect x={x - bodyW / 2} y={top} width={bodyW} height={bh} fill={col} opacity="0.95" rx="1" />
                  </motion.g>
                );
              })}
            </g>

            {/* ===== stage 1-2: swing labels + trend line ===== */}
            {stage <= 2 && (
              <g>
                {SWINGS.map((sw, k) => {
                  const shownK = visible > sw.i;
                  const next = SWINGS[k + 1];
                  const segShown = next ? visible > next.i : shownK;
                  if (!shownK && !segShown) return null;
                  return (
                    <g key={sw.i}>
                      {next && segShown && (
                        <motion.line x1={xOf(sw.i)} y1={yOf(sw.p)} x2={xOf(next.i)} y2={yOf(next.p)}
                          stroke="#60A5FA" strokeWidth="1.2" opacity="0.55"
                          initial={{ opacity: 0 }} animate={{ opacity: 0.55 }} transition={{ duration: 0.5 }} />
                      )}
                      {shownK && (
                        <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.35, ease: EASE }}
                          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                          <Tag x={xOf(sw.i)} y={sw.k === 'H' ? yOf(sw.p) - 18 : yOf(sw.p) + 32}
                            anchor="middle" tone={sw.k === 'H' ? 'teal' : 'blue'}
                            text={sw.k === 'H' ? 'HH' : 'HL'} fs={g.fsSwing} />
                        </motion.g>
                      )}
                    </g>
                  );
                })}
              </g>
            )}

            {/* ===== stage 2: liquidity — HL highlight + resting stops ===== */}
            {stage === 2 && (
              <g>
                <line x1={xOf(25)} y1={liqLineY} x2={xOf(36)} y2={liqLineY} stroke="#FBBF24" strokeWidth="1" strokeDasharray="4 5" opacity="0.6" />
                {stopXs.map((sx, k) => (
                  <motion.circle key={k} cx={sx} cy={liqLineY + (compact ? 8 : 10)} r={compact ? 3 : 3.6} fill="#FF5C6C"
                    initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + k * 0.15, type: 'spring', stiffness: 300, damping: 14 }}
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                    <animate attributeName="opacity" values="1;0.4;1" dur="1.6s" begin={`${0.6 + k * 0.15}s`} repeatCount="indefinite" />
                  </motion.circle>
                ))}
                <motion.circle cx={xOf(25)} cy={hlY} r={compact ? 5 : 6} fill="none" stroke="#FBBF24" strokeWidth="1.6"
                  animate={{ r: [5, 11, 5], opacity: [0.9, 0.15, 0.9] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
                <AxisTag g={g} y={liqLineY + 6} tone="gold" text={t(locale, 'pub.lbl_liquidity')} />
              </g>
            )}
            {/* stage 3: the stops burst */}
            {stage === 3 && !reduce && stopXs.map((sx, k) => (
              <motion.circle key={k} cx={sx} cy={liqLineY + (compact ? 8 : 10)} fill="none" stroke="#FF5C6C" strokeWidth="2"
                initial={{ r: 3, opacity: 0.9 }} animate={{ r: 26, opacity: 0 }}
                transition={{ duration: 0.7, delay: k * 0.08, ease: 'easeOut' }} />
            ))}
            {stage >= 3 && (
              <circle cx={sweepX} cy={sweepY} r={compact ? 5 : 6} fill="none" stroke={DOWN} strokeWidth="2" opacity="0.9" />
            )}
            {stage === 3 && (
              <AxisTag g={g} y={sweepY + 14} tone="red" text={t(locale, 'pub.lbl_sweep')} />
            )}

            {/* ===== stage 4: BOS — broken level flashes ===== */}
            {stage >= 4 && (
              <g>
                <motion.line x1={xOf(32)} y1={bosY} x2={axisX} y2={bosY} stroke="#34D399" strokeWidth="1" strokeDasharray="5 6"
                  animate={stage === 4 && !reduce ? { opacity: [0.9, 0.15, 0.9, 0.15, 0.9] } : { opacity: 0.6 }}
                  transition={stage === 4 && !reduce ? { duration: 1.6, repeat: 1, ease: 'easeInOut' } : { duration: 0.3 }} />
                <AxisTag g={g} y={bosY} tone="teal" text="BOS" />
              </g>
            )}

            {/* ===== stage 5: trade plan, one at a time ===== */}
            {stage >= 5 && (
              <g>
                {/* a) entry line draws + label fades */}
                <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 1.5 }}>
                  <motion.path d={`M ${g.padL} ${entryY} L ${axisX} ${entryY}`} stroke="#60A5FA" strokeWidth="1.5" fill="none"
                    pathLength={1} strokeDasharray="1" initial={{ strokeDashoffset: 1 }}
                    animate={{ strokeDashoffset: 0 }} transition={{ duration: 0.7, delay: 1.2, ease: EASE }} />
                  <AxisTag g={g} y={entryY} tone="blue" text={t(locale, 'pub.lbl_entry')} />
                </motion.g>
                {/* b) stop slides down + red risk box fills */}
                <motion.g initial={reduce ? false : { opacity: 0, y: entryY - slY }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : 2.4, ease: EASE }}>
                  <line x1={g.padL} y1={slY} x2={axisX} y2={slY} stroke={DOWN} strokeWidth="1.5" strokeDasharray="7 5" />
                  <AxisTag g={g} y={slY} tone="red" text={t(locale, 'pub.lbl_stop')} />
                </motion.g>
                {/* c) target slides up + green reward box fills */}
                <motion.g initial={reduce ? false : { opacity: 0, y: entryY - tpY }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 3.6, ease: EASE }}>
                  <line x1={g.padL} y1={tpY} x2={axisX} y2={tpY} stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="7 5" />
                  <AxisTag g={g} y={tpY} tone="gold" text={t(locale, 'pub.lbl_target')} />
                </motion.g>
                {/* d) 1:2 RR badge */}
                {!reduce && (
                  <motion.g initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 4.7, ease: EASE }}
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                    <g transform={`translate(${g.W - 120},${rrY - 11})`}>
                      <rect width="110" height="22" rx="11" fill="#FBBF24" />
                      <text x="55" y="15" textAnchor="middle" fontSize={g.fsTag} fontWeight="800"
                        fontFamily="ui-monospace, monospace" fill="#001B52" letterSpacing="1">1:2 RR</text>
                    </g>
                  </motion.g>
                )}
                {reduce && (
                  <g transform={`translate(${g.W - 120},${rrY - 11})`}>
                    <rect width="110" height="22" rx="11" fill="#FBBF24" />
                    <text x="55" y="15" textAnchor="middle" fontSize={g.fsTag} fontWeight="800"
                      fontFamily="ui-monospace, monospace" fill="#001B52" letterSpacing="1">1:2 RR</text>
                  </g>
                )}
                {/* target reached badge */}
                <motion.g initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 8.0 }}>
                  <AxisTag g={g} y={reachedY} tone="gold" text={t(locale, 'pub.lbl_target_reached')} />
                </motion.g>

                {/* price travel: returns to entry, pauses, moves to target */}
                {!reduce && (
                  <motion.g initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 3.0, delay: 5.4, times: [0, 0.06, 0.9, 1] }}>
                    <circle r="10" fill={`url(#${uid}-tr)`} opacity="0.9">
                      <animateMotion dur="2.6s" begin="5.4s" fill="freeze" path={travelPath} />
                    </circle>
                    <circle r="3.4" fill="#FDE68A">
                      <animateMotion dur="2.6s" begin="5.4s" fill="freeze" path={travelPath} />
                    </circle>
                  </motion.g>
                )}
              </g>
            )}

            {/* crosshair */}
            {cross && (
              <g pointerEvents="none">
                <line x1={cross.x} y1={g.padT} x2={cross.x} y2={g.H - g.padB} stroke="rgba(203,213,225,0.4)" strokeWidth="1" strokeDasharray="4 4" />
                <line x1={g.padL} y1={cross.y} x2={axisX} y2={cross.y} stroke="rgba(203,213,225,0.4)" strokeWidth="1" strokeDasharray="4 4" />
                <g transform={`translate(${Math.min(cross.x + 10, axisX - 70)},${Math.max(g.padT + 4, Math.min(cross.y - 30, g.H - g.padB - 24))})`}>
                  <rect width="64" height="20" rx="4" fill={PILL_BG} stroke="rgba(148,163,184,0.4)" />
                  <text x="32" y="14" textAnchor="middle" fontSize={g.fsAxis} fontFamily="ui-monospace, monospace" fill="#E2E8F0">
                    {priceAtY(cross.y).toFixed(4)}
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

        {/* connected timeline — five stages, progress fills per stage */}
        <div className="relative h-[52px] shrink-0">
          <div className="absolute inset-x-3 top-[13px] h-px bg-white/12 sm:inset-x-4">
            <motion.div
              key={stage}
              className="absolute inset-y-0 left-0 h-px bg-gradient-to-r from-[#B7750A] to-[#FBBF24]"
              initial={{ width: `${((stage - 1) / 5) * 100}%` }}
              animate={{ width: `${(stage / 5) * 100}%` }}
              transition={{ duration: playing && !reduce ? Math.min(DUR[stage - 1] / 1000, 4) : 0.3, ease: 'linear' }}
            />
          </div>
          <div className="absolute inset-x-3 top-0 bottom-0 sm:inset-x-4">
            {[1, 2, 3, 4, 5].map((s) => {
              const pos = ((s - 0.5) / 5) * 100;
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
                    'mt-1 block w-14 truncate text-center font-mono text-[9px] font-semibold uppercase tracking-wide sm:w-auto sm:whitespace-nowrap sm:text-[10px]',
                    act ? 'text-amber-200' : done ? 'text-slate-400' : 'text-slate-500 group-hover:text-slate-300',
                  )}>
                    {t(locale, `pub.ts_${s}_t`)}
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
