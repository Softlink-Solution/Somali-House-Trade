'use client';

import { ArrowLeft, Check } from '@phosphor-icons/react';
import { tr, LOCALES, type Locale } from '@/lib/i18n';
import { setLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** Shared classes for auth-page controls (design system: 48px inputs, pill buttons). */
export const AUTH_INPUT =
  'h-12 w-full rounded-(--radius-input) border border-input bg-card px-4 text-[15px] text-ink shadow-[inset_0_1px_2px_rgba(11,18,32,0.04)] transition placeholder:text-muted-foreground/60 hover:border-muted-foreground/50 focus-visible:border-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/15';
export const AUTH_LABEL = 'mb-1.5 block text-sm font-semibold text-ink';
export const AUTH_BUTTON =
  'flex h-12 w-full items-center justify-center gap-2 rounded-(--radius-pill) bg-blue px-6 text-[15px] font-bold text-white shadow-[0_6px_18px_rgba(1,120,215,0.4)] transition hover:bg-blue/90 disabled:opacity-50';
export const AUTH_SOCIAL =
  'flex h-12 w-full items-center justify-center gap-2.5 rounded-(--radius-pill) border border-border bg-card px-5 text-[15px] font-semibold text-ink transition hover:border-blue/40 hover:bg-tint-blue';
export const AUTH_LINK = 'font-semibold text-blue hover:underline';

const BENEFITS = [
  { key: 'auth.benefit1', icon: Check },
  { key: 'auth.benefit2', icon: Check },
  { key: 'auth.benefit3', icon: Check },
] as const;

/**
 * Auth page shell: navy brand panel with mesh gradients on desktop,
 * elevated form card on surface. Mobile: compact brand header + card.
 * Includes the EN/SO language switch (top-right on every size).
 */
export function AuthShell({
  locale,
  onLocale,
  children,
  wide,
}: {
  locale: Locale;
  onLocale: (l: Locale) => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  function switchLocale(l: Locale) {
    setLocale(l);
    onLocale(l);
  }

  return (
    <main className="relative min-h-screen bg-surface text-ink">
      {/* Language switch — top right on every size */}
      <div className="absolute right-4 top-4 z-20 flex items-center rounded-(--radius-pill) border border-border bg-card p-1 text-xs shadow-card">
        {LOCALES.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => switchLocale(l)}
            className={cn(
              'rounded-(--radius-pill) px-3.5 py-1.5 font-bold uppercase tracking-wide transition',
              locale === l ? 'bg-navy text-white' : 'text-muted hover:bg-shell hover:text-ink',
            )}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mx-auto grid min-h-screen w-full max-w-[1240px] lg:grid-cols-[1.05fr_1fr]">
        {/* Navy brand panel — desktop only */}
        <aside className="relative hidden overflow-hidden bg-navy px-10 py-14 text-white min-[900px]:flex min-[900px]:flex-col min-[900px]:justify-center lg:px-16">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(55% 70% at 15% 10%, rgba(1,120,215,0.45), transparent 60%), radial-gradient(45% 65% at 90% 90%, rgba(220,142,6,0.28), transparent 60%)',
            }}
          />
          {/* emblem watermark */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/emblem.png"
            alt=""
            aria-hidden
            className="pointer-events-none absolute -bottom-28 -right-24 h-[420px] w-[420px] object-contain opacity-[0.08] select-none"
          />
          <div className="relative">
            <div className="inline-flex w-fit items-center gap-3 rounded-2xl bg-white p-2.5 pr-5 shadow-menu">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt="Somali Trade House" className="h-12 w-12 object-contain" />
              <span className="font-heading text-lg font-bold leading-tight text-navy">{tr('app.name', locale)}</span>
            </div>
            <h2 className="mt-10 font-heading text-4xl font-bold leading-tight tracking-tight">{tr('auth.brand_heading', locale)}</h2>
            <div className="mt-4 h-1 w-16 rounded-full bg-gold" />
            <ul className="mt-10 space-y-5">
              {BENEFITS.map(({ key }) => (
                <li key={key} className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                    <Check className="h-5 w-5 text-gold" weight="bold" />
                  </span>
                  <span className="text-[15px] leading-snug text-white/85">{tr(key, locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Form side */}
        <section className="flex items-center justify-center px-5 pb-14 pt-16 min-[900px]:px-10 min-[900px]:py-14">
          <div className={cn('w-full', wide ? 'max-w-[560px]' : 'max-w-[440px]')}>
            {/* Mobile brand — compact */}
            <div className="mb-8 flex items-center gap-3 min-[900px]:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt="" className="h-11 w-11 rounded-xl bg-white object-contain p-1 shadow-card" />
              <div>
                <p className="font-heading text-base font-bold text-navy">{tr('app.name', locale)}</p>
                <p className="text-xs text-muted">{tr('app.tagline', locale)}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-card min-[480px]:p-9">
              {children}
            </div>

            <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted">
              <ArrowLeft className="h-3.5 w-3.5" weight="bold" />
              <a href="/" className="font-semibold text-blue hover:underline">{tr('auth.back_site', locale)}</a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
