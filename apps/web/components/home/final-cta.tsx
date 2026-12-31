'use client';

import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';

/** Red candlestick chart mark for the CTA panel. */
function ChartMark() {
  return (
    <svg width="58" height="58" viewBox="0 0 58 58" fill="none" aria-hidden>
      <rect x="2" y="2" width="54" height="54" rx="14" fill="#F20D25" fillOpacity="0.12" stroke="#F20D25" strokeOpacity="0.4" />
      <g stroke="#F20D25" strokeWidth="2.4" strokeLinecap="round">
        <line x1="16" y1="34" x2="16" y2="44" />
        <rect x="12" y="36" width="8" height="8" rx="1.5" fill="#34D399" stroke="none" />
        <line x1="27" y1="26" x2="27" y2="40" />
        <rect x="23" y="28" width="8" height="9" rx="1.5" fill="#34D399" stroke="none" />
        <line x1="38" y1="16" x2="38" y2="34" />
        <rect x="34" y="18" width="8" height="9" rx="1.5" fill="#34D399" stroke="none" />
      </g>
      <path d="M12 40 C 24 34, 34 26, 46 14" stroke="#F20D25" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M40 12 L46 14 L42 20" stroke="#F20D25" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

/**
 * Final call-to-action — rounded near-black panel above the footer.
 * Sits on the soft-white band; no unverified scale claims.
 */
export function FinalCta({ locale }: { locale: Locale }) {
  return (
    <section className="bg-mist px-5 pb-14 pt-4 sm:px-8">
      <div className="relative mx-auto flex max-w-[1240px] flex-col items-center gap-6 overflow-hidden rounded-3xl border border-line-dark bg-coal px-6 py-10 text-center shadow-panel sm:flex-row sm:justify-between sm:px-10 sm:py-8 sm:text-left">
        {/* soft red glow */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/15 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative flex items-center gap-5">
          <ChartMark />
          <div>
            <h2 className="font-heading text-[clamp(1.4rem,min(2.6vw,4vh),1.9rem)] font-extrabold tracking-tight text-white">
              {t(locale, 'pub.cta_title')}
            </h2>
            <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-mute-dark">{t(locale, 'pub.cta_sub')}</p>
          </div>
        </div>
        <Link
          href="/register"
          className="group relative inline-flex h-[52px] shrink-0 items-center gap-2.5 rounded-full bg-brand-press px-8 text-[15px] font-bold text-white transition-all hover:bg-brand-press-hover hover:shadow-[0_14px_34px_-10px_rgba(242,13,37,0.6)]"
        >
          {t(locale, 'pub.cta_button')}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
        </Link>
      </div>
    </section>
  );
}
