import Link from 'next/link';
import { t, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';
import { FooterLocaleSwitch, BackToTop } from './footer-widgets';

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

export function SiteFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      {/* top glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(1,120,215,0.6), rgba(220,142,6,0.5), transparent)' }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-blue/15 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-16 min-[768px]:px-6">
        <div className="grid gap-12 min-[768px]:grid-cols-[1.4fr_1fr_1fr_auto]">
          {/* brand block */}
          <div>
            <Link href="/" className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt={BRAND.name} className="h-12 w-12 rounded-xl bg-white object-contain p-1" />
              <span className="leading-tight">
                <span className="block font-heading text-xl font-extrabold tracking-tight">{BRAND.name}</span>
                <span className="block text-xs font-semibold text-gold">Learn · Trade · Earn</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">{t(locale, 'pub.footer_tagline')}</p>
            <div className="mt-6">
              <FooterLocaleSwitch locale={locale} />
            </div>
          </div>

          {COLS.map((col) => (
            <nav key={col.titleKey} aria-label={t(locale, col.titleKey)}>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">{t(locale, col.titleKey)}</h3>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="group inline-flex items-center gap-1.5 text-sm text-white/75 transition-colors hover:text-white">
                      <span className="h-px w-0 bg-gold transition-all duration-200 group-hover:w-3" aria-hidden />
                      {t(locale, l.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="flex flex-col items-start gap-4 min-[768px]:items-end">
            <BackToTop label={t(locale, 'pub.back_to_top')} />
          </div>
        </div>

        {/* risk disclaimer */}
        <div className="mt-14 rounded-2xl border border-gold/25 bg-gold/8 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{t(locale, 'pub.footer_risk')}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-white/60">{t(locale, 'pub.risk_disclaimer')}</p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 min-[768px]:flex-row">
          <p>© {new Date().getFullYear()} {BRAND.name}. {t(locale, 'pub.footer_rights')}</p>
          <p>{t(locale, 'pub.footer_made')}</p>
        </div>
      </div>
    </footer>
  );
}
