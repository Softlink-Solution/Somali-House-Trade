import Link from 'next/link';
import { DeviceMobile } from '@phosphor-icons/react/dist/ssr';
import { t, type Locale } from '@/lib/i18n';
import { Reveal } from './motion';

const PAY_METHODS = ['Zaad', 'eDahab', 'M-Pesa', 'Binance Pay'];

export function Payments({ locale }: { locale: Locale }) {
  return (
    <section className="border-y border-border bg-card py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 min-[768px]:px-6">
        <Reveal className="flex flex-wrap items-center justify-center gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t(locale, 'pub.payments_title')}</p>
          <span className="rounded-(--radius-pill) border border-gold/40 bg-tint-gold px-3 py-1 text-[11px] font-bold text-gold-text">
            {t(locale, 'pub.coming_soon')}
          </span>
        </Reveal>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {PAY_METHODS.map((m) => (
            <span
              key={m}
              className="flex items-center gap-2 rounded-(--radius-pill) border border-border bg-surface px-5 py-2.5 text-sm font-bold text-ink shadow-card"
            >
              <DeviceMobile className="h-4 w-4 text-blue" weight="duotone" />
              {m}
            </span>
          ))}
        </div>
        <Reveal delay={0.1}>
          <Link href="/register" className="text-sm font-bold text-blue hover:underline">
            {t(locale, 'pub.hero_cta_start')}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
