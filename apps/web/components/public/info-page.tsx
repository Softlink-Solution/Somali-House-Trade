import { cookies } from 'next/headers';
import { t, type Locale } from '@/lib/i18n';
import { PublicShell } from './public-shell';

async function readLocale(): Promise<Locale> {
  const store = await cookies();
  return store.get('sth_locale')?.value === 'so' ? 'so' : 'en';
}

/** Simple static content page (about, contact, legal). */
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
      <div className="mx-auto max-w-3xl px-4 py-14 min-[768px]:px-6">
        <h1 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, titleKey)}</h1>
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted">
          {paragraphKeys.map((k) => (
            <p key={k}>{t(locale, k)}</p>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
