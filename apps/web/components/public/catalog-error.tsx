import Link from 'next/link';
import { CloudOff } from 'lucide-react';
import { t, type Locale } from '@/lib/i18n';

/** Shown when the catalogue API is unreachable — distinct from a real 404. */
export function CatalogError({ locale, backHref }: { locale: Locale; backHref: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-shell text-muted">
        <CloudOff className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-heading text-xl font-bold text-ink">{t(locale, 'pub.load_error_title')}</h1>
      <p className="mt-2 text-sm text-muted">{t(locale, 'pub.load_error_body')}</p>
      <div className="mt-6 flex gap-3">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href=""
          className="rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue/90"
        >
          {t(locale, 'common.retry')}
        </a>
        <Link href={backHref} className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-ink hover:bg-shell">
          {t(locale, 'pub.back_to_courses')}
        </Link>
      </div>
    </div>
  );
}
