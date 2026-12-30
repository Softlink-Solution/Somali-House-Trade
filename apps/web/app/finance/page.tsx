'use client';

import { useEffect, useState } from 'react';
import { LifeBuoy, Receipt, Settings, ShieldCheck } from 'lucide-react';
import { AppShell, usePeriod } from '@/components/app-shell';
import { FadeUp, KPI_SPAN, RoleGrid, SampleBadge } from '@/components/role-dashboard';
import { KpiCard } from '@/components/widgets/kpi-card';
import { RevenueChart } from '@/components/widgets/revenue-chart';
import { GatewayTable } from '@/components/widgets/gateway-table';
import { RevenueGauge } from '@/components/widgets/revenue-gauge';
import { CollectionRing } from '@/components/widgets/collection-ring';
import { TransactionsTable } from '@/components/widgets/transactions-table';
import { QuickActions } from '@/components/widgets/quick-actions';
import { financeKpis, revenueSeries, collection, gauge, USE_SAMPLE_DATA } from '@/lib/sample-data';
import { tr, readLocale, type Locale } from '@/lib/i18n';

const FINANCE_ACTIONS = [
  { icon: Settings, labelKey: 'quick.gateways', href: '/finance#gateways' },
  { icon: Receipt, labelKey: 'tx.title', href: '/finance#transactions' },
  { icon: LifeBuoy, labelKey: 'pub.nav_contact', href: '/contact' },
  { icon: ShieldCheck, labelKey: 'nav.security', href: '/security' },
];

function FinanceGrid() {
  const [locale, setLocale] = useState<Locale>('en');
  const { period, from, to } = usePeriod();
  useEffect(() => setLocale(readLocale()), []);

  return (
    <RoleGrid>
      {/* Row 1-2: KPIs 1-9, transactions 10-12 spanning both rows */}
      {financeKpis(period).map((k, i) => (
        <FadeUp key={k.id} index={i} className={KPI_SPAN}>
          <KpiCard kpi={k} dot={i} />
        </FadeUp>
      ))}
      <FadeUp index={3} id="transactions" className="col-span-12 min-w-0 min-[1280px]:col-span-3 min-[1280px]:row-span-2">
        <TransactionsTable title={tr('tx.title', locale)} />
      </FadeUp>

      {/* Row 2: revenue bars + gateway table inside cols 1-9 */}
      <FadeUp index={4} id="gateways" className="col-span-12 min-w-0 min-[1280px]:col-span-9">
        <div className="grid h-full grid-cols-1 gap-2 min-[768px]:grid-cols-2">
          <RevenueChart data={revenueSeries(period, from, to)} period={period} title={tr('widget.revenue', locale)} />
          <GatewayTable period={period} title={tr('widget.gateways', locale)} />
        </div>
      </FadeUp>

      {/* Row 3: gauge / collection / quick actions */}
      <FadeUp index={5} className="col-span-12 min-w-0 min-[768px]:col-span-6 min-[1280px]:col-span-3">
        <RevenueGauge data={gauge(period)} title={tr('widget.revenue_sources', locale)} />
      </FadeUp>
      <FadeUp index={6} className="col-span-12 min-w-0 min-[768px]:col-span-6 min-[1280px]:col-span-5">
        <CollectionRing data={collection(period)} title={tr('widget.collection', locale)} />
      </FadeUp>
      <FadeUp index={7} className="col-span-12 min-w-0 min-[1280px]:col-span-4">
        <QuickActions title={tr('quick.title', locale)} actions={FINANCE_ACTIONS} />
      </FadeUp>
    </RoleGrid>
  );
}

export default function FinancePage() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <AppShell
      titleKey="page.finance"
      headerExtra={USE_SAMPLE_DATA ? <SampleBadge /> : undefined}
    >
      <FinanceGrid />
    </AppShell>
  );
}
