'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';

/** Certificate artwork — white certificate, thin frame, seal, signature. */
function CertificateArt({ locale }: { locale: Locale }) {
  return (
    <div className="relative mx-auto w-full max-w-[520px]" aria-hidden>
      {/* red candlestick accents behind */}
      <svg className="absolute -left-6 top-6 h-40 w-40 opacity-70" viewBox="0 0 160 160" fill="none">
        {(
          [
            [20, 90, 14, '#F20D25'], [44, 70, 18, '#34D399'], [68, 60, 22, '#F20D25'],
            [96, 44, 26, '#34D399'], [126, 30, 30, '#F20D25'],
          ] as [number, number, number, string][]
        ).map(([x, y, h, c], i) => (
          <g key={i}>
            <line x1={x + 8} y1={y - 14} x2={x + 8} y2={y + h + 14} stroke={c} strokeWidth="2" />
            <rect x={x} y={y} width="16" height={h} rx="2" fill={c} opacity="0.85" />
          </g>
        ))}
        <path d="M10 130 C 50 110, 90 96, 150 60" stroke="#F20D25" strokeWidth="3" strokeLinecap="round" />
        <path d="M132 52 L150 60 L138 74" stroke="#F20D25" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>

      {/* certificate card — tilted anticlockwise */}
      <div className="relative rotate-[-4deg] rounded-xl bg-white p-6 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.65)] sm:p-8">
        <div className="rounded-lg border border-slate-300 p-5 sm:p-7">
          {/* header */}
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/emblem.png" alt="" className="h-10 w-10 rounded-md object-contain" />
            <div>
              <p className="font-heading text-[13px] font-extrabold tracking-tight text-[#071A4A]">{BRAND.name}</p>
              <p className="font-mono text-[8px] font-bold uppercase tracking-[0.24em] text-slate-400">Learn · Trade · Earn</p>
            </div>
          </div>
          <p className="mt-5 text-center font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-[#B54708]">
            {t(locale, 'pub.certificate_this')}
          </p>
          <h3 className="mt-2 text-center font-heading text-xl font-extrabold tracking-tight text-[#071A4A] sm:text-2xl">
            {t(locale, 'pub.certificate_title')}
          </h3>
          <div className="mx-auto mt-4 h-px w-24 bg-slate-300" />
          <p className="mt-4 text-center font-heading text-lg font-bold text-[#071A4A]">{t(locale, 'pub.certificate_name')}</p>
          <p className="mx-auto mt-1 max-w-[240px] text-center text-[10px] leading-relaxed text-slate-500">{t(locale, 'pub.certificate_for')}</p>
          <div className="mt-5 flex items-end justify-between">
            <div>
              <div className="h-px w-28 bg-slate-400" />
              <p className="mt-1 text-[9px] uppercase tracking-wider text-slate-400">{t(locale, 'pub.certificate_signature')}</p>
            </div>
            {/* gold seal */}
            <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden>
              <circle cx="27" cy="27" r="24" fill="none" stroke="#DC8E06" strokeWidth="2" />
              <circle cx="27" cy="27" r="19" fill="none" stroke="#DC8E06" strokeWidth="1" strokeDasharray="2 3" />
              <path d="M27 15 l3.5 7 7.5 1 -5.5 5 1.5 7.5 -7 -3.8 -7 3.8 1.5 -7.5 -5.5 -5 7.5 -1 z" fill="#DC8E06" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

const STEPS = [1, 2, 3] as const;

/**
 * Certification — dark band. Left: certificate artwork (placeholder SVG,
 * replaceable). Right: eyebrow, heading and three numbered steps joined by
 * arrows; step 3 states the real requirement (all lessons + final exam).
 */
export function Certificate({ locale }: { locale: Locale }) {
  return (
    <section className="relative overflow-hidden bg-coal px-5 py-14 text-white sm:px-8 lg:py-20">
      {/* faint red chart glow */}
      <div className="pointer-events-none absolute -right-40 top-0 h-[420px] w-[420px] rounded-full bg-brand/10 blur-3xl" aria-hidden />
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <CertificateArt locale={locale} />

        <div>
          <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-brand-bright">
            <span className="h-px w-7 bg-brand" aria-hidden />
            {t(locale, 'pub.cert_eyebrow')}
          </p>
          <h2 className="mt-4 font-heading text-[clamp(1.7rem,min(3.4vw,5.4vh),2.4rem)] font-extrabold leading-[1.05] tracking-tight">
            {t(locale, 'pub.how_sub')}
          </h2>

          <ol className="mt-9 grid gap-7 sm:grid-cols-3 sm:gap-4">
            {STEPS.map((n, i) => (
              <motion.li
                key={n}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-press font-heading text-lg font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(242,13,37,0.7)]">
                    {n}
                  </span>
                  {i < STEPS.length - 1 && (
                    <ArrowRight className="hidden h-5 w-5 text-brand/70 sm:block" weight="bold" aria-hidden />
                  )}
                </div>
                <h3 className="mt-4 font-heading text-[16px] font-bold">{t(locale, `pub.how_${n}_t`)}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-mute-dark">{t(locale, `pub.how_${n}_d`)}</p>
              </motion.li>
            ))}
          </ol>

          <Link
            href="/courses"
            className="group mt-10 inline-flex h-12 items-center gap-2.5 rounded-full bg-brand-press px-7 text-[15px] font-bold text-white transition-all hover:bg-brand-press-hover hover:shadow-[0_14px_34px_-10px_rgba(242,13,37,0.55)]"
          >
            {t(locale, 'pub.cert_cta')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
          </Link>
        </div>
      </div>
    </section>
  );
}
