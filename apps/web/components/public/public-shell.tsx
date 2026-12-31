import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n';
import { getCategories, getTeachers } from '@/lib/catalog-api';
import { PublicHeader, type HeaderNavData } from './site-header';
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
  const [categories, teachers] = await Promise.all([getCategories(), getTeachers()]);
  const nav: HeaderNavData = {
    categories: (categories ?? []).map((c) => ({ slug: c.slug, name: c.name })),
    teachers: (teachers ?? []).map((t) => ({ id: t.id, name: t.name })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <PublicHeader locale={locale} nav={nav} />
      <main className="flex-1 pt-[72px]">{children}</main>
      {footer ?? <SiteFooter locale={locale} />}
    </div>
  );
}
