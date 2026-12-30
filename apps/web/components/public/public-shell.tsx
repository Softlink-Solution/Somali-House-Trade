import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n';
import { PublicHeader } from './site-header';
import { SiteFooter } from './site-footer';

export function PublicShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicHeader locale={locale} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} />
    </div>
  );
}
