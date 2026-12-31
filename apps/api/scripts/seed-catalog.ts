/**
 * Phase 2 catalogue seed — trading categories + Moalimuu courses.
 * Idempotent: safe to re-run (upserts by slug/email).
 *
 * Courses and lessons come from ./moalimuu-courses.ts, generated from
 * docs/content/moalimuu-inventory.md (scraped from moalimuufx.com) —
 * real course titles, real lesson titles, real YouTube videos. Summaries,
 * descriptions and outcomes are written here from the lesson lists only.
 * Empty categories stay hidden (catalog API only lists categories that
 * have a published course).
 *
 *   pnpm --filter api exec tsx --env-file=.env scripts/seed-catalog.ts
 */
import { PrismaClient, CourseLevel, CourseStatus } from '@prisma/client';
import { MOALIMUU_COURSES, MOALIMUU_TEACHER } from './moalimuu-courses';

const prisma = new PrismaClient();

// ── Legacy sample catalogue (removed — kept here so re-seeding cleans up) ──
const LEGACY_CATEGORY_SLUGS = [
  'import-export',
  'e-commerce',
  'business-finance',
  'logistics',
  'marketing',
  'entrepreneurship',
];
const LEGACY_COURSE_SLUGS = [
  'zaad-edahab-mobile-money-business',
  'importing-from-dubai-guide',
  'ecommerce-hargeisa-salla-facebook',
  'bookkeeping-small-traders',
  'freight-forwarding-customs-clearance',
  'digital-marketing-somali-business',
  'starting-trading-company-legal-tax',
  'export-readiness-gulf-markets',
  'whatsapp-business-customer-service',
  'inventory-cash-flow-management',
  'cross-border-payments-binance-banks',
  'building-brand-somali-products-global',
];
// Display-only seed teachers — real teachers onboard via invitation.
// The passwordHash: null guard means a real account can never be deleted here.
const LEGACY_TEACHER_EMAILS = [
  'teacher@sth.local',
  'hodan@sth.local',
  'cabdi@sth.local',
  'moalimuu@sth.local', // superseded by the real teacher account below
];

// Real teacher account — password is set manually, never by the seed.
const TEACHER_EMAIL = 'moalimuu@somali-th.com';

const CATEGORIES = [
  { slug: 'forex-basics', name: 'Forex Basics', icon: 'chart-line', sortOrder: 1, description: 'Forex markets from zero — currency pairs, leverage, orders and your first trades.', imageUrl: '/img/cat/forex-basics.webp' },
  { slug: 'smart-money-ict', name: 'Smart Money and ICT', icon: 'brain', sortOrder: 2, description: 'Smart money concepts, liquidity, order flow and institutional-style market analysis.', imageUrl: '/img/cat/smart-money-ict.webp' },
  { slug: 'supply-demand', name: 'Supply and Demand', icon: 'trend-up', sortOrder: 3, description: 'Supply and demand zones — how institutions leave footprints you can trade.', imageUrl: '/img/cat/supply-demand.webp' },
  { slug: 'fundamental-analysis', name: 'Fundamental Analysis', icon: 'chart-bar', sortOrder: 4, description: 'Economic news, central banks and the data that moves currency markets.', imageUrl: '/img/cat/fundamental-analysis.webp' },
  { slug: 'risk-management-psychology', name: 'Risk Management and Psychology', icon: 'shield', sortOrder: 5, description: 'Position sizing, trading plans, psychology and surviving losing streaks.', imageUrl: '/img/cat/risk-management-psychology.webp' },
  { slug: 'trading-plans-systems', name: 'Trading Plans and Systems', icon: 'clipboard', sortOrder: 6, description: 'Complete trading systems — rules, routines and step-by-step strategies.', imageUrl: '/img/cat/trading-plans-systems.webp' },
  { slug: 'prop-firms', name: 'Prop Firms', icon: 'bank', sortOrder: 7, description: 'Prop firm challenges, rules and how to pass evaluations.', imageUrl: '/img/cat/prop-firms.webp' },
  { slug: 'brokers-platforms', name: 'Brokers and Platforms', icon: 'monitor', sortOrder: 8, description: 'Choosing brokers and platforms — MT4/MT5, cTrader and what to look for.', imageUrl: '/img/cat/brokers-platforms.webp' },
];

// Custom cover filenames where the default `/img/course/<slug>.webp` isn't used.
const COURSE_IMAGE: Record<string, string> = {
  'live-webinars': '/img/course/live-webinars-cover.webp',
  'advanced-forex-course': '/img/course/advanced-forex-course-cover.webp',
  'fundamental-analysis': '/img/course/fundamental-analysis-cover.webp',
  'live-mentorship-webinars': '/img/course/live-mentorship-webinars-cover.webp',
};

// Maps each Moalimuu course slug to a platform category + display metadata.
// Summaries/outcomes describe only what the lesson list actually contains.
const COURSE_META: Record<
  string,
  { category: string; level: CourseLevel; summary: string; description: string; outcomes: string[] }
> = {
  'forex-beginner-course': {
    category: 'forex-basics',
    level: CourseLevel.BEGINNER,
    summary: 'What forex trading is and a complete beginner course, taught in Somali.',
    description:
      'A beginner-friendly introduction to forex trading from Moalimuu. The course explains what forex trading is and then walks through a full beginner course, recorded in Somali. Lessons are the official recordings published on moalimuufx.com.',
    outcomes: [
      'Understand what forex trading is',
      'Follow a structured beginner path from zero to full course',
    ],
  },
  'advanced-forex-course': {
    category: 'smart-money-ict',
    level: CourseLevel.ADVANCED,
    summary: 'Smart money, supply and demand, order flow, multi-timeframe analysis and a full trading strategy.',
    description:
      'Moalimuu\u2019s advanced forex course covers trend rules, technical setups, smart money concepts, supply and demand zones, counter-trend breaks, liquidity and manipulation, order flow and imbalance, multiple timeframe analysis, the full S1–S4 entry strategy, backtesting, a complete trading plan and routine, and a risk management system. Recorded lessons from moalimuufx.com.',
    outcomes: [
      'Understand smart money concepts and how the market moves',
      'Mark supply and demand zones, liquidity and order flow',
      'Combine timeframes for higher-probability setups',
      'Follow the S1–S4 entry strategy and a written trading plan',
      'Apply the risk management system to protect your account',
    ],
  },
  'fundamental-analysis': {
    category: 'fundamental-analysis',
    level: CourseLevel.INTERMEDIATE,
    summary: 'How news and economic events move forex — news types, central banks and market drivers.',
    description:
      'This course teaches fundamental analysis for forex: the types of news that move markets, the role of central banks, what actually drives the forex market, and deep analysis of market-moving news. Recorded lessons and a live seminar from moalimuufx.com.',
    outcomes: [
      'Understand the types of news that move forex markets',
      'Learn the role of central banks in currency pricing',
      'Read and prioritize market-moving economic news',
      'Apply deep fundamental analysis to real market moves',
    ],
  },
  'the-trading-system': {
    category: 'trading-plans-systems',
    level: CourseLevel.INTERMEDIATE,
    summary: 'A complete trading system — TradingView setup, trend rules, supply and demand, order flow and the S1–S4 strategy.',
    description:
      'Moalimuu\u2019s complete trading system: TradingView setup, candlestick roles, trending markets, trend rules, counter-trends, multiple timeframe analysis, price action momentum, supply and demand zones, liquidity and manipulation, imbalance, order flow, the full S1–S4 entry strategy, and the rules that connect them. Recorded lessons from moalimuufx.com.',
    outcomes: [
      'Set up TradingView for systematic trading',
      'Apply trend rules and multiple timeframe analysis',
      'Mark supply and demand zones, liquidity and order flow areas',
      'Execute the S1–S4 strategy with defined rules',
      'Trade higher and lower timeframe setups with a plan',
    ],
  },
  'risk-management-and-trading-plan': {
    category: 'risk-management-psychology',
    level: CourseLevel.INTERMEDIATE,
    summary: 'Trading plans, trade and money management, daily routines, goals and risk control.',
    description:
      'Risk management is what separates surviving traders from blown accounts. This Moalimuu course covers the trading plan, trade management (exposed money and money management), the daily trading routine, and trading goals and risk management for challenges. Recorded lessons from moalimuufx.com.',
    outcomes: [
      'Write a personal trading plan you can follow daily',
      'Manage open trades and exposed money correctly',
      'Apply money management rules to protect your account',
      'Build a trading routine and realistic goals',
    ],
  },
  'live-webinars': {
    category: 'forex-basics',
    level: CourseLevel.INTERMEDIATE,
    summary: 'Recorded public Zoom webinars from Moalimuu.',
    description:
      'A library of recorded public Zoom webinars published by Moalimuu on moalimuufx.com, covering forex trading topics in Somali.',
    outcomes: [
      'Watch recorded live trading webinars at your own pace',
      'Learn directly from Moalimuu\u2019s live teaching sessions',
    ],
  },
  'live-mentorship-webinars': {
    category: 'risk-management-psychology',
    level: CourseLevel.INTERMEDIATE,
    summary: 'Recorded mentorship webinars on backtesting, trading journals, order flow, targets and trade management.',
    description:
      'Recorded mentorship webinars from Moalimuu covering backtesting and the trading journal, order flow and PLH/PHL, trends and timeframes with daily pip goals, take-profit placement, daily targets and work schedules, and the habits of successful traders. From moalimuufx.com.',
    outcomes: [
      'Backtest strategies and keep a proper trading journal',
      'Understand order flow and entry mechanics',
      'Set daily targets and take-profit rules',
      'Build the habits of successful traders',
    ],
  },
};

async function removeLegacyCatalogue() {
  // Courses first (FK), then categories, then display-only seed teachers.
  const deletedCourses = await prisma.course.deleteMany({
    where: {
      OR: [
        { slug: { in: LEGACY_COURSE_SLUGS } },
        { category: { slug: { in: LEGACY_CATEGORY_SLUGS } } },
      ],
    },
  });
  const deletedCategories = await prisma.category.deleteMany({
    where: { slug: { in: LEGACY_CATEGORY_SLUGS } },
  });

  const legacyUsers = await prisma.user.findMany({
    where: { email: { in: LEGACY_TEACHER_EMAILS } },
    select: { id: true, email: true, passwordHash: true },
  });
  const removable = legacyUsers.filter((u) => u.passwordHash === null);
  if (removable.length) {
    const ids = removable.map((u) => u.id);
    await prisma.course.deleteMany({ where: { teacherId: { in: ids } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } }); // cascades TeacherProfile
  }
  const skipped = legacyUsers.filter((u) => u.passwordHash !== null);
  if (deletedCourses.count || deletedCategories.count || removable.length || skipped.length) {
    console.log('Legacy cleanup:', {
      courses: deletedCourses.count,
      categories: deletedCategories.count,
      teachers: removable.map((u) => u.email),
      skippedRealAccounts: skipped.map((u) => u.email),
    });
  }
}

async function main() {
  console.log('Seeding trading catalogue…');
  await removeLegacyCatalogue();

  const catMap = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, icon: c.icon, imageUrl: c.imageUrl, sortOrder: c.sortOrder },
      create: c,
    });
    catMap.set(c.slug, row.id);
  }

  const teacherUser = await prisma.user.upsert({
    where: { email: TEACHER_EMAIL },
    update: { name: MOALIMUU_TEACHER.name, role: 'TEACHER', emailVerifiedAt: new Date() },
    create: {
      email: TEACHER_EMAIL,
      name: MOALIMUU_TEACHER.name,
      role: 'TEACHER',
      emailVerifiedAt: new Date(),
      // Display-only seed teacher — real teachers onboard via invitation.
      passwordHash: null,
    },
  });
  await prisma.teacherProfile.upsert({
    where: { userId: teacherUser.id },
    update: { bio: MOALIMUU_TEACHER.bio, headline: MOALIMUU_TEACHER.headline, status: 'ACTIVE' },
    create: { userId: teacherUser.id, bio: MOALIMUU_TEACHER.bio, headline: MOALIMUU_TEACHER.headline },
  });

  for (const course of MOALIMUU_COURSES) {
    const meta = COURSE_META[course.slug];
    if (!meta) throw new Error(`No category mapping for Moalimuu course: ${course.slug}`);
    const curriculum = [
      {
        title: 'Course lessons',
        lessons: course.lessons.map((l) => ({
          title: l.title,
          durationMin: l.durationMin,
          durationSec: l.durationSec,
          preview: l.preview,
          ...(l.videoUrl ? { videoUrl: l.videoUrl } : {}),
          sourceUrl: l.sourceUrl,
        })),
      },
    ];
    const data = {
      title: course.title,
      summary: meta.summary,
      description: meta.description,
      priceCents: 0, // no prices published on moalimuufx.com — listed as free
      level: meta.level,
      language: 'so',
      // Owner approved publishing the real Moalimuu catalogue (2026-12-30).
      // pendingApproval: PUBLISHED on create; an existing status is
      // preserved on re-run so reseeding never unpublishes an approved course.
      outcomes: meta.outcomes,
      curriculum,
      studentsCount: 0, // real enrolment counts are not published — never invented
      isSample: false, // real Moalimuu course content
      categoryId: catMap.get(meta.category)!,
      teacherId: teacherUser.id,
      imageUrl: COURSE_IMAGE[course.slug] ?? `/img/course/${course.slug}.webp`,
      approvalNote: 'Owner approval — real Moalimuu catalogue (docs/content/moalimuu-inventory.md)',
    };
    await prisma.course.upsert({
      where: { slug: course.slug },
      update: { ...data, approvalNote: undefined },
      create: {
        slug: course.slug,
        ...data,
        status: CourseStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });
    console.log(`  ✓ ${course.slug} — ${course.lessons.length} lessons`);
  }

  const counts = {
    categories: await prisma.category.count(),
    courses: await prisma.course.count({ where: { status: 'PUBLISHED' } }),
    teachers: await prisma.teacherProfile.count(),
  };
  console.log('Seed complete:', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
