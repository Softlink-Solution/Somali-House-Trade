'use client';

import { AppShell } from '@/components/app-shell';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { useEffect, useState } from 'react';

export interface Section {
  id: string;
  titleKey: string;
}

/** Shared scaffold for the non-admin role dashboard shells (placeholder sections
 * until each role's dashboard is built per the UI spec). */
export function RoleHome({
  titleKey,
  sections,
}: {
  titleKey: string;
  sections: Section[];
}) {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <AppShell titleKey={titleKey}>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((s) => (
          <Card key={s.id} id={s.id} className="scroll-mt-24 rounded-[14px] border-border bg-card shadow-card">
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
