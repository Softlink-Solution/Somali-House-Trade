'use client';

import { useEffect, useRef } from 'react';

export interface ZoneLabels {
  support: string;
  resistance: string;
  liquidity: string;
}

const AXIS_W = 64;

/**
 * "Live market" chart canvas — one bright candle series, a gold price
 * line that draws itself on load, a right-hand price axis and three
 * labelled zones (support / resistance / liquidity). Pauses offscreen,
 * single static frame under prefers-reduced-motion.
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
    const cw = 12; // candle slot width
    const bodyW = 7;

    // gold price line: scrolling window of prices (0..1 space), oldest→newest
    const LINE_N = 90;
    let line: number[] = [];
    let reveal = reduce ? 1 : 0; // 0→1 draw-on-load progress

    // zones: y (0..1), height, label key, color
    const zones = [
      { y: 0.30, h: 0.055, key: 'resistance' as const, col: 'rgba(248,113,113,' },
      { y: 0.52, h: 0.075, key: 'liquidity' as const, col: 'rgba(220,142,6,' },
      { y: 0.76, h: 0.055, key: 'support' as const, col: 'rgba(52,211,153,' },
    ];

    let price = 0.5;
    let t = 0;
    let mx = 0;
    let my = 0;
    let hx = -1;
    let hy = -1;

    function seed() {
      const n = Math.max(24, Math.floor((w - AXIS_W) / cw));
      candles = [];
      let p = 0.42 + Math.random() * 0.16;
      for (let i = 0; i < n; i++) {
        const drift = (Math.random() - 0.5) * 0.07;
        const o = p;
        const c = Math.min(0.94, Math.max(0.06, p + drift));
        const hh = Math.max(o, c) + Math.random() * 0.045;
        const ll = Math.min(o, c) - Math.random() * 0.045;
        candles.push({ o, c, h: hh, l: ll });
        p = c;
      }
      // seed the gold line from the last candle closes
      line = [];
      for (let i = 0; i < LINE_N; i++) {
        const idx = Math.max(0, candles.length - LINE_N + i);
        line.push(candles[idx]?.c ?? p);
      }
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
        // band
        const g = ctx!.createLinearGradient(0, zy - zh / 2, 0, zy + zh / 2);
        g.addColorStop(0, z.col + '0)');
        g.addColorStop(0.5, z.col + '0.10)');
        g.addColorStop(1, z.col + '0)');
        ctx!.fillStyle = g;
        ctx!.fillRect(0, zy - zh / 2, plotW(), zh);
        // dashed edges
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
        // label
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
        // price label: map y to a plausible quote around 1.0842
        const val = 1.0685 + (1 - i / 4) * 0.0314;
        ctx!.fillText(val.toFixed(4), w - 8, y - 4);
      }
      ctx!.textAlign = 'left';
      // axis line
      ctx!.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx!.beginPath();
      ctx!.moveTo(ax, 0);
      ctx!.lineTo(ax, h);
      ctx!.stroke();
    }

    function drawCandles() {
      const par = mx * 6 + my * 2;
      candles.forEach((cd, i) => {
        const x = i * cw + cw / 2 + par;
        if (x < -cw || x > plotW() + cw) return;
        const up = cd.c >= cd.o;
        const col = up ? 'rgba(52,211,153,' : 'rgba(248,113,113,';
        const yO = cd.o * h;
        const yC = cd.c * h;
        const yH = cd.h * h;
        const yL = cd.l * h;
        // wick
        ctx!.strokeStyle = col + '0.75)';
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(x, yH);
        ctx!.lineTo(x, yL);
        ctx!.stroke();
        // body
        ctx!.fillStyle = col + (up ? '0.5)' : '0.45)');
        const top = Math.min(yO, yC);
        const bh = Math.max(2, Math.abs(yC - yO));
        ctx!.fillRect(x - bodyW / 2, top, bodyW, bh);
      });
    }

    function drawGoldLine() {
      const n = line.length;
      const visible = Math.floor(n * reveal);
      if (visible < 2) return;
      const step = plotW() / (LINE_N - 1);
      const startX = plotW() - (n - 1) * step;

      // area fill under the line
      const grad = ctx!.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(220,142,6,0.16)');
      grad.addColorStop(1, 'rgba(220,142,6,0)');
      ctx!.beginPath();
      ctx!.moveTo(startX, line[0] * h);
      for (let i = 1; i < visible; i++) {
        const x = startX + i * step;
        const y = line[i] * h;
        const px = startX + (i - 1) * step;
        const py = line[i - 1] * h;
        ctx!.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      }
      ctx!.lineTo(startX + (visible - 1) * step, h);
      ctx!.lineTo(startX, h);
      ctx!.closePath();
      ctx!.fillStyle = grad;
      ctx!.fill();

      // the line itself with glow
      ctx!.strokeStyle = '#DC8E06';
      ctx!.lineWidth = 2;
      ctx!.shadowColor = 'rgba(220,142,6,0.7)';
      ctx!.shadowBlur = 10;
      ctx!.beginPath();
      ctx!.moveTo(startX, line[0] * h);
      for (let i = 1; i < visible; i++) {
        const x = startX + i * step;
        const y = line[i] * h;
        const px = startX + (i - 1) * step;
        const py = line[i - 1] * h;
        ctx!.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      }
      ctx!.stroke();
      ctx!.shadowBlur = 0;

      // live head dot
      const hx2 = startX + (visible - 1) * step;
      const hy2 = line[visible - 1] * h;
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

      const chg = (0.1 + Math.sin(t * 0.008) * 0.3 + (price - 0.5) * 0.4).toFixed(2);
      const label = `1.0842  +${chg}%`;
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
      if (reveal < 1) reveal = Math.min(1, reveal + 0.012);

      // price random walk; append to the scrolling line window
      price += (0.52 - price) * 0.004 + (Math.random() - 0.5) * 0.012;
      price = Math.min(0.9, Math.max(0.1, price));
      line.push(price);
      if (line.length > LINE_N) line.shift();

      drawGrid();
      drawZones();
      drawCandles();
      drawGoldLine();
      drawCrosshair();
    }

    function frame() {
      if (!running) return;
      draw();
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(frame);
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
