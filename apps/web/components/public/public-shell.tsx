import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n';
import { PublicHeader } from './site-header';
import { SiteFooter } from './site-footer';

export async function PublicShell({
  locale,
  children,
  footer,
}: {
  locale: Locale;
  children: ReactNode;
  /** Replaces the standard footer (e.g. the homepage closing scene). */
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicHeader locale={locale} />
      <main className="flex-1 pt-[72px]">{children}</main>
      {footer ?? <SiteFooter locale={locale} />}
    </div>
  );
}
