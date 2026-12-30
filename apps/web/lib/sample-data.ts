/**
 * Sample dashboard data (UI spec §10). Used only when no real API data
 * exists; the UI shows a single "Sample data" badge and this is never
 * written to the database. Disabled in production builds.
 *
 * All figures tie out to one canonical period total: TOTAL_REVENUE.
 */
// Sample dashboard data is OFF in production builds unless explicitly enabled
// with NEXT_PUBLIC_SHOW_SAMPLE_DATA=true (local .env.local only — never set it
// on Vercel). Widgets render their empty states when this is false.
export const USE_SAMPLE_DATA =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_DATA === 'true' ||
  (process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_SHOW_SAMPLE_DATA !== 'false');

export const TOTAL_REVENUE = USE_SAMPLE_DATA ? 12500 : 0; // $12.5K — every widget derives from this

// ── Periods ──────────────────────────────────────────────────────────────
export type Period = 'month' | 'last' | 'custom';

function daysInMonth(offset: number): number {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + offset + 1, 0).getDate();
}

/** 30-ish daily revenue points for the selected period, summing ~TOTAL_REVENUE. */
export function revenueSeries(period: Period, from?: string, to?: string) {
  if (!USE_SAMPLE_DATA) return [];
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
  suffix?: string;
  trendPct: number | null;
  goodWhenUp: boolean;
}

export function kpis(): KpiDatum[] {
  if (!USE_SAMPLE_DATA) {
    return [
      { id: 'students', labelKey: 'kpi.students', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'enrolments', labelKey: 'kpi.enrolments', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'orders', labelKey: 'kpi.orders', value: 0, trendPct: null, goodWhenUp: true },
    ];
  }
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

export const PERFORMANCE: PerfPoint[] = USE_SAMPLE_DATA ? [
  { week: 'W1', enrolments: 42, completions: 18, certificates: 9 },
  { week: 'W2', enrolments: 55, completions: 24, certificates: 12 },
  { week: 'W3', enrolments: 61, completions: 30, certificates: 15 },
  { week: 'W4', enrolments: 74, completions: 33, certificates: 18 },
  { week: 'W5', enrolments: 88, completions: 41, certificates: 22 },
] : [];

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
  if (!USE_SAMPLE_DATA) return [];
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
  if (!USE_SAMPLE_DATA) return { paidPct: 0, paidAmount: 0, pendingAmount: 0 };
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
  if (!USE_SAMPLE_DATA) return { total: 0, segments: [] };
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

export const TRANSACTIONS: Transaction[] = USE_SAMPLE_DATA ? [
  { id: 'TXN-1042', customer: 'Fartun Ali', course: 'Forex Beginner Course', gateway: 'Zaad', amount: 45, status: 'paid', date: '2026-12-28' },
  { id: 'TXN-1041', customer: 'Mohamed Hassan', course: 'Advanced Forex Course', gateway: 'eDahab', amount: 60, status: 'paid', date: '2026-12-28' },
  { id: 'TXN-1040', customer: 'Amina Omar', course: 'Risk Management and Trading Plan', gateway: 'M-Pesa', amount: 35, status: 'pending', date: '2026-12-27' },
  { id: 'TXN-1039', customer: 'Yusuf Duale', course: 'Forex Beginner Course', gateway: 'Zaad', amount: 45, status: 'paid', date: '2026-12-27' },
  { id: 'TXN-1038', customer: 'Hodan Warsame', course: 'The Trading System', gateway: 'Binance', amount: 50, status: 'failed', date: '2026-12-26' },
  { id: 'TXN-1037', customer: 'Abdi Nur', course: 'Fundamental Analysis', gateway: 'eDahab', amount: 40, status: 'refunded', date: '2026-12-25' },
] : [];

// ── Course approvals ─────────────────────────────────────────────────────
export interface Approval {
  id: string;
  course: string;
  teacher: string;
  submitted: string;
  lessons: number;
  status: 'pending' | 'approved' | 'changes';
}

export const APPROVALS: Approval[] = USE_SAMPLE_DATA ? [
  { id: 'CRS-118', course: 'The Trading System', teacher: 'Moalimuu', submitted: '2026-12-26', lessons: 17, status: 'pending' },
  { id: 'CRS-117', course: 'Live Webinars (Public Zoom Webinars)', teacher: 'Moalimuu', submitted: '2026-12-25', lessons: 39, status: 'pending' },
  { id: 'CRS-116', course: 'Live Mentorship Webinars', teacher: 'Moalimuu', submitted: '2026-12-23', lessons: 11, status: 'changes' },
  { id: 'CRS-115', course: 'Risk Management And Trading Plan', teacher: 'Moalimuu', submitted: '2026-12-21', lessons: 5, status: 'approved' },
] : [];

// ── Notifications ────────────────────────────────────────────────────────
export interface Notice {
  id: string;
  titleKey: string;
  bodyKey: string;
  timeKey: string;
  unread: boolean;
}

export const NOTIFICATIONS: Notice[] = USE_SAMPLE_DATA ? [
  { id: 'n1', titleKey: 'notif.payout.title', bodyKey: 'notif.payout.body', timeKey: 'notif.time.2h', unread: true },
  { id: 'n2', titleKey: 'notif.course.title', bodyKey: 'notif.course.body', timeKey: 'notif.time.5h', unread: true },
  { id: 'n3', titleKey: 'notif.ticket.title', bodyKey: 'notif.ticket.body', timeKey: 'notif.time.1d', unread: false },
  { id: 'n4', titleKey: 'notif.user.title', bodyKey: 'notif.user.body', timeKey: 'notif.time.2d', unread: false },
] : [];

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

export const INSIGHTS: InsightItem[] = USE_SAMPLE_DATA ? [
  {
    id: 'revenue',
    tint: 'blue',
    icon: 'dollar',
    titleKey: 'insight.revenue.title',
    line1Key: 'insight.revenue.l1',
    line2Key: 'insight.revenue.l2',
    linkKey: 'insight.revenue.link',
    href: '/admin#transactions',
  },
  {
    id: 'approvals',
    tint: 'green',
    icon: 'check',
    titleKey: 'insight.approvals.title',
    line1Key: 'insight.approvals.l1',
    line2Key: 'insight.approvals.l2',
    linkKey: 'insight.approvals.link',
    href: '/admin#approvals',
  },
  {
    id: 'support',
    tint: 'gold',
    icon: 'headset',
    titleKey: 'insight.support.title',
    line1Key: 'insight.support.l1',
    line2Key: 'insight.support.l2',
    linkKey: 'insight.support.link',
    href: '/contact',
  },
] : [];

// ── Role KPIs (spec §6) ──────────────────────────────────────────────────
export function adminKpis(): KpiDatum[] {
  if (!USE_SAMPLE_DATA) {
    return [
      { id: 'students', labelKey: 'kpi.students', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'courses', labelKey: 'kpi.courses', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'pending', labelKey: 'kpi.pending_approvals', value: 0, trendPct: null, goodWhenUp: false },
    ];
  }
  return [
    { id: 'students', labelKey: 'kpi.students', value: 1284, trendPct: 12, goodWhenUp: true },
    { id: 'courses', labelKey: 'kpi.courses', value: 86, trendPct: 9, goodWhenUp: true },
    { id: 'pending', labelKey: 'kpi.pending_approvals', value: APPROVALS.filter((a) => a.status === 'pending').length, trendPct: -25, goodWhenUp: false },
  ];
}

export function financeKpis(period: Period): KpiDatum[] {
  if (!USE_SAMPLE_DATA) {
    return [
      { id: 'revenue', labelKey: 'kpi.revenue', value: 0, prefix: '$', trendPct: null, goodWhenUp: true },
      { id: 'refunds', labelKey: 'kpi.refunds', value: 0, prefix: '$', trendPct: null, goodWhenUp: true },
      { id: 'payouts', labelKey: 'kpi.pending_payouts', value: 0, trendPct: null, goodWhenUp: false },
    ];
  }
  const s = periodScale(period);
  return [
    { id: 'revenue', labelKey: 'kpi.revenue', value: Math.round(TOTAL_REVENUE * s), prefix: '$', trendPct: 12, goodWhenUp: true },
    { id: 'refunds', labelKey: 'kpi.refunds', value: Math.round(318 * s), prefix: '$', trendPct: -8, goodWhenUp: true },
    { id: 'payouts', labelKey: 'kpi.pending_payouts', value: 18, trendPct: 4, goodWhenUp: false },
  ];
}

export function supportKpis(): KpiDatum[] {
  if (!USE_SAMPLE_DATA) {
    return [
      { id: 'chats', labelKey: 'kpi.open_chats', value: 0, trendPct: null, goodWhenUp: false },
      { id: 'tickets', labelKey: 'kpi.tickets', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'reply', labelKey: 'kpi.avg_reply', value: 0, suffix: 'm', trendPct: null, goodWhenUp: true },
    ];
  }
  return [
    { id: 'chats', labelKey: 'kpi.open_chats', value: 14, trendPct: 6, goodWhenUp: false },
    { id: 'tickets', labelKey: 'kpi.tickets', value: 9, trendPct: -11, goodWhenUp: true },
    { id: 'reply', labelKey: 'kpi.avg_reply', value: 4, suffix: 'm', trendPct: -15, goodWhenUp: true },
  ];
}

export function teacherKpis(): KpiDatum[] {
  if (!USE_SAMPLE_DATA) {
    return [
      { id: 'students', labelKey: 'kpi.my_students', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'courses', labelKey: 'kpi.my_courses', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'score', labelKey: 'kpi.avg_score', value: 0, suffix: '/5', trendPct: null, goodWhenUp: true },
    ];
  }
  return [
    { id: 'students', labelKey: 'kpi.my_students', value: 64, trendPct: 5, goodWhenUp: true },
    { id: 'courses', labelKey: 'kpi.my_courses', value: 7, trendPct: 0, goodWhenUp: true },
    { id: 'score', labelKey: 'kpi.avg_score', value: 4.6, suffix: '/5', trendPct: 3, goodWhenUp: true },
  ];
}

export function studentKpis(): KpiDatum[] {
  if (!USE_SAMPLE_DATA) {
    return [
      { id: 'enrolled', labelKey: 'kpi.enrolled', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'completed', labelKey: 'kpi.completed', value: 0, trendPct: null, goodWhenUp: true },
      { id: 'certs', labelKey: 'kpi.certificates', value: 0, trendPct: null, goodWhenUp: true },
    ];
  }
  return [
    { id: 'enrolled', labelKey: 'kpi.enrolled', value: 3, trendPct: 0, goodWhenUp: true },
    { id: 'completed', labelKey: 'kpi.completed', value: 1, trendPct: 0, goodWhenUp: true },
    { id: 'certs', labelKey: 'kpi.certificates', value: 2, trendPct: 0, goodWhenUp: true },
  ];
}

// ── Admin activity feed ──────────────────────────────────────────────────
export interface ActivityItem {
  id: string;
  icon: 'user' | 'check' | 'card' | 'alert';
  tint: 'blue' | 'green' | 'gold' | 'red';
  textKey: string;
  timeKey: string;
}

export const ACTIVITY: ActivityItem[] = USE_SAMPLE_DATA ? [
  { id: 'a1', icon: 'user', tint: 'blue', textKey: 'act.user1', timeKey: 'notif.time.2h' },
  { id: 'a2', icon: 'check', tint: 'green', textKey: 'act.approval1', timeKey: 'notif.time.5h' },
  { id: 'a3', icon: 'card', tint: 'gold', textKey: 'act.payout1', timeKey: 'notif.time.1d' },
  { id: 'a4', icon: 'alert', tint: 'red', textKey: 'act.ticket1', timeKey: 'notif.time.2d' },
  { id: 'a5', icon: 'user', tint: 'blue', textKey: 'act.user2', timeKey: 'act.3d' },
] : [];

// ── Support queue ────────────────────────────────────────────────────────
export interface QueueItem {
  id: string;
  name: string;
  channel: 'chat' | 'email' | 'ticket';
  topic: string;
  waitMin: number;
  status: 'open' | 'pending' | 'resolved';
}

export const SUPPORT_QUEUE: QueueItem[] = USE_SAMPLE_DATA ? [
  { id: 'Q-201', name: 'Fartun Ali', channel: 'chat', topic: 'Cannot access course videos', waitMin: 4, status: 'open' },
  { id: 'Q-200', name: 'Mohamed Hassan', channel: 'ticket', topic: 'Refund request for TXN-1038', waitMin: 26, status: 'open' },
  { id: 'Q-199', name: 'Amina Omar', channel: 'email', topic: 'Invoice for company purchase', waitMin: 58, status: 'pending' },
  { id: 'Q-198', name: 'Yusuf Duale', channel: 'chat', topic: 'Certificate not received', waitMin: 12, status: 'open' },
  { id: 'Q-197', name: 'Hodan Warsame', channel: 'ticket', topic: 'Change login email', waitMin: 133, status: 'pending' },
] : [];

// ── Canned replies (support) ─────────────────────────────────────────────
export interface CannedReply {
  id: string;
  labelKey: string;
}

export const CANNED_REPLIES: CannedReply[] = USE_SAMPLE_DATA ? [
  { id: 'c1', labelKey: 'can.access' },
  { id: 'c2', labelKey: 'can.refund' },
  { id: 'c3', labelKey: 'can.cert' },
  { id: 'c4', labelKey: 'can.hours' },
] : [];

// ── Support volume (weekly chats + tickets) ──────────────────────────────
export interface VolumePoint {
  week: string;
  chats: number;
  tickets: number;
}

export const VOLUME: VolumePoint[] = USE_SAMPLE_DATA ? [
  { week: 'W1', chats: 22, tickets: 8 },
  { week: 'W2', chats: 31, tickets: 11 },
  { week: 'W3', chats: 28, tickets: 9 },
  { week: 'W4', chats: 45, tickets: 14 },
  { week: 'W5', chats: 52, tickets: 12 },
] : [];

// ── Teacher: student progress lines ──────────────────────────────────────
export interface ProgressPoint {
  week: string;
  active: number;
  avgProgress: number;
  graded: number;
}

export const PROGRESS_LINES: ProgressPoint[] = USE_SAMPLE_DATA ? [
  { week: 'W1', active: 48, avgProgress: 32, graded: 12 },
  { week: 'W2', active: 52, avgProgress: 38, graded: 18 },
  { week: 'W3', active: 55, avgProgress: 44, graded: 21 },
  { week: 'W4', active: 60, avgProgress: 51, graded: 27 },
  { week: 'W5', active: 64, avgProgress: 58, graded: 33 },
] : [];

// ── Teacher: grading queue ───────────────────────────────────────────────
export interface GradingItem {
  id: string;
  student: string;
  course: string;
  kind: 'quiz' | 'assignment' | 'exam';
  submitted: string;
}

export const GRADING_QUEUE: GradingItem[] = USE_SAMPLE_DATA ? [
  { id: 'SUB-301', student: 'Fartun Ali', course: 'Forex Beginner Course', kind: 'assignment', submitted: '2026-12-28' },
  { id: 'SUB-300', student: 'Mohamed Hassan', course: 'Advanced Forex Course', kind: 'quiz', submitted: '2026-12-28' },
  { id: 'SUB-299', student: 'Amina Omar', course: 'Risk Management and Trading Plan', kind: 'exam', submitted: '2026-12-27' },
  { id: 'SUB-298', student: 'Yusuf Duale', course: 'Forex Beginner Course', kind: 'quiz', submitted: '2026-12-27' },
] : [];

// ── Teacher: recent messages ─────────────────────────────────────────────
export interface ChatPreview {
  id: string;
  name: string;
  previewKey: string;
  timeKey: string;
  unread: boolean;
}

export const TEACHER_MESSAGES: ChatPreview[] = USE_SAMPLE_DATA ? [
  { id: 'm1', name: 'Fartun Ali', previewKey: 'msg.p1', timeKey: 'notif.time.2h', unread: true },
  { id: 'm2', name: 'Mohamed Hassan', previewKey: 'msg.p2', timeKey: 'notif.time.5h', unread: true },
  { id: 'm3', name: 'Amina Omar', previewKey: 'msg.p3', timeKey: 'notif.time.1d', unread: false },
] : [];

// ── Student: continue learning ───────────────────────────────────────────
export interface LearningItem {
  id: string;
  courseKey: string;
  progress: number; // percent
  lessonKey: string;
}

export const CONTINUE_LEARNING: LearningItem[] = USE_SAMPLE_DATA ? [
  { id: 'l1', courseKey: 'course.forex_basics', progress: 62, lessonKey: 'learn.l1' },
  { id: 'l2', courseKey: 'course.advanced_forex', progress: 35, lessonKey: 'learn.l2' },
  { id: 'l3', courseKey: 'course.risk_management', progress: 88, lessonKey: 'learn.l3' },
] : [];

// ── Student: progress ring ───────────────────────────────────────────────
export function studentProgress(): { pct: number; done: number; total: number } {
  return USE_SAMPLE_DATA ? { pct: 58, done: 23, total: 40 } : { pct: 0, done: 0, total: 0 };
}

// ── Student: upcoming exams ──────────────────────────────────────────────
export interface ExamItem {
  id: string;
  courseKey: string;
  date: string;
  durationMin: number;
}

export const UPCOMING_EXAMS: ExamItem[] = USE_SAMPLE_DATA ? [
  { id: 'e1', courseKey: 'course.forex_basics', date: '2027-01-04', durationMin: 60 },
  { id: 'e2', courseKey: 'course.advanced_forex', date: '2027-01-11', durationMin: 45 },
] : [];

// ── Student: teacher chat ────────────────────────────────────────────────
export interface ChatMessage {
  id: string;
  from: 'teacher' | 'me';
  textKey: string;
  timeKey: string;
}

export const STUDENT_CHAT: ChatMessage[] = USE_SAMPLE_DATA ? [
  { id: 'c1', from: 'teacher', textKey: 'chat.t1', timeKey: 'notif.time.5h' },
  { id: 'c2', from: 'me', textKey: 'chat.m1', timeKey: 'act.1h' },
  { id: 'c3', from: 'teacher', textKey: 'chat.t2', timeKey: 'act.1h' },
] : [];
