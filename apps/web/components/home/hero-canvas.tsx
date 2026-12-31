'use client';

import { useEffect, useRef } from 'react';

/**
 * Cinematic candlestick chart canvas.
 * Procedural market data (random-walk candles), three depth layers,
 * liquidity-zone bands and a soft glow. Pauses offscreen / when hidden,
 * renders a single static frame under prefers-reduced-motion.
 */
export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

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
    type Candle = { o: number; c: number; h: number; l: number; x: number; layer: number };
    const LAYERS = [
      { n: 90, alpha: 0.16, w: 1, speed: 0.12, hue: 'rgba(140,180,255,' },   // far
      { n: 60, alpha: 0.3, w: 1.4, speed: 0.3, hue: 'rgba(120,170,255,' },  // mid
      { n: 34, alpha: 0.55, w: 2, speed: 0.7, hue: 'rgba(96,160,255,' },    // near
    ];
    const candles: Candle[][] = LAYERS.map(() => []);
    const zones = [0.32, 0.55, 0.74].map((y) => ({ y, h: 0.028 + Math.random() * 0.02, drift: 0.008 + Math.random() * 0.01 }));
    let price = 0.5;
    let t = 0;
    let mx = 0; // parallax -1..1
    let my = 0;
    let hx = -1; // hover position in canvas coords
    let hy = -1;

    function seed() {
      candles.forEach((arr, li) => {
        arr.length = 0;
        let p = 0.45 + Math.random() * 0.1;
        for (let i = 0; i < LAYERS[li].n + 40; i++) {
          const drift = (Math.random() - 0.5) * 0.06;
          const o = p;
          const c = Math.min(0.92, Math.max(0.08, p + drift));
          const h = Math.max(o, c) + Math.random() * 0.05;
          const l = Math.min(o, c) - Math.random() * 0.05;
          arr.push({ o, c, h, l, x: i * spacing(li), layer: li });
          p = c;
        }
      });
    }

    function spacing(li: number) {
      return LAYERS[li].n > 60 ? 14 : 22;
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

    function candleW(li: number) {
      return LAYERS[li].n > 60 ? 5 : 8;
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      t += 1;

      // drifting liquidity zones
      for (const z of zones) {
        const zy = z.y * h + Math.sin(t * 0.002 + z.y * 20) * 6;
        const zh = z.h * h;
        const g = ctx!.createLinearGradient(0, zy - zh / 2, 0, zy + zh / 2);
        g.addColorStop(0, 'rgba(1,120,215,0)');
        g.addColorStop(0.5, 'rgba(1,120,215,0.10)');
        g.addColorStop(1, 'rgba(1,120,215,0)');
        ctx!.fillStyle = g;
        ctx!.fillRect(0, zy - zh / 2, w, zh);
        ctx!.strokeStyle = 'rgba(1,120,215,0.22)';
        ctx!.lineWidth = 1;
        ctx!.setLineDash([4, 6]);
        ctx!.beginPath();
        ctx!.moveTo(0, zy - zh / 2);
        ctx!.lineTo(w, zy - zh / 2);
        ctx!.moveTo(0, zy + zh / 2);
        ctx!.lineTo(w, zy + zh / 2);
        ctx!.stroke();
        ctx!.setLineDash([]);
      }

      // candles back-to-front (far first)
      candles.forEach((arr, li) => {
        const L = LAYERS[li];
        const cw = candleW(li);
        const step = spacing(li);
        const off = (t * L.speed * (li === 2 ? 1 : li === 1 ? 0.6 : 0.3)) % step;
        const par = (li === 2 ? mx * 10 : li === 1 ? mx * 5 : mx * 2) + my * (li === 2 ? 4 : 1);
        for (const cd of arr) {
          const x = ((cd.x - off) % (w + step * 2) + w + step * 2) % (w + step * 2) - step + par;
          const up = cd.c >= cd.o;
          const col = up ? `rgba(52,211,153,` : `rgba(248,113,113,`;
          const yO = cd.o * h, yC = cd.c * h, yH = cd.h * h, yL = cd.l * h;
          ctx!.strokeStyle = col + L.alpha + ')';
          ctx!.lineWidth = 1;
          ctx!.beginPath();
          ctx!.moveTo(x + cw / 2, yH);
          ctx!.lineTo(x + cw / 2, yL);
          ctx!.stroke();
          ctx!.fillStyle = col + (L.alpha * 1.4) + ')';
          const top = Math.min(yO, yC);
          const bh = Math.max(2, Math.abs(yC - yO));
          ctx!.fillRect(x, top, cw, bh);
        }
      });

      // live price line with glow dot
      const py = price * h;
      ctx!.strokeStyle = 'rgba(220,142,6,0.55)';
      ctx!.lineWidth = 1;
      ctx!.setLineDash([2, 5]);
      ctx!.beginPath();
      ctx!.moveTo(0, py);
      ctx!.lineTo(w, py);
      ctx!.stroke();
      ctx!.setLineDash([]);
      const dg = ctx!.createRadialGradient(w * 0.82, py, 0, w * 0.82, py, 14);
      dg.addColorStop(0, 'rgba(220,142,6,0.9)');
      dg.addColorStop(1, 'rgba(220,142,6,0)');
      ctx!.fillStyle = dg;
      ctx!.beginPath();
      ctx!.arc(w * 0.82, py, 14, 0, Math.PI * 2);
      ctx!.fill();

      // hover crosshair + quote tag
      if (hx >= 0 && hx < w && hy >= 0 && hy < h) {
        ctx!.strokeStyle = 'rgba(220,142,6,0.45)';
        ctx!.lineWidth = 1;
        ctx!.setLineDash([3, 5]);
        ctx!.beginPath();
        ctx!.moveTo(hx, 0);
        ctx!.moveTo(hx, h);
        ctx!.moveTo(0, hy);
        ctx!.lineTo(w, hy);
        ctx!.stroke();
        ctx!.setLineDash([]);

        const chg = (0.12 + Math.sin(t * 0.008) * 0.3 + (price - 0.5) * 0.4).toFixed(2);
        const label = `1.0842  +${chg}%`;
        ctx!.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        const tw = ctx!.measureText(label).width;
        const bx = Math.min(Math.max(hx + 14, 8), w - tw - 30);
        const by = Math.min(Math.max(hy - 34, 8), h - 30);
        ctx!.fillStyle = 'rgba(0,24,66,0.88)';
        ctx!.strokeStyle = 'rgba(220,142,6,0.5)';
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.roundRect(bx - 6, by - 15, tw + 12, 22, 5);
        ctx!.fill();
        ctx!.stroke();
        ctx!.fillStyle = '#DC8E06';
        ctx!.fillText(label, bx, by);
      }
    }

    function frame() {
      if (!running) return;
      // slow price drift (mean-reverting random walk)
      price += (0.5 - price) * 0.002 + (Math.random() - 0.5) * 0.01;
      price = Math.min(0.9, Math.max(0.1, price));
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
