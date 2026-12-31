'use client';

import { useRouter } from 'next/navigation';
import { ArrowUp } from '@phosphor-icons/react';
import { setLocale, type Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function FooterLocaleSwitch({ locale }: { locale: Locale }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-white/50">Language</span>
      <div className="flex rounded-xl border border-white/20 p-0.5" role="group" aria-label="Language">
        {(['en', 'so'] as const).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => { setLocale(l); router.refresh(); }}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-bold uppercase transition-colors',
              locale === l ? 'bg-white text-navy' : 'text-white/60 hover:bg-white/10',
            )}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="group inline-flex items-center gap-2 text-sm font-semibold text-white/60 transition-colors hover:text-white"
    >
      {label}
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 transition-all group-hover:-translate-y-0.5 group-hover:border-gold group-hover:text-gold">
        <ArrowUp className="h-4 w-4" weight="bold" />
      </span>
    </button>
  );
}
