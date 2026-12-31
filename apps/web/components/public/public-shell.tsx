import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n';
import { getCategories } from '@/lib/catalog-api';
import { PublicHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { CommandMenu } from '@/components/command-menu';

export async function PublicShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  // Cached 60s upstream; powers the Courses mega menu + Ctrl+K palette.
  const categories = (await getCategories()) ?? [];
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicHeader locale={locale} categories={categories} />
      <main className="flex-1 pt-16">{children}</main>
      <SiteFooter locale={locale} />
      <CommandMenu locale={locale} categories={categories} />
    </div>
  );
}
