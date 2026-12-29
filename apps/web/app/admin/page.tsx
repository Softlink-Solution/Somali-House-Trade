'use client';

import { motion, useReducedMotion } from 'motion/react';
import { AppShell } from '@/components/app-shell';
import { KpiCard } from '@/components/widgets/kpi-card';
import { RevenueChart } from '@/components/widgets/revenue-chart';
import { PerformanceChart } from '@/components/widgets/performance-chart';
import { CollectionRing } from '@/components/widgets/collection-ring';
import { GatewayTable } from '@/components/widgets/gateway-table';
import { RevenueGauge } from '@/components/widgets/revenue-gauge';
import { InsightsPanel } from '@/components/widgets/insights';
import {
  SAMPLE_KPIS,
  SAMPLE_REVENUE,
  SAMPLE_PERFORMANCE,
  SAMPLE_COLLECTION,
  SAMPLE_GATEWAYS,
  SAMPLE_GAUGE,
  SAMPLE_INSIGHTS,
  USE_SAMPLE_DATA,
} from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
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
      className={className}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: reduce ? 0 : index * 0.04, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

export default function AdminPage() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  return (
    <AppShell titleKey="top.overview">
      {/* KPI row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SAMPLE_KPIS.map((k, i) => (
          <FadeUp key={k.id} index={i}>
            <KpiCard kpi={k} dot={i} sample={USE_SAMPLE_DATA} />
          </FadeUp>
        ))}
      </div>

      {/* Row 2: revenue + collection */}
      <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-3">
        <FadeUp index={3} className="xl:col-span-2">
          <RevenueChart data={SAMPLE_REVENUE} title={tr('widget.revenue', locale)} />
        </FadeUp>
        <FadeUp index={4}>
          <CollectionRing data={SAMPLE_COLLECTION} title={tr('widget.collection', locale)} />
        </FadeUp>
      </div>

      {/* Row 3: performance + revenue gauge */}
      <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-3">
        <FadeUp index={5} className="xl:col-span-2">
          <PerformanceChart data={SAMPLE_PERFORMANCE} title={tr('widget.performance', locale)} />
        </FadeUp>
        <FadeUp index={6}>
          <RevenueGauge data={SAMPLE_GAUGE} title={tr('widget.revenue', locale)} />
        </FadeUp>
      </div>

      {/* Row 4: gateways + insights */}
      <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-3">
        <FadeUp index={7} className="xl:col-span-2">
          <GatewayTable data={SAMPLE_GATEWAYS} title={tr('widget.gateways', locale)} />
        </FadeUp>
        <FadeUp index={8}>
          <InsightsPanel items={SAMPLE_INSIGHTS} title={tr('insights.heading', locale)} />
        </FadeUp>
      </div>
    </AppShell>
  );
}
