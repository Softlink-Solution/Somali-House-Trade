'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { FadeUp, KPI_SPAN, RoleGrid, SampleBadge } from '@/components/role-dashboard';
import { KpiCard } from '@/components/widgets/kpi-card';
import { SupportQueue } from '@/components/widgets/support-queue';
import { VolumeChart } from '@/components/widgets/volume-chart';
import { CannedReplies } from '@/components/widgets/canned-replies';
import { supportKpis, USE_SAMPLE_DATA } from '@/lib/sample-data';
import { tr, readLocale, type Locale } from '@/lib/i18n';

function SupportGrid() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <RoleGrid>
      {/* Row 1-2: KPIs 1-9, canned replies 10-12 spanning both rows */}
      {supportKpis().map((k, i) => (
        <FadeUp key={k.id} index={i} className={KPI_SPAN}>
          <KpiCard kpi={k} dot={i} />
        </FadeUp>
      ))}
      <FadeUp index={3} className="col-span-12 min-w-0 min-[1280px]:col-span-3 min-[1280px]:row-span-2">
        <CannedReplies title={tr('widget.canned', locale)} />
      </FadeUp>

      {/* Row 2: volume chart inside cols 1-9 (10-12 held by canned replies) */}
      <FadeUp index={4} className="col-span-12 min-w-0 min-[1280px]:col-span-9">
        <VolumeChart title={tr('widget.volume', locale)} />
      </FadeUp>

      {/* Row 3: queue table full width */}
      <FadeUp index={5} className="col-span-12 min-w-0">
        <SupportQueue title={tr('widget.queue', locale)} />
      </FadeUp>
    </RoleGrid>
  );
}

export default function SupportPage() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <AppShell
      titleKey="page.support"
      headerExtra={USE_SAMPLE_DATA ? <SampleBadge /> : undefined}
    >
      <SupportGrid />
    </AppShell>
  );
}
