import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n';
import { getCategories } from '@/lib/catalog-api';
import { PublicHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { CommandMenu } from '@/components/command-menu';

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
  // Cached 60s upstream; powers the Ctrl+K palette.
  const categories = (await getCategories()) ?? [];
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicHeader locale={locale} />
      <main className="flex-1 pt-16">{children}</main>
      {footer ?? <SiteFooter locale={locale} />}
      <CommandMenu locale={locale} categories={categories} />
    </div>
  );
}
