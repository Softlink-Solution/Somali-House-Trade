import { cookies } from 'next/headers';
import { t, type Locale } from '@/lib/i18n';
import { PublicShell } from './public-shell';

async function readLocale(): Promise<Locale> {
  const store = await cookies();
  return store.get('sth_locale')?.value === 'so' ? 'so' : 'en';
}

/** Static content page (legal, policies) with the branded header band. */
export async function InfoPage({
  titleKey,
  paragraphKeys,
}: {
  titleKey: string;
  paragraphKeys: string[];
}) {
  const locale = await readLocale();
  return (
    <PublicShell locale={locale}>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 90% at 10% 0%, rgba(1,120,215,0.5), transparent 60%), radial-gradient(40% 80% at 90% 100%, rgba(220,142,6,0.3), transparent 60%)' }} />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 min-[768px]:px-6 min-[768px]:pt-16">
          <h1 className="max-w-3xl font-heading text-3xl font-extrabold leading-tight tracking-tight min-[768px]:text-4xl">
            {t(locale, titleKey)}
          </h1>
        </div>
        <svg className="relative block w-full text-surface" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden>
          <path d="M0,20 C240,40 480,0 720,20 C960,40 1200,0 1440,20 L1440,40 L0,40 Z" fill="currentColor" />
        </svg>
      </section>
      <div className="mx-auto max-w-3xl px-4 py-12 min-[768px]:px-6">
        <div className="space-y-5 rounded-(--radius-card) border border-border bg-card p-6 shadow-card min-[768px]:p-8">
          {paragraphKeys.map((k) => (
            <p key={k} className="text-[15px] leading-relaxed text-muted">{t(locale, k)}</p>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
