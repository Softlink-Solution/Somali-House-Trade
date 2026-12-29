/**
 * Sample dashboard data (UI spec §10). Used only when no real API data
 * exists; the UI shows a single "Sample data" badge and this is never
 * written to the database. Disabled in production builds.
 *
 * All figures tie out to one canonical period total: TOTAL_REVENUE.
 */
export const USE_SAMPLE_DATA = process.env.NODE_ENV !== 'production';

export const TOTAL_REVENUE = 12500; // $12.5K — every widget derives from this

// ── Periods ──────────────────────────────────────────────────────────────
export type Period = 'month' | 'last' | 'custom';

function daysInMonth(offset: number): number {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + offset + 1, 0).getDate();
}

/** 30-ish daily revenue points for the selected period, summing ~TOTAL_REVENUE. */
export function revenueSeries(period: Period, from?: string, to?: string) {
  const n = period === 'custom' ? Math.max(7, Math.min(31, (from && to ? dayDiff(from, to) : 30) + 1)) : daysInMonth(period === 'last' ? -1 : 0);
  const scale = period === 'last' ? 0.92 : 1;
  const total = TOTAL_REVENUE * scale;
  const base = total / n;
  return Array.from({ length: n }, (_, i) => ({
    label: `D${i + 1}`,
    value: Math.round(base * (0.75 + 0.5 * Math.abs(Math.sin(i / 2.7))) * 100) / 100,
  }));
}

function dayDiff(a: string, b: string): number {
  return Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 86400000));
}

/** Scale money figures for non-current periods (sample realism). */
export function periodScale(period: Period): number {
  return period === 'last' ? 0.92 : 1;
}

// ── KPIs ─────────────────────────────────────────────────────────────────
export interface KpiDatum {
  id: string;
  labelKey: string;
  value: number;
  prefix?: string;
  trendPct: number | null;
  goodWhenUp: boolean;
}

export function kpis(): KpiDatum[] {
  return [
    { id: 'students', labelKey: 'kpi.students', value: 1284, trendPct: 12, goodWhenUp: true },
    { id: 'enrolments', labelKey: 'kpi.enrolments', value: 932, trendPct: 8, goodWhenUp: true },
    { id: 'orders', labelKey: 'kpi.orders', value: 417, trendPct: -3, goodWhenUp: true },
  ];
}

// ── Performance (5 weeks) ────────────────────────────────────────────────
export interface PerfPoint {
  week: string;
  enrolments: number;
  completions: number;
  certificates: number;
}

export const PERFORMANCE: PerfPoint[] = [
  { week: 'W1', enrolments: 42, completions: 18, certificates: 9 },
  { week: 'W2', enrolments: 55, completions: 24, certificates: 12 },
  { week: 'W3', enrolments: 61, completions: 30, certificates: 15 },
  { week: 'W4', enrolments: 74, completions: 33, certificates: 18 },
  { week: 'W5', enrolments: 88, completions: 41, certificates: 22 },
];

// ── Gateways (share of TOTAL_REVENUE) ────────────────────────────────────
export interface GatewayDatum {
  id: string;
  name: string;
  icon: 'zaad' | 'edahab' | 'mpesa' | 'binance' | 'mock';
  amount: number; // base-period amount
  share: number; // percent
  status: 'active' | 'off' | 'setup';
}

export const GATEWAYS: GatewayDatum[] = [
  { id: 'zaad', name: 'Zaad', icon: 'zaad', amount: 5750, share: 46, status: 'active' },
  { id: 'edahab', name: 'eDahab', icon: 'edahab', amount: 3250, share: 26, status: 'active' },
  { id: 'mpesa', name: 'M-Pesa', icon: 'mpesa', amount: 2000, share: 16, status: 'setup' },
  { id: 'binance', name: 'Binance', icon: 'binance', amount: 1125, share: 9, status: 'off' },
  { id: 'mock', name: 'Mock', icon: 'mock', amount: 375, share: 3, status: 'active' },
];

/** Gateway amounts scaled to the selected period. */
export function gateways(period: Period): GatewayDatum[] {
  const s = periodScale(period);
  return GATEWAYS.map((g) => ({ ...g, amount: Math.round(g.amount * s) }));
}

// ── Collection (paid vs pending orders — sums to TOTAL_REVENUE) ──────────
export interface CollectionData {
  paidPct: number;
  paidAmount: number;
  pendingAmount: number;
}

export function collection(period: Period): CollectionData {
  const total = Math.round(TOTAL_REVENUE * periodScale(period));
  const paidAmount = Math.round(total * 0.78);
  return { paidPct: 78, paidAmount, pendingAmount: total - paidAmount };
}

// ── Revenue sources gauge (segments of TOTAL_REVENUE) ────────────────────
export interface GaugeSegment {
  labelKey: string;
  value: number;
  color: 'blue' | 'green' | 'gold';
}

export function gauge(period: Period): { total: number; segments: GaugeSegment[] } {
  const s = periodScale(period);
  const segs: [string, number, GaugeSegment['color']][] = [
    ['gauge.course_sales', 7800, 'blue'],
    ['gauge.renewals', 3200, 'green'],
    ['gauge.other', 1500, 'gold'],
  ];
  return {
    total: Math.round(TOTAL_REVENUE * s),
    segments: segs.map(([labelKey, v, color]) => ({ labelKey, value: Math.round(v * s), color })),
  };
}

// ── Recent transactions ──────────────────────────────────────────────────
export interface Transaction {
  id: string;
  customer: string;
  course: string;
  gateway: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  date: string;
}

export const TRANSACTIONS: Transaction[] = [
  { id: 'TXN-1042', customer: 'Fartun Ali', course: 'Import-Export Basics', gateway: 'Zaad', amount: 45, status: 'paid', date: '2026-12-28' },
  { id: 'TXN-1041', customer: 'Mohamed Hassan', course: 'E-commerce in Hargeisa', gateway: 'eDahab', amount: 60, status: 'paid', date: '2026-12-28' },
  { id: 'TXN-1040', customer: 'Amina Omar', course: 'Bookkeeping for Traders', gateway: 'M-Pesa', amount: 35, status: 'pending', date: '2026-12-27' },
  { id: 'TXN-1039', customer: 'Yusuf Duale', course: 'Import-Export Basics', gateway: 'Zaad', amount: 45, status: 'paid', date: '2026-12-27' },
  { id: 'TXN-1038', customer: 'Hodan Warsame', course: 'Digital Marketing', gateway: 'Binance', amount: 50, status: 'failed', date: '2026-12-26' },
  { id: 'TXN-1037', customer: 'Abdi Nur', course: 'Contract Law Essentials', gateway: 'eDahab', amount: 40, status: 'refunded', date: '2026-12-25' },
];

// ── Course approvals ─────────────────────────────────────────────────────
export interface Approval {
  id: string;
  course: string;
  teacher: string;
  submitted: string;
  lessons: number;
  status: 'pending' | 'approved' | 'changes';
}

export const APPROVALS: Approval[] = [
  { id: 'CRS-118', course: 'Freight Forwarding Fundamentals', teacher: 'Ifrah Mohamud', submitted: '2026-12-26', lessons: 12, status: 'pending' },
  { id: 'CRS-117', course: 'SME Tax Compliance', teacher: 'Khalid Aden', submitted: '2026-12-25', lessons: 9, status: 'pending' },
  { id: 'CRS-116', course: 'Cross-Border Payments', teacher: 'Ifrah Mohamud', submitted: '2026-12-23', lessons: 14, status: 'changes' },
  { id: 'CRS-115', course: 'Supplier Negotiation', teacher: 'Deeqa Farah', submitted: '2026-12-21', lessons: 8, status: 'approved' },
];

// ── Notifications ────────────────────────────────────────────────────────
export interface Notice {
  id: string;
  titleKey: string;
  bodyKey: string;
  timeKey: string;
  unread: boolean;
}

export const NOTIFICATIONS: Notice[] = [
  { id: 'n1', titleKey: 'notif.payout.title', bodyKey: 'notif.payout.body', timeKey: 'notif.time.2h', unread: true },
  { id: 'n2', titleKey: 'notif.course.title', bodyKey: 'notif.course.body', timeKey: 'notif.time.5h', unread: true },
  { id: 'n3', titleKey: 'notif.ticket.title', bodyKey: 'notif.ticket.body', timeKey: 'notif.time.1d', unread: false },
  { id: 'n4', titleKey: 'notif.user.title', bodyKey: 'notif.user.body', timeKey: 'notif.time.2d', unread: false },
];

// ── Insights (rules over the sample data) ────────────────────────────────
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

export const INSIGHTS: InsightItem[] = [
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
    href: '#approvals',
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
