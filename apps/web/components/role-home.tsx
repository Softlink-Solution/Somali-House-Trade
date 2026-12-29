'use client';

import { AppShell, type NavItem } from '@/components/app-shell';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { useEffect, useState } from 'react';

export interface Section {
  id: string;
  titleKey: string;
}

/** Shared scaffold for the six role dashboard shells. */
export function RoleHome({
  titleKey,
  nav,
  sections,
}: {
  titleKey: string;
  nav: NavItem[];
  sections: Section[];
}) {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <AppShell titleKey={titleKey} nav={nav}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((s) => (
          <Card key={s.id} id={s.id} className="scroll-mt-24">
            <CardHeader>
              <CardTitle>{tr(s.titleKey, locale)}</CardTitle>
              <CardDescription>{tr('section.coming_soon', locale)}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
