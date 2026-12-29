'use client';

import { Check } from 'lucide-react';
import { tr, LOCALES, type Locale } from '@/lib/i18n';
import { setLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** Shared classes for auth-page controls (spec §7: 44px inputs, navy button). */
export const AUTH_INPUT =
  'mt-1.5 h-11 w-full rounded-lg border border-border bg-card px-3 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-blue focus:ring-2 focus:ring-blue/20';
export const AUTH_LABEL = 'block text-sm font-medium text-ink';
export const AUTH_BUTTON =
  'flex h-11 w-full items-center justify-center rounded-lg bg-navy text-[15px] font-semibold text-white transition hover:bg-navy/90 disabled:opacity-50';
export const AUTH_SOCIAL =
  'flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-border bg-card text-[15px] font-medium text-ink transition hover:bg-shell';
export const AUTH_LINK = 'font-semibold text-blue hover:underline';

const BENEFITS = ['auth.benefit1', 'auth.benefit2', 'auth.benefit3'] as const;

/**
 * Auth page shell (UI spec §7): white page, two halves on desktop —
 * navy brand panel left, form (max 400px) right. Mobile: form only
 * with the logo above. Includes the EN/SO language switch.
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
    <main className="relative min-h-screen bg-white text-ink">
      {/* Language switch — top right on every size */}
      <div className="absolute right-4 top-4 z-10 flex items-center rounded-lg border border-border bg-card p-0.5 text-xs">
        {LOCALES.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => switchLocale(l)}
            className={cn(
              'rounded-md px-2.5 py-1.5 uppercase',
              locale === l ? 'bg-navy text-white' : 'text-muted hover:bg-shell',
            )}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mx-auto flex min-h-screen w-full max-w-[1200px]">
        {/* Navy brand panel — desktop only */}
        <aside className="hidden min-[768px]:flex w-1/2 flex-col justify-center bg-navy px-10 py-12 text-white lg:px-16">
          <div className="inline-flex w-fit rounded-2xl bg-white p-3 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo.png" alt="Somali Trade House" className="h-14 w-auto" />
          </div>
          <h2 className="mt-8 font-heading text-3xl font-bold leading-tight">{tr('app.name', locale)}</h2>
          <p className="mt-2 text-base text-white/70">{tr('app.tagline', locale)}</p>
          <ul className="mt-10 space-y-5">
            {BENEFITS.map((k) => (
              <li key={k} className="flex items-center gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Check className="h-4.5 w-4.5 text-blue-light" />
                </span>
                <span className="text-[15px] leading-snug text-white/90">{tr(k, locale)}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Form side */}
        <section className="flex w-full min-[768px]:w-1/2 items-center justify-center px-5 pb-12 pt-14 min-[768px]:p-10">
          <div className={cn('w-full', wide ? 'max-w-[520px]' : 'max-w-[400px]')}>
            {/* Mobile logo — form only with logo above */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.png"
              alt="Somali Trade House"
              className="mb-8 h-12 w-auto min-[768px]:hidden"
            />
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
