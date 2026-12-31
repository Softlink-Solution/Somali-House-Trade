import Link from 'next/link';
import { t, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';
import { FooterLocaleSwitch, BackToTop } from './footer-widgets';

const QUICK: { href: string; key: string }[] = [
  { href: '/', key: 'nav.home' },
  { href: '/courses', key: 'pub.nav_courses' },
  { href: '/teachers', key: 'pub.nav_teachers' },
  { href: '/about', key: 'pub.nav_about' },
  { href: '/contact', key: 'pub.nav_contact' },
];

const SUPPORT: { href: string; key: string }[] = [
  { href: '/support', key: 'pub.help_center' },
  { href: '/contact', key: 'pub.contact_us' },
  { href: '/refund-policy', key: 'pub.footer_refunds' },
];

/** Faint dotted world map — decorative only. */
function WorldMap() {
  const dots: [number, number][] = [];
  // deterministic pseudo-random dot grid suggesting continents
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 140; i++) {
    dots.push([rnd() * 300, rnd() * 150]);
  }
  return (
    <svg viewBox="0 0 300 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 7 === 0 ? 1.6 : 1.1} fill="#F20D25" opacity={i % 5 === 0 ? 0.5 : 0.28} />
      ))}
    </svg>
  );
}

export function SiteFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="relative overflow-hidden bg-coal text-white">
      {/* faint world map decoration on the right */}
      <div className="pointer-events-none absolute -right-16 top-8 hidden h-[300px] w-[560px] opacity-[0.5] min-[1100px]:block" aria-hidden>
        <WorldMap />
      </div>
      <div className="pointer-events-none absolute -left-24 bottom-0 h-56 w-56 rounded-full bg-brand/10 blur-3xl" aria-hidden />

      <div className="relative mx-auto max-w-[1240px] px-5 pb-8 pt-14 sm:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
          {/* brand column */}
          <div>
            <Link href="/" className="flex w-fit items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt="" className="h-11 w-11 rounded-lg object-contain" />
              <span className="leading-tight">
                <span className="block font-heading text-lg font-extrabold tracking-tight">{BRAND.name}</span>
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-brand-bright">
                  Learn · Trade · Earn
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-[280px] text-[13px] leading-relaxed text-mute-dark">{t(locale, 'pub.footer_tagline')}</p>
            <div className="mt-6">
              <FooterLocaleSwitch locale={locale} />
            </div>
          </div>

          {/* quick links */}
          <nav aria-label={t(locale, 'pub.footer_quick')}>
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-mute-dark/70">
              {t(locale, 'pub.footer_quick')}
            </h3>
            <ul className="mt-5 space-y-3">
              {QUICK.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-mute-dark transition-colors hover:text-white"
                  >
                    <span className="h-px w-0 bg-brand transition-all duration-200 group-hover:w-3" aria-hidden />
                    {t(locale, l.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* support */}
          <nav aria-label={t(locale, 'pub.zone_support')}>
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-mute-dark/70">
              {t(locale, 'pub.zone_support')}
            </h3>
            <ul className="mt-5 space-y-3">
              {SUPPORT.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-mute-dark transition-colors hover:text-white"
                  >
                    <span className="h-px w-0 bg-brand transition-all duration-200 group-hover:w-3" aria-hidden />
                    {t(locale, l.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-start">
            <BackToTop label={t(locale, 'pub.back_to_top')} />
          </div>
        </div>

        {/* risk disclaimer */}
        <div className="mt-12 rounded-2xl border border-brand/25 bg-brand/[0.07] p-5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-brand-bright">
            {t(locale, 'pub.footer_risk')}
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-mute-dark">{t(locale, 'pub.risk_disclaimer')}</p>
        </div>

        {/* legal row */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-mute-dark/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. {t(locale, 'pub.footer_rights')}
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="transition-colors hover:text-white">{t(locale, 'pub.footer_privacy')}</Link>
            <Link href="/terms" className="transition-colors hover:text-white">{t(locale, 'pub.footer_terms')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
