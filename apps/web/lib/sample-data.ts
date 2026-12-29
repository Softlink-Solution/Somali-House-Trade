/**
 * Sample dashboard data (UI spec §10). Used only when no real API data
 * exists; the UI shows a "Sample data" badge and this is never written
 * to the database. Disabled in production builds.
 */
export const USE_SAMPLE_DATA = process.env.NODE_ENV !== 'production';

export interface KpiDatum {
  id: string;
  labelKey: string;
  value: number;
  prefix?: string;
  trendPct: number | null; // null → "No previous data"
  goodWhenUp: boolean;
}

export const SAMPLE_KPIS: KpiDatum[] = [
  { id: 'students', labelKey: 'kpi.students', value: 1284, trendPct: 12, goodWhenUp: true },
  { id: 'enrolments', labelKey: 'kpi.enrolments', value: 932, trendPct: 8, goodWhenUp: true },
  { id: 'orders', labelKey: 'kpi.orders', value: 417, trendPct: -3, goodWhenUp: true },
];

export interface RevenuePoint {
  label: string;
  value: number;
}

/** ~30 daily revenue points (USD). */
export const SAMPLE_REVENUE: RevenuePoint[] = Array.from({ length: 30 }, (_, i) => ({
  label: `D${i + 1}`,
  value: Math.round((1800 + Math.sin(i / 3.2) * 900 + ((i * 37) % 500)) * 100) / 100,
}));

export interface PerfPoint {
  week: string;
  enrolments: number;
  completions: number;
  certificates: number;
}

export const SAMPLE_PERFORMANCE: PerfPoint[] = [
  { week: 'W1', enrolments: 42, completions: 18, certificates: 9 },
  { week: 'W2', enrolments: 55, completions: 24, certificates: 12 },
  { week: 'W3', enrolments: 61, completions: 30, certificates: 15 },
  { week: 'W4', enrolments: 74, completions: 33, certificates: 18 },
  { week: 'W5', enrolments: 88, completions: 41, certificates: 22 },
];

export interface GatewayRow {
  id: string;
  name: string;
  amount: number;
  status: 'active' | 'off' | 'setup';
  share: number; // percent of revenue
}

export const SAMPLE_GATEWAYS: GatewayRow[] = [
  { id: 'zaad', name: 'Zaad', amount: 48200, status: 'active', share: 46 },
  { id: 'edahab', name: 'eDahab', amount: 27400, status: 'active', share: 26 },
  { id: 'mpesa', name: 'M-Pesa', amount: 16800, status: 'setup', share: 16 },
  { id: 'binance', name: 'Binance', amount: 9400, status: 'off', share: 9 },
  { id: 'mock', name: 'Mock', amount: 3100, status: 'active', share: 3 },
];

export interface GaugeSegment {
  labelKey: string;
  value: number;
  color: 'blue' | 'green' | 'gold';
}

export const SAMPLE_GAUGE: { total: number; segments: GaugeSegment[] } = {
  total: 48300,
  segments: [
    { labelKey: 'gauge.course_sales', value: 30100, color: 'blue' },
    { labelKey: 'gauge.renewals', value: 12400, color: 'green' },
    { labelKey: 'gauge.other', value: 5800, color: 'gold' },
  ],
};

export const SAMPLE_COLLECTION = { paidPct: 78, paidAmount: 37680, pendingAmount: 10620 };

export interface InsightItem {
  id: string;
  tint: 'blue' | 'green' | 'gold';
  icon: 'dollar' | 'check' | 'headset';
  titleKey: string;
  line1Key: string;
  line2Key: string;
  linkKey: string;
  href: string;
}

export const SAMPLE_INSIGHTS: InsightItem[] = [
  {
    id: 'revenue',
    tint: 'blue',
    icon: 'dollar',
    titleKey: 'insight.revenue.title',
    line1Key: 'insight.revenue.l1',
    line2Key: 'insight.revenue.l2',
    linkKey: 'insight.revenue.link',
    href: '/finance',
  },
  {
    id: 'approvals',
    tint: 'green',
    icon: 'check',
    titleKey: 'insight.approvals.title',
    line1Key: 'insight.approvals.l1',
    line2Key: 'insight.approvals.l2',
    linkKey: 'insight.approvals.link',
    href: '/admin#content',
  },
  {
    id: 'support',
    tint: 'gold',
    icon: 'headset',
    titleKey: 'insight.support.title',
    line1Key: 'insight.support.l1',
    line2Key: 'insight.support.l2',
    linkKey: 'insight.support.link',
    href: '/support',
  },
];
