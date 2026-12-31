import Link from 'next/link';
import { ArrowRight, TrendUp } from '@phosphor-icons/react/dist/ssr';
import { t, type Locale } from '@/lib/i18n';
import { Reveal } from './motion';

/** Cinematic final CTA panel. */
export function FinalCta({ locale }: { locale: Locale }) {
  return (
    <section className="bg-surface px-4 py-20 min-[768px]:px-6 sm:py-28">
      <Reveal className="relative mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[32px] bg-navy px-6 py-16 text-center text-white shadow-[0_40px_100px_rgba(0,28,83,0.4)] sm:px-12 sm:py-20">
          {/* scene */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(55% 90% at 15% 0%, rgba(1,120,215,0.45), transparent 60%), radial-gradient(45% 80% at 90% 100%, rgba(220,142,6,0.3), transparent 60%)',
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
            aria-hidden
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/emblem.png" alt="" aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 object-contain opacity-[0.08] select-none" />
          {/* ascending candles motif */}
          <CandlesMark className="pointer-events-none absolute -left-6 bottom-0 hidden opacity-30 min-[768px]:block" />

          <div className="relative">
            <TrendUp className="mx-auto h-12 w-12 text-gold" weight="duotone" />
            <h2 className="mx-auto mt-5 max-w-2xl font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t(locale, 'pub.cta_title')}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              {t(locale, 'pub.cta_sub')}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="group inline-flex h-13 items-center gap-2 rounded-(--radius-pill) bg-gold px-9 text-base font-bold text-navy shadow-[0_10px_30px_rgba(220,142,6,0.45)] transition-all hover:bg-gold/90"
              >
                {t(locale, 'pub.cta_button')}
                <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" weight="bold" />
              </Link>
              <Link
                href="/courses"
                className="inline-flex h-13 items-center rounded-(--radius-pill) border border-white/25 px-8 text-base font-bold text-white transition-colors hover:bg-white/10"
              >
                {t(locale, 'pub.hero_cta_courses')}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function CandlesMark({ className }: { className?: string }) {
  // simple ascending candlestick motif
  const candles = [
    { x: 8, y: 60, h: 26, w: 10 },
    { x: 28, y: 48, h: 30, w: 10 },
    { x: 48, y: 34, h: 34, w: 10 },
    { x: 68, y: 20, h: 38, w: 10 },
    { x: 88, y: 8, h: 42, w: 10 },
  ];
  return (
    <svg viewBox="0 0 100 90" className={className} width="120" height="108" aria-hidden>
      {candles.map((c, i) => (
        <g key={i}>
          <line x1={c.x + c.w / 2} y1={c.y - 6} x2={c.x + c.w / 2} y2={c.y + c.h + 6} stroke="currentColor" strokeWidth="1.5" className="text-gold" />
          <rect x={c.x} y={c.y} width={c.w} height={c.h} rx="2" fill="currentColor" className="text-blue-light" />
        </g>
      ))}
    </svg>
  );
}
