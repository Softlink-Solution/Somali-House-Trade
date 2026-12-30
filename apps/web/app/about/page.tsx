import type { Metadata } from 'next';
import Image from 'next/image';
import { Target, Handshake, CurrencyDollar, Translate } from '@phosphor-icons/react/dist/ssr';
import type { Icon } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { pageLocale } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';

export const metadata: Metadata = { title: 'About' };

const VALUES: { icon: Icon; t: string; d: string }[] = [
  { icon: Target, t: 'pub.about_v1_t', d: 'pub.about_v1_d' },
  { icon: Handshake, t: 'pub.about_v2_t', d: 'pub.about_v2_d' },
  { icon: CurrencyDollar, t: 'pub.about_v3_t', d: 'pub.about_v3_d' },
  { icon: Translate, t: 'pub.about_v4_t', d: 'pub.about_v4_d' },
];

export default async function AboutPage() {
  const locale = (await pageLocale()) as Locale;
  return (
    <PublicShell locale={locale}>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 90% at 10% 0%, rgba(1,120,215,0.5), transparent 60%), radial-gradient(40% 80% at 90% 100%, rgba(220,142,6,0.3), transparent 60%)' }} />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 min-[768px]:px-6 min-[768px]:pt-20">
          <h1 className="max-w-3xl font-heading text-3xl font-extrabold leading-tight tracking-tight min-[768px]:text-[44px] min-[768px]:leading-[1.1]">
            {t(locale, 'pub.about_title')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">{t(locale, 'pub.about_p3')}</p>
        </div>
        <svg className="relative block w-full text-surface" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden>
          <path d="M0,20 C240,40 480,0 720,20 C960,40 1200,0 1440,20 L1440,40 L0,40 Z" fill="currentColor" />
        </svg>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-14 min-[768px]:px-6">
        <div className="mb-10 overflow-hidden rounded-(--radius-card) border border-border shadow-card">
          <Image src="/img/banner/about.webp" alt={t(locale, 'img.alt_about')} width={1200} height={675} className="h-auto w-full" />
        </div>
        <div className="grid grid-cols-1 gap-10 min-[1024px]:grid-cols-[1.2fr_1fr]">
          <div className="space-y-5">
            <p className="text-[15px] leading-relaxed text-muted">{t(locale, 'pub.about_p1')}</p>
            <p className="text-[15px] leading-relaxed text-muted">{t(locale, 'pub.about_p2')}</p>
          </div>
          <div className="rounded-(--radius-card) border border-border bg-card p-6 shadow-card">
            <h2 className="font-heading text-lg font-bold text-ink">{t(locale, 'pub.about_values_t')}</h2>
            <ul className="mt-4 space-y-4">
              {VALUES.map((v) => (
                <li key={v.t} className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tint-blue text-blue">
                    <v.icon className="h-5 w-5" weight="duotone" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{t(locale, v.t)}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{t(locale, v.d)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center gap-4 rounded-(--radius-card) bg-navy px-6 py-12 text-center text-white shadow-menu min-[768px]:px-12">
          <div className="relative mb-2 w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15">
            <Image src="/img/banner/cta.webp" alt={t(locale, 'img.alt_cta')} width={1200} height={675} className="h-auto w-full" />
          </div>
          <h2 className="font-heading text-2xl font-bold min-[768px]:text-3xl">{t(locale, 'pub.hero_cta_start')}</h2>
          <Link
            href="/register"
            className="inline-flex h-12 items-center gap-2 rounded-(--radius-pill) bg-gold px-7 text-[15px] font-bold text-navy transition-all hover:brightness-110"
          >
            {t(locale, 'pub.get_started')} <ArrowRight className="h-4 w-4" weight="bold" />
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
