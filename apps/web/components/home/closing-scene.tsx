import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { t, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';
import { FooterLocaleSwitch, BackToTop } from '@/components/public/footer-widgets';

const COLS: { titleKey: string; links: { href: string; key: string }[] }[] = [
  {
    titleKey: 'pub.footer_explore',
    links: [
      { href: '/courses', key: 'pub.nav_courses' },
      { href: '/teachers', key: 'pub.nav_teachers' },
      { href: '/about', key: 'pub.nav_about' },
      { href: '/contact', key: 'pub.nav_contact' },
    ],
  },
  {
    titleKey: 'pub.footer_company',
    links: [
      { href: '/terms', key: 'pub.footer_terms' },
      { href: '/privacy', key: 'pub.footer_privacy' },
      { href: '/refund-policy', key: 'pub.footer_refunds' },
    ],
  },
];

/**
 * Closing scene — the gold line ends here. Final CTA flows straight
 * into the giant wordmark, link columns, language switch, risk
 * disclaimer and copyright. Replaces the standard footer on the
 * homepage.
 */
export function ClosingScene({ locale }: { locale: Locale }) {
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* the gold line arrives here */}
        <div
          aria-hidden
          className="h-px w-full"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(220,142,6,0.15) 20%, #DC8E06 50%, rgba(220,142,6,0.15) 80%, transparent)' }}
        />

        {/* final CTA */}
        <div className="pb-10 pt-12 sm:pb-12 sm:pt-14">
          <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold/80">
            <span className="h-px w-8 bg-gold" aria-hidden />
            {t(locale, 'pub.cta_button')}
          </p>
          <h2 className="mt-5 max-w-4xl font-heading text-[clamp(2rem,min(5vw,8vh),3.6rem)] font-extrabold leading-[1] tracking-[-0.03em]">
            {t(locale, 'pub.cta_title')}
          </h2>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-md text-[15px] leading-relaxed text-white/65">{t(locale, 'pub.cta_sub')}</p>
            <Link
              href="/register"
              className="group inline-flex h-12 w-fit items-center gap-2 rounded-md bg-gold px-7 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
            >
              {t(locale, 'pub.cta_button')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
            </Link>
          </div>
        </div>

        {/* giant wordmark */}
        <div aria-hidden className="select-none border-t border-white/10 pt-8">
          <p className="bg-gradient-to-b from-white via-white/85 to-white/25 bg-clip-text text-center font-heading text-[clamp(2.2rem,min(9vw,13vh),7rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-transparent">
            {BRAND.name}
          </p>
          <p className="mt-4 text-center font-mono text-[11px] font-semibold uppercase tracking-[0.34em] text-gold">
            Learn · Trade · Earn
          </p>
        </div>

        {/* link columns + controls */}
        <div className="grid gap-8 border-t border-white/10 py-10 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
          <div>
            <Link href="/" className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt={BRAND.name} className="h-10 w-10 rounded-lg bg-white object-contain p-1" />
              <span className="font-heading text-lg font-extrabold tracking-tight">{BRAND.name}</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">{t(locale, 'pub.footer_tagline')}</p>
          </div>
          {COLS.map((col) => (
            <nav key={col.titleKey} aria-label={t(locale, col.titleKey)}>
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">
                {t(locale, col.titleKey)}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-white/70 transition-colors hover:text-gold"
                    >
                      {t(locale, l.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="flex flex-col items-start gap-5 sm:items-end">
            <FooterLocaleSwitch locale={locale} />
            <BackToTop label={t(locale, 'pub.back_to_top')} />
          </div>
        </div>

        {/* risk disclaimer */}
        <div className="rounded-t-lg border border-b-0 border-gold/25 bg-gold/8 px-5 py-5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
            {t(locale, 'pub.footer_risk')}
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-white/60">{t(locale, 'pub.risk_disclaimer')}</p>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {BRAND.name}. {t(locale, 'pub.footer_rights')}</p>
          <p>{t(locale, 'pub.footer_made')}</p>
        </div>
      </div>
    </footer>
  );
}
