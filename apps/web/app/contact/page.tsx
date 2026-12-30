import type { Metadata } from 'next';
import { EnvelopeSimple, Clock, Question } from '@phosphor-icons/react/dist/ssr';
import { pageLocale } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { t } from '@/lib/i18n';
import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';

export const metadata: Metadata = { title: 'Contact' };

export default async function ContactPage() {
  const locale = await pageLocale();
  return (
    <PublicShell locale={locale}>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 90% at 10% 0%, rgba(1,120,215,0.5), transparent 60%), radial-gradient(40% 80% at 90% 100%, rgba(220,142,6,0.3), transparent 60%)' }} />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 min-[768px]:px-6 min-[768px]:pt-20">
          <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight min-[768px]:text-[44px]">{t(locale, 'pub.contact_title')}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">{t(locale, 'pub.contact_sub')}</p>
        </div>
        <svg className="relative block w-full text-surface" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden>
          <path d="M0,20 C240,40 480,0 720,20 C960,40 1200,0 1440,20 L1440,40 L0,40 Z" fill="currentColor" />
        </svg>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-14 min-[768px]:px-6">
        <div className="grid grid-cols-1 gap-5 min-[640px]:grid-cols-2">
          <a
            href="mailto:hello@somali.softlinksolution.org"
            className="group rounded-(--radius-card) border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-menu"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tint-blue text-blue transition-transform group-hover:scale-110">
              <EnvelopeSimple className="h-6 w-6" weight="duotone" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-ink">{t(locale, 'pub.contact_email')}</h2>
            <p className="mt-1 break-all text-sm font-semibold text-blue">hello@somali.softlinksolution.org</p>
          </a>
          <div className="rounded-(--radius-card) border border-border bg-card p-6 shadow-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tint-gold text-gold-text">
              <Clock className="h-6 w-6" weight="duotone" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-ink">{t(locale, 'pub.contact_hours')}</h2>
            <p className="mt-1 text-sm text-muted">{t(locale, 'pub.contact_response')}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-3 rounded-(--radius-card) bg-surface px-6 py-8 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tint-blue text-blue">
            <Question className="h-5.5 w-5.5" weight="duotone" />
          </span>
          <p className="max-w-md text-sm text-muted">{t(locale, 'pub.buy_note')}</p>
          <Link href="/courses" className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-blue hover:underline">
            {t(locale, 'pub.view_courses')} <ArrowRight className="h-4 w-4" weight="bold" />
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
