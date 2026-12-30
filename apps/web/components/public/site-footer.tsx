import Link from 'next/link';
import { t, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';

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
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 min-[768px]:grid-cols-[2fr_1fr_1fr] min-[768px]:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/emblem.png" alt={BRAND.name} className="h-10 w-10 rounded-lg bg-white object-contain p-1" />
            <span className="font-heading text-lg font-bold">{BRAND.name}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            {t(locale, 'pub.footer_tagline')}
          </p>
        </div>
        {COLS.map((col) => (
          <div key={col.titleKey}>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white/60">
              {t(locale, col.titleKey)}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-white/80 transition-colors hover:text-white">
                    {t(locale, l.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 pt-5 text-[11px] leading-relaxed text-white/50 min-[768px]:px-6">
          {t(locale, 'pub.risk_disclaimer')}
        </p>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/60 min-[768px]:flex-row min-[768px]:px-6">
          <p>© {new Date().getFullYear()} {BRAND.name}. {t(locale, 'pub.footer_rights')}</p>
          <p>{t(locale, 'pub.footer_made')}</p>
        </div>
      </div>
    </footer>
  );
}
