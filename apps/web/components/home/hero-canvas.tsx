'use client';

import { useEffect, useRef } from 'react';

export interface ZoneLabels {
  support: string;
  resistance: string;
  liquidity: string;
}

const AXIS_W = 64;
const CW = 12; // candle slot width
const BODY_W = 7;
// price (y fraction) is clamped between the resistance and support zones
const Y_MIN = 0.37;
const Y_MAX = 0.71;

/**
 * "Live market" chart canvas — one bright candle series scrolling left,
 * a gold line drawn through the candle closes, a right-hand price axis
 * and three labelled zones. Price bounces between support and
 * resistance. Pauses offscreen; static frame under reduced-motion.
 */
export function HeroCanvas({ zoneLabels }: { zoneLabels: ZoneLabels }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef(zoneLabels);
  labelsRef.current = zoneLabels;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let raf = 0;
    let running = false;
    let w = 0;
    let h = 0;
    let dpr = 1;

    // ---- scene state -------------------------------------------------
    type Candle = { o: number; c: number; h: number; l: number };
    let candles: Candle[] = [];
    let candleCount = 40;
    let frame = 0;
    let reveal = reduce ? 1 : 0; // draw-on-load progress
    let price = 0.53;
    let drift = 0;
    let t = 0;
    let mx = 0;
    let my = 0;
    let hx = -1;
    let hy = -1;
    let parX = 0; // shared pointer-parallax offset

    const zones = [
      { y: 0.30, h: 0.055, key: 'resistance' as const, col: 'rgba(248,113,113,' },
      { y: 0.52, h: 0.075, key: 'liquidity' as const, col: 'rgba(220,142,6,' },
      { y: 0.76, h: 0.055, key: 'support' as const, col: 'rgba(52,211,153,' },
    ];

    function randCandle(prevClose: number): Candle {
      const o = prevClose;
      // bounce inside the zones: mean-revert + clamp
      price += drift * 0.4 + (Math.random() - 0.5) * 0.05;
      drift = (Math.random() - 0.5) * 0.08;
      if (price < Y_MIN) { price = Y_MIN + Math.random() * 0.02; drift = Math.abs(drift); }
      if (price > Y_MAX) { price = Y_MAX - Math.random() * 0.02; drift = -Math.abs(drift); }
      price += (0.54 - price) * 0.02;
      const c = Math.min(Y_MAX, Math.max(Y_MIN, price));
      const hh = Math.min(Y_MAX, Math.max(o, c) + Math.random() * 0.035);
      const ll = Math.max(Y_MIN, Math.min(o, c) - Math.random() * 0.035);
      return { o, c, h: hh, l: ll };
    }

    function seed() {
      candleCount = Math.max(20, Math.floor((w - AXIS_W) / CW));
      candles = [];
      price = 0.53;
      drift = 0;
      let p = 0.45 + Math.random() * 0.1;
      for (let i = 0; i < candleCount + 10; i++) {
        const cd = randCandle(p);
        candles.push(cd);
        p = cd.c;
      }
      // keep the deque full-width
      candles = candles.slice(-candleCount);
    }

    function resize() {
      const rect = canvas!.parentElement!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    const plotW = () => w - AXIS_W;

    function drawZones() {
      const L = labelsRef.current;
      for (const z of zones) {
        const zy = z.y * h;
        const zh = z.h * h;
        const g = ctx!.createLinearGradient(0, zy - zh / 2, 0, zy + zh / 2);
        g.addColorStop(0, z.col + '0)');
        g.addColorStop(0.5, z.col + '0.10)');
        g.addColorStop(1, z.col + '0)');
        ctx!.fillStyle = g;
        ctx!.fillRect(0, zy - zh / 2, plotW(), zh);
        ctx!.strokeStyle = z.col + '0.4)';
        ctx!.lineWidth = 1;
        ctx!.setLineDash([3, 6]);
        ctx!.beginPath();
        ctx!.moveTo(0, zy - zh / 2);
        ctx!.lineTo(plotW(), zy - zh / 2);
        ctx!.moveTo(0, zy + zh / 2);
        ctx!.lineTo(plotW(), zy + zh / 2);
        ctx!.stroke();
        ctx!.setLineDash([]);
        ctx!.font = '700 9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx!.fillStyle = z.col + '0.9)';
        ctx!.fillText(L[z.key].toUpperCase(), 10, zy - zh / 2 - 5);
      }
    }

    function drawGrid() {
      const ax = plotW();
      ctx!.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx!.lineWidth = 1;
      ctx!.font = '500 9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx!.fillStyle = 'rgba(255,255,255,0.38)';
      ctx!.textAlign = 'right';
      for (let i = 0; i <= 4; i++) {
        const y = (h * i) / 4;
        ctx!.beginPath();
        ctx!.moveTo(0, y);
        ctx!.lineTo(ax, y);
        ctx!.stroke();
        const val = 1.0685 + (1 - i / 4) * 0.0314;
        ctx!.fillText(val.toFixed(4), w - 8, y - 4);
      }
      ctx!.textAlign = 'left';
      ctx!.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx!.beginPath();
      ctx!.moveTo(ax, 0);
      ctx!.lineTo(ax, h);
      ctx!.stroke();
    }

    function drawCandles() {
      candles.forEach((cd, i) => {
        const x = i * CW + CW / 2 + parX;
        if (x < -CW || x > plotW() + CW) return;
        const up = cd.c >= cd.o;
        const col = up ? 'rgba(52,211,153,' : 'rgba(248,113,113,';
        const yO = cd.o * h;
        const yC = cd.c * h;
        const yH = cd.h * h;
        const yL = cd.l * h;
        ctx!.strokeStyle = col + '0.95)';
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(x, yH);
        ctx!.lineTo(x, yL);
        ctx!.stroke();
        ctx!.fillStyle = col + '0.85)';
        const top = Math.min(yO, yC);
        const bh = Math.max(2, Math.abs(yC - yO));
        ctx!.fillRect(x - BODY_W / 2, top, BODY_W, bh);
      });
    }

    /** Gold line through the candle closes — the visual signature. */
    function drawGoldLine() {
      const n = candles.length;
      const visible = Math.max(2, Math.floor(n * reveal));
      const start = n - visible;
      const step = CW;
      const ox = parX;

      // area fill under the line
      const grad = ctx!.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(220,142,6,0.14)');
      grad.addColorStop(1, 'rgba(220,142,6,0)');
      ctx!.beginPath();
      const firstX = start * step + CW / 2 + ox;
      ctx!.moveTo(firstX, candles[start].c * h);
      for (let i = start + 1; i < n; i++) {
        const x = i * step + CW / 2 + ox;
        const y = candles[i].c * h;
        const px = (i - 1) * step + CW / 2 + ox;
        const py = candles[i - 1].c * h;
        ctx!.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      }
      const lastX = (n - 1) * step + CW / 2 + ox;
      ctx!.lineTo(lastX, h);
      ctx!.lineTo(firstX, h);
      ctx!.closePath();
      ctx!.fillStyle = grad;
      ctx!.fill();

      // the line itself with glow
      ctx!.strokeStyle = '#DC8E06';
      ctx!.lineWidth = 2;
      ctx!.shadowColor = 'rgba(220,142,6,0.7)';
      ctx!.shadowBlur = 10;
      ctx!.beginPath();
      ctx!.moveTo(firstX, candles[start].c * h);
      for (let i = start + 1; i < n; i++) {
        const x = i * step + CW / 2 + ox;
        const y = candles[i].c * h;
        const px = (i - 1) * step + CW / 2 + ox;
        const py = candles[i - 1].c * h;
        ctx!.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      }
      ctx!.stroke();
      ctx!.shadowBlur = 0;

      // live head dot on the last close
      const hx2 = lastX;
      const hy2 = candles[n - 1].c * h;
      ctx!.fillStyle = '#F5C04E';
      ctx!.beginPath();
      ctx!.arc(hx2, hy2, 4, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.strokeStyle = 'rgba(0,28,83,0.9)';
      ctx!.lineWidth = 2;
      ctx!.stroke();
    }

    function drawCrosshair() {
      if (hx < 0 || hx >= plotW() || hy < 0 || hy >= h) return;
      ctx!.strokeStyle = 'rgba(220,142,6,0.5)';
      ctx!.lineWidth = 1;
      ctx!.setLineDash([3, 5]);
      ctx!.beginPath();
      ctx!.moveTo(hx, 0);
      ctx!.moveTo(hx, h);
      ctx!.moveTo(0, hy);
      ctx!.lineTo(plotW(), hy);
      ctx!.stroke();
      ctx!.setLineDash([]);

      const yFrac = hy / h;
      const quote = (1.0685 + (1 - yFrac) * 0.0314).toFixed(4);
      const chg = ((price - 0.53) * 1.6).toFixed(2);
      const sign = chg.startsWith('-') ? '' : '+';
      const label = `${quote}  ${sign}${chg}%`;
      ctx!.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      const tw = ctx!.measureText(label).width;
      const bx = Math.min(Math.max(hx + 14, 8), plotW() - tw - 24);
      const by = Math.min(Math.max(hy - 34, 8), h - 30);
      ctx!.fillStyle = 'rgba(0,24,66,0.9)';
      ctx!.strokeStyle = 'rgba(220,142,6,0.5)';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.roundRect(bx - 6, by - 15, tw + 12, 22, 5);
      ctx!.fill();
      ctx!.stroke();
      ctx!.fillStyle = '#DC8E06';
      ctx!.fillText(label, bx, by);
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      t += 1;
      frame += 1;
      if (reveal < 1) reveal = Math.min(1, reveal + 0.014);

      // scroll the candle series: every 6th frame drop the oldest and
      // append a new candle closing at the live price
      if (frame % 6 === 0 && candles.length >= candleCount) {
        candles.shift();
        candles.push(randCandle(candles[candles.length - 1].c));
      }

      parX = mx * 5 + my * 2;
      drawGrid();
      drawZones();
      drawCandles();
      drawGoldLine();
      drawCrosshair();
    }

    function frame_() {
      if (!running) return;
      draw();
      raf = requestAnimationFrame(frame_);
    }

    function start() {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(frame_);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    resize();
    draw(); // static first frame (also the reduced-motion end state)

    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(); });
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.05 });
    io.observe(canvas);

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    const onMove = (e: PointerEvent) => {
      if (coarse) return;
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!coarse) window.addEventListener('pointermove', onMove, { passive: true });

    const onHover = (e: PointerEvent) => {
      if (coarse) return;
      const r = canvas!.getBoundingClientRect();
      hx = e.clientX - r.left;
      hy = e.clientY - r.top;
    };
    const onLeave = () => { hx = -1; hy = -1; };
    canvas.addEventListener('pointermove', onHover, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointermove', onHover);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}
