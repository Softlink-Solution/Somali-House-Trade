'use client';

import { t, type Locale } from '@/lib/i18n';
import {
  ArrowLeft,
  ArrowRight,
  Certificate,
  Clock,
  GraduationCap,
  Translate,
  VideoCamera,
} from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';

const ICONS: Icon[] = [GraduationCap, VideoCamera, Clock, Certificate, Translate];

/** Red eyebrow: short red line + arrowhead on both sides of the label. */
function Eyebrow({ children }: { children: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5" aria-hidden={false}>
      <span className="flex items-center gap-1.5">
        <span className="h-px w-7 bg-brand" />
        <ArrowLeft className="h-3 w-3 text-brand" weight="bold" />
      </span>
      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-brand">{children}</span>
      <span className="flex items-center gap-1.5">
        <ArrowRight className="h-3 w-3 text-brand" weight="bold" />
        <span className="h-px w-7 bg-brand" />
      </span>
    </div>
  );
}

/**
 * Academy benefits — five true-feature cards (no invented claims):
 * expert-led courses, video lessons, self-paced progress, certificate
 * on completion + exam, Somali & English.
 */
export function Benefits({ locale }: { locale: Locale }) {
  return (
    <section className="bg-mist px-5 py-12 text-ink-dark sm:px-8 sm:py-16">
      <div className="mx-auto max-w-[1240px]">
        <Eyebrow>{t(locale, 'pub.ben_eyebrow')}</Eyebrow>
        <h2 className="mt-4 text-center font-heading text-[clamp(1.7rem,min(3.4vw,5.4vh),2.5rem)] font-extrabold tracking-tight">
          {t(locale, 'pub.ben_title')}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-[15px] leading-relaxed text-muted">{t(locale, 'pub.ben_sub')}</p>

        <div className="mt-10 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {ICONS.map((IconCmp, i) => (
            <article
              key={i}
              className="flex flex-col items-center rounded-2xl border border-line bg-white px-5 py-6 text-center shadow-lift"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <IconCmp className="h-6 w-6" weight="duotone" />
              </span>
              <h3 className="mt-4 font-heading text-[15px] font-bold leading-snug">{t(locale, `pub.ben_${i + 1}_t`)}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{t(locale, `pub.ben_${i + 1}_d`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
