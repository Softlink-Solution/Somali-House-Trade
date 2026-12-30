'use client';

import { motion, useReducedMotion } from 'motion/react';
import { AppShell, usePeriod, useShellUser } from '@/components/app-shell';
import { Badge } from '@/components/ui/badge';
import { KpiCard } from '@/components/widgets/kpi-card';
import { RevenueChart } from '@/components/widgets/revenue-chart';
import { PerformanceChart } from '@/components/widgets/performance-chart';
import { CollectionRing } from '@/components/widgets/collection-ring';
import { GatewayTable } from '@/components/widgets/gateway-table';
import { RevenueGauge } from '@/components/widgets/revenue-gauge';
import { InsightsPanel } from '@/components/widgets/insights';
import { TransactionsTable } from '@/components/widgets/transactions-table';
import { ApprovalsTable } from '@/components/widgets/approvals-table';
import { QuickActions } from '@/components/widgets/quick-actions';
import { ActivityFeed } from '@/components/widgets/activity-feed';
import {
  kpis,
  adminKpis,
  revenueSeries,
  collection,
  gauge,
  INSIGHTS,
  USE_SAMPLE_DATA,
} from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';

function FadeUp({
  children,
  index,
  className,
}: {
  children: React.ReactNode;
  index: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={cn('h-full', className)}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: reduce ? 0 : index * 0.04, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

const KPI_SPAN = 'col-span-12 min-w-0 min-[768px]:col-span-4 min-[1280px]:col-span-3';
const TX_SPAN = 'col-span-12 min-w-0';
const APPR_SPAN = 'col-span-12 min-w-0 min-[768px]:col-span-8 min-[1280px]:col-span-10';
const QA_SPAN = 'col-span-12 min-w-0 min-[768px]:col-span-4 min-[1280px]:col-span-2';

/** Rendered as a child of AppShell so it sits inside the shell's contexts. */
function AdminGrid() {
  const [locale, setLocale] = useState<Locale>('en');
  const { period, from, to } = usePeriod();
  const user = useShellUser();
  // Spec §6: ADMIN sees no money data — financial widgets are SUPER_ADMIN only.
  const isSuper = user?.role === 'SUPER_ADMIN';
  const insights = isSuper ? INSIGHTS : INSIGHTS.filter((i) => i.id !== 'revenue');
  useEffect(() => setLocale(readLocale()), []);

  const revenue = revenueSeries(period, from, to);
  const coll = collection(period);
  const gg = gauge(period);

  // ADMIN (not SUPER_ADMIN): spec §6 — no money data, admin KPIs + activity.
  if (!isSuper) {
    return (
      <div className="grid grid-cols-12 gap-2">
        {adminKpis().map((k, i) => (
          <FadeUp key={k.id} index={i} className={KPI_SPAN}>
            <KpiCard kpi={k} dot={i} />
          </FadeUp>
        ))}
        <FadeUp index={3} className="col-span-12 min-w-0 min-[1280px]:col-span-3 min-[1280px]:row-span-2">
          <InsightsPanel items={insights} />
        </FadeUp>
        <FadeUp index={4} className="col-span-12 min-w-0 min-[1280px]:col-span-9">
          <div className="grid h-full grid-cols-1 gap-2 min-[768px]:grid-cols-2">
            <PerformanceChart title={tr('widget.performance', locale)} />
            <ApprovalsTable title={tr('appr.title', locale)} />
          </div>
        </FadeUp>
        <FadeUp index={6} className="col-span-12 min-w-0 min-[1280px]:col-span-8">
          <ActivityFeed title={tr('widget.activity', locale)} />
        </FadeUp>
        <FadeUp index={7} className="col-span-12 min-w-0 min-[1280px]:col-span-4">
          <QuickActions />
        </FadeUp>      </div>
    );
  }

  return (
    /* 12-col grid — spec §4. minmax(0,1fr) via grid-cols-12; min-w-0 on items. */
    <div className="grid grid-cols-12 gap-2">
      {/* Row 1: KPIs 1-3 / 4-6 / 7-9, Insights 10-12 spanning rows 1-2 */}
      {kpis().map((k, i) => (
        <FadeUp key={k.id} index={i} className={KPI_SPAN}>
          <KpiCard kpi={k} dot={i} />
        </FadeUp>
      ))}
      <FadeUp index={3} className="col-span-12 min-w-0 min-[1280px]:col-span-3 min-[1280px]:row-span-2">
        <InsightsPanel items={insights} />
      </FadeUp>

      {/* Row 2: revenue + performance inside columns 1-9 (nested 2-col) */}
      <FadeUp index={4} className="col-span-12 min-w-0 min-[1280px]:col-span-9">
        <div className={isSuper ? 'grid h-full grid-cols-1 gap-2 min-[768px]:grid-cols-2' : 'grid h-full grid-cols-1 gap-2'}>
          {isSuper && <RevenueChart data={revenue} period={period} title={tr('widget.revenue', locale)} />}
          <PerformanceChart title={tr('widget.performance', locale)} />
        </div>
      </FadeUp>

      {/* Row 3: collection 1-3, gateways 4-9, gauge 10-12 — SUPER_ADMIN only (money data) */}
      {isSuper && (
        <>
          <FadeUp index={5} className="col-span-12 min-w-0 min-[768px]:col-span-6 min-[1280px]:col-span-3">
            <CollectionRing data={coll} title={tr('widget.collection', locale)} />
          </FadeUp>
          <FadeUp index={6} className="col-span-12 min-w-0 min-[768px]:col-span-6 min-[1280px]:col-span-6">
            <GatewayTable period={period} title={tr('widget.gateways', locale)} />
          </FadeUp>
          <FadeUp index={7} className="col-span-12 min-w-0 min-[768px]:col-span-6 min-[1280px]:col-span-3">
            <RevenueGauge data={gg} title={tr('widget.revenue_sources', locale)} />
          </FadeUp>
        </>
      )}

      {/* Row 4: tables get full width; approvals + quick actions share a row */}
      {isSuper && (
        <FadeUp index={8} className={TX_SPAN}>
          <TransactionsTable title={tr('tx.title', locale)} />
        </FadeUp>
      )}
      <FadeUp index={9} className={APPR_SPAN}>
        <ApprovalsTable title={tr('appr.title', locale)} />
      </FadeUp>
      <FadeUp index={10} className={QA_SPAN}>
        <QuickActions />
      </FadeUp>
    </div>
  );
}

export default function AdminPage() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <AppShell
      titleKey="top.overview"
      headerExtra={
        USE_SAMPLE_DATA ? (
          <Badge variant="secondary" className="border-border bg-shell text-[11px] text-muted">
            {tr('sample.badge', locale)}
          </Badge>
        ) : undefined
      }
    >
      <AdminGrid />
    </AppShell>
  );
}
