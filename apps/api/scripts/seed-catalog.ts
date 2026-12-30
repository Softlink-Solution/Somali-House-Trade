/**
 * Phase 2 catalogue seed — categories, teacher profiles, published courses.
 * Idempotent: safe to re-run (upserts by slug/email).
 *
 *   pnpm --filter api exec tsx --env-file=.env scripts/seed-catalog.ts
 */
import { PrismaClient, CourseLevel, CourseStatus } from '@prisma/client';

const prisma = new PrismaClient();

type Lesson = { title: string; durationMin: number; preview: boolean };
type Module = { title: string; lessons: Lesson[] };

const CATEGORIES = [
  { slug: 'import-export', name: 'Import & Export', icon: 'ship', sortOrder: 1, description: 'Moving goods across borders — sourcing, shipping, customs and documentation.' },
  { slug: 'e-commerce', name: 'E-commerce & Online Selling', icon: 'shopping-cart', sortOrder: 2, description: 'Selling online with Salla, Facebook, Instagram and WhatsApp.' },
  { slug: 'business-finance', name: 'Business Finance & Payments', icon: 'wallet', sortOrder: 3, description: 'Mobile money, bookkeeping, pricing and managing cash flow.' },
  { slug: 'logistics', name: 'Logistics & Supply Chain', icon: 'truck', sortOrder: 4, description: 'Warehousing, freight, last-mile delivery and inventory.' },
  { slug: 'marketing', name: 'Marketing & Sales', icon: 'megaphone', sortOrder: 5, description: 'Branding, digital marketing and reaching more customers.' },
  { slug: 'entrepreneurship', name: 'Starting a Business', icon: 'rocket', sortOrder: 6, description: 'From idea to registered company — legal, tax and growth.' },
];

const TEACHERS = [
  {
    email: 'teacher@sth.local',
    name: 'Mohamed Ali',
    headline: 'Import-export consultant · 12 years in Gulf trade lanes',
    bio: 'Mohamed has spent over a decade moving goods between Somalia, the Gulf and East Africa. He has cleared hundreds of shipments through Berbera and Dubai ports and now teaches practical import-export skills to Somali traders.',
  },
  {
    email: 'hodan@sth.local',
    name: 'Hodan Ahmed',
    headline: 'E-commerce educator · founded two online stores',
    bio: 'Hodan built and sold two e-commerce businesses serving Somali customers. She teaches online selling, customer service and digital payments from real experience, not theory.',
  },
  {
    email: 'cabdi@sth.local',
    name: 'Cabdi Warsame',
    headline: 'Finance & fintech specialist',
    bio: 'Cabdi works at the intersection of traditional trade and fintech in Hargeisa. He specializes in mobile money systems, cross-border payments and bookkeeping for small traders.',
  },
];

function curriculum(modules: [string, [string, number, boolean][]][]): Module[] {
  return modules.map(([title, lessons]) => ({
    title,
    lessons: lessons.map(([t, durationMin, preview]) => ({ title: t, durationMin, preview })),
  }));
}

const COURSES: {
  slug: string; title: string; summary: string; description: string;
  priceCents: number; level: CourseLevel; language: string;
  category: string; teacher: string; studentsCount: number;
  outcomes: string[]; curriculum: Module[];
}[] = [
  {
    slug: 'zaad-edahab-mobile-money-business',
    title: 'Zaad & eDahab Mastery for Business',
    summary: 'Use mobile money like a pro — payments, wallets, agents and business accounts.',
    description:
      'Almost every Somali customer pays by mobile money. This course teaches you how Zaad and eDahab actually work for business: receiving payments, paying suppliers, using agent networks, avoiding fraud, and reconciling daily takings. Built for traders who want to stop losing money to wrong numbers and fake confirmations.',
    priceCents: 1500,
    level: CourseLevel.BEGINNER,
    language: 'so',
    category: 'business-finance',
    teacher: 'cabdi@sth.local',
    studentsCount: 1240,
    outcomes: [
      'Set up and verify a business mobile money account',
      'Receive and send payments safely, including large amounts',
      'Identify and avoid the most common mobile money scams',
      'Reconcile daily sales against your wallet statements',
      'Pay suppliers and staff through agents and direct transfer',
    ],
    curriculum: curriculum([
      ['How mobile money works in Somalia', [
        ['The mobile money landscape: Zaad, eDahab, others', 12, true],
        ['Wallets, agents and the float system', 15, true],
        ['Fees, limits and timing — what actually happens', 10, false],
      ]],
      ['Business accounts and daily operations', [
        ['Opening and verifying a business wallet', 14, false],
        ['Receiving customer payments professionally', 11, false],
        ['Bulk payments to suppliers and staff', 13, false],
      ]],
      ['Security and fraud prevention', [
        ['Common scams targeting traders', 16, false],
        ['Verification habits that save you money', 9, false],
        ['What to do when something goes wrong', 8, false],
      ]],
    ]),
  },
  {
    slug: 'importing-from-dubai-guide',
    title: 'Importing from Dubai: A Somali Trader\u2019s Guide',
    summary: 'Source, ship and clear goods from Dubai to Berbera or Mogadishu.',
    description:
      'Dubai is the sourcing capital for Somali traders. This course walks the full journey: finding reliable suppliers in Deira and Al Ain, negotiating terms, choosing between air and sea freight, clearing customs in Somalia, and calculating your true landed cost so you never sell at a loss.',
    priceCents: 4900,
    level: CourseLevel.INTERMEDIATE,
    language: 'so',
    category: 'import-export',
    teacher: 'teacher@sth.local',
    studentsCount: 860,
    outcomes: [
      'Find and vet reliable suppliers in Dubai markets',
      'Negotiate prices, MOQ and payment terms confidently',
      'Choose the right freight option and calculate landed cost',
      'Clear goods through Somali customs without delays',
      'Price your goods for profit after all hidden costs',
    ],
    curriculum: curriculum([
      ['Sourcing in Dubai', [
        ['Where traders actually buy: Deira, Al Ain, Dragon Mart', 18, true],
        ['Spotting quality and avoiding counterfeit goods', 15, false],
        ['Negotiation tactics that work in Gulf souks', 20, false],
      ]],
      ['Shipping and logistics', [
        ['Air vs sea freight: real costs compared', 16, false],
        ['Working with freight forwarders', 14, false],
        ['Documentation: invoices, packing lists, B/L', 18, false],
      ]],
      ['Customs and landed cost', [
        ['Somali customs process step by step', 17, false],
        ['Calculating duties, clearing fees and transport', 15, false],
        ['Setting retail prices that protect your margin', 12, false],
      ]],
    ]),
  },
  {
    slug: 'ecommerce-hargeisa-salla-facebook',
    title: 'E-commerce in Hargeisa: Salla, Facebook & WhatsApp',
    summary: 'Launch and run an online store serving Somali customers.',
    description:
      'You do not need a website to sell online in Somalia. This course shows you how real Somali sellers run businesses on Salla, Facebook Marketplace, Instagram and WhatsApp Business — from product photos that sell to delivery coordination and repeat customers.',
    priceCents: 2900,
    level: CourseLevel.BEGINNER,
    language: 'so',
    category: 'e-commerce',
    teacher: 'hodan@sth.local',
    studentsCount: 2110,
    outcomes: [
      'Set up a Salla store or Facebook shop in one afternoon',
      'Take product photos and write listings that convert',
      'Handle orders, payments and delivery coordination',
      'Use WhatsApp Business for customer service at scale',
      'Build a repeat-customer system that grows revenue',
    ],
    curriculum: curriculum([
      ['Choosing your platform', [
        ['Salla vs Facebook vs Instagram: which fits you', 12, true],
        ['Setting up your first Salla store', 20, false],
        ['Creating a Facebook shop that looks professional', 15, false],
      ]],
      ['Selling well online', [
        ['Product photography with just a phone', 18, false],
        ['Writing listings customers actually click', 14, false],
        ['Pricing and running promotions', 13, false],
      ]],
      ['Operations and customers', [
        ['Orders, payments and delivery in practice', 16, false],
        ['WhatsApp Business: templates, labels, automation', 17, false],
        ['Turning buyers into repeat customers', 12, false],
      ]],
    ]),
  },
  {
    slug: 'bookkeeping-small-traders',
    title: 'Bookkeeping for Small Traders',
    summary: 'Simple books that tell you if your business is actually making money.',
    description:
      'Most small traders guess whether they are profitable. This course teaches a simple daily bookkeeping system — cash book, sales daybook, stock register — that any trader can keep on paper or in a spreadsheet, plus how to read your numbers monthly to make better decisions.',
    priceCents: 1900,
    level: CourseLevel.BEGINNER,
    language: 'en',
    category: 'business-finance',
    teacher: 'cabdi@sth.local',
    studentsCount: 640,
    outcomes: [
      'Set up a three-book system in under an hour',
      'Record daily sales, purchases and expenses correctly',
      'Know your true profit — not just cash in the drawer',
      'Spot shrinkage, debt and slow stock early',
      'Produce simple reports for partners or banks',
    ],
    curriculum: curriculum([
      ['The three books', [
        ['Cash book: recording every in and out', 14, true],
        ['Sales daybook and stock register', 16, false],
        ['The mistakes that ruin your books', 10, false],
      ]],
      ['Reading your numbers', [
        ['Daily, weekly and monthly routines', 12, false],
        ['Calculating gross and net profit correctly', 15, false],
        ['Stock valuation: FIFO vs average cost', 13, false],
      ]],
      ['Using your records', [
        ['Pricing from real cost data', 11, false],
        ['Simple reports for partners and lenders', 12, false],
        ['When to hire help or get an accountant', 9, false],
      ]],
    ]),
  },
  {
    slug: 'freight-forwarding-customs-clearance',
    title: 'Freight Forwarding & Customs Clearance',
    summary: 'Move shipments efficiently — forwarders, documents and border clearance.',
    description:
      'For traders moving serious volume, freight forwarding and customs clearance decide whether your goods arrive in days or weeks. Learn how forwarders work, which documents matter, how to read a freight quote, and how to clear goods at Berbera, Mogadishu and Bosaso ports.',
    priceCents: 5900,
    level: CourseLevel.ADVANCED,
    language: 'en',
    category: 'logistics',
    teacher: 'teacher@sth.local',
    studentsCount: 320,
    outcomes: [
      'Choose between sea, air and land freight correctly',
      'Read and negotiate freight forwarder quotes',
      'Prepare complete documentation that clears first time',
      'Navigate Somali port clearance procedures',
      'Track shipments and handle delays or disputes',
    ],
    curriculum: curriculum([
      ['Freight fundamentals', [
        ['Modes of transport and when to use each', 20, true],
        ['How freight forwarders actually work', 18, false],
        ['Incoterms explained for traders', 16, false],
      ]],
      ['Documentation and clearance', [
        ['The document set: B/L, invoice, packing list, COO', 22, false],
        ['Somali customs: procedures and common holds', 19, false],
        ['Port clearance at Berbera, Mogadishu, Bosaso', 17, false],
      ]],
      ['Operations at scale', [
        ['Reading quotes and comparing total cost', 14, false],
        ['Insurance and risk management', 13, false],
        ['Handling delays, damages and claims', 15, false],
      ]],
    ]),
  },
  {
    slug: 'digital-marketing-somali-business',
    title: 'Digital Marketing for Somali Businesses',
    summary: 'Reach customers on Facebook, Instagram, TikTok and Google affordably.',
    description:
      'Your customers are already online. This course teaches a practical marketing system for Somali businesses: building a content plan, running affordable Facebook and TikTok ads, using WhatsApp for follow-up, and measuring what actually brings sales — not just likes.',
    priceCents: 3900,
    level: CourseLevel.INTERMEDIATE,
    language: 'so',
    category: 'marketing',
    teacher: 'hodan@sth.local',
    studentsCount: 1750,
    outcomes: [
      'Build a monthly content plan for your business',
      'Run Facebook and TikTok ad campaigns on small budgets',
      'Create content that converts Somali audiences',
      'Set up WhatsApp follow-up that recovers lost sales',
      'Read basic metrics and double down on what works',
    ],
    curriculum: curriculum([
      ['Foundations', [
        ['Where Somali customers actually are online', 12, true],
        ['Your offer and target customer', 14, false],
        ['Setting a realistic marketing budget', 10, false],
      ]],
      ['Content and ads', [
        ['A simple monthly content system', 16, false],
        ['Facebook ads for beginners: first campaign', 22, false],
        ['TikTok and short video for business', 15, false],
      ]],
      ['Converting and measuring', [
        ['WhatsApp follow-up sequences', 13, false],
        ['Reading insights without getting lost', 12, false],
        ['Common mistakes that waste ad money', 11, false],
      ]],
    ]),
  },
  {
    slug: 'starting-trading-company-legal-tax',
    title: 'Starting a Trading Company: Legal & Tax Basics',
    summary: 'Register, license and structure your business the right way.',
    description:
      'Informality is the biggest risk for growing Somali traders. This course covers business registration, trade licenses, tax obligations, company structures, contracts and the legal basics every trading company needs before scaling.',
    priceCents: 2500,
    level: CourseLevel.BEGINNER,
    language: 'so',
    category: 'entrepreneurship',
    teacher: 'cabdi@sth.local',
    studentsCount: 980,
    outcomes: [
      'Choose the right business structure for your goals',
      'Register your company and get required licenses',
      'Understand your tax and reporting obligations',
      'Write basic contracts that protect you',
      'Know when and how to hire your first employees',
    ],
    curriculum: curriculum([
      ['Choosing a structure', [
        ['Sole trader vs partnership vs company', 15, true],
        ['What registration actually involves', 18, false],
        ['Business names, trade licenses and permits', 14, false],
      ]],
      ['Money and compliance', [
        ['Tax basics for trading companies', 17, false],
        ['Bank accounts, records and audits', 13, false],
        ['Insurance and risk for importers', 11, false],
      ]],
      ['People and growth', [
        ['Hiring, contracts and basic HR', 16, false],
        ['Partnerships and joint ventures', 12, false],
        ['Scaling without losing control', 14, false],
      ]],
    ]),
  },
  {
    slug: 'export-readiness-gulf-markets',
    title: 'Export Readiness: Selling to Gulf Markets',
    summary: 'Prepare Somali products and services for UAE, Saudi and Qatar buyers.',
    description:
      'The Gulf market pays premium prices — but only for suppliers who meet its standards. This advanced course covers product standards, halal certification, buyer discovery, B2B negotiation, export documentation and building a reliable export operation.',
    priceCents: 6900,
    level: CourseLevel.ADVANCED,
    language: 'en',
    category: 'import-export',
    teacher: 'teacher@sth.local',
    studentsCount: 210,
    outcomes: [
      'Assess whether your product can meet Gulf standards',
      'Obtain halal and quality certifications',
      'Find and approach serious B2B buyers',
      'Negotiate export terms, Incoterms and payment security',
      'Build documentation and logistics for repeat orders',
    ],
    curriculum: curriculum([
      ['Market and standards', [
        ['Gulf buyer expectations by product category', 20, true],
        ['Halal and quality certification pathways', 18, false],
        ['Pricing for export vs domestic', 15, false],
      ]],
      ['Finding buyers', [
        ['Trade shows, agents and online B2B channels', 17, false],
        ['Cold outreach that gets replies', 14, false],
        ['Sample orders and trial shipments', 13, false],
      ]],
      ['Executing exports', [
        ['LCs, advance payments and secure terms', 19, false],
        ['Export documentation pack', 16, false],
        ['Logistics, warehousing and after-sales', 15, false],
      ]],
    ]),
  },
  {
    slug: 'whatsapp-business-customer-service',
    title: 'WhatsApp Business & Customer Service',
    summary: 'Free course — turn WhatsApp into your best salesperson.',
    description:
      'WhatsApp is where Somali commerce happens. This free course shows you how to set up WhatsApp Business properly: catalog, quick replies, labels, broadcast lists, and the customer-service habits that turn one-time buyers into loyal customers.',
    priceCents: 0,
    level: CourseLevel.BEGINNER,
    language: 'so',
    category: 'e-commerce',
    teacher: 'hodan@sth.local',
    studentsCount: 3420,
    outcomes: [
      'Set up WhatsApp Business with catalog and profile',
      'Use labels, quick replies and away messages',
      'Run broadcast lists without getting banned',
      'Handle complaints and difficult customers',
      'Build a follow-up routine that brings customers back',
    ],
    curriculum: curriculum([
      ['Setup', [
        ['Business profile, catalog and hours', 10, true],
        ['Labels and organization for orders', 8, false],
        ['Quick replies and greeting messages', 9, false],
      ]],
      ['Selling on WhatsApp', [
        ['Broadcast lists done right', 12, false],
        ['Status updates that sell', 8, false],
        ['Moving chats to payment and delivery', 11, false],
      ]],
      ['Service excellence', [
        ['Response times that win customers', 9, false],
        ['Handling complaints gracefully', 10, false],
        ['Turning buyers into regulars', 12, false],
      ]],
    ]),
  },
  {
    slug: 'inventory-cash-flow-management',
    title: 'Inventory & Cash Flow Management',
    summary: 'Stop tying up money in stock you cannot sell.',
    description:
      'Dead stock and cash stuck in inventory kill more Somali businesses than bad products do. Learn stock counting, reorder points, ABC analysis, aging stock and simple cash-flow forecasting — practical systems you can run on a notebook.',
    priceCents: 3500,
    level: CourseLevel.INTERMEDIATE,
    language: 'so',
    category: 'business-finance',
    teacher: 'cabdi@sth.local',
    studentsCount: 540,
    outcomes: [
      'Count stock accurately and find shrinkage',
      'Set reorder points that prevent stockouts',
      'Identify dead stock and liquidate it wisely',
      'Forecast cash flow 30–90 days ahead',
      'Balance inventory investment against growth',
    ],
    curriculum: curriculum([
      ['Counting and control', [
        ['Stock counts that actually work', 14, true],
        ['Finding shrinkage: theft, damage, errors', 13, false],
        ['ABC analysis for your shelves', 12, false],
      ]],
      ['Reordering smart', [
        ['Reorder points and safety stock', 15, false],
        ['Seasonal buying for Somali markets', 14, false],
        ['Supplier terms and payment timing', 12, false],
      ]],
      ['Cash flow', [
        ['The 13-week cash flow forecast', 18, false],
        ['Matching payments to collections', 13, false],
        ['When to invest in stock vs keep cash', 11, false],
      ]],
    ]),
  },
  {
    slug: 'cross-border-payments-binance-banks',
    title: 'Cross-Border Payments: Binance & Banking',
    summary: 'Move money internationally — crypto rails, banks and compliance basics.',
    description:
      'Importers and exporters constantly move money across borders. This course explains how international payments actually work: correspondent banking, SWIFT, crypto rails like Binance Pay, fees, timing, FX risk, and staying compliant with Somali and international rules.',
    priceCents: 4500,
    level: CourseLevel.INTERMEDIATE,
    language: 'en',
    category: 'business-finance',
    teacher: 'cabdi@sth.local',
    studentsCount: 430,
    outcomes: [
      'Understand how international payments travel',
      'Compare banks, hawala and crypto rails on cost and speed',
      'Use Binance Pay and crypto off-ramps safely',
      'Manage FX risk on multi-currency deals',
      'Keep records that satisfy compliance requirements',
    ],
    curriculum: curriculum([
      ['How money moves', [
        ['Correspondent banking and SWIFT explained', 18, true],
        ['Hawala and informal value transfer', 14, false],
        ['Crypto rails: Binance Pay and stablecoins', 20, false],
      ]],
      ['Costs and risk', [
        ['Fees, spreads and hidden costs compared', 15, false],
        ['Timing: what affects settlement speed', 11, false],
        ['FX risk and when to hedge', 13, false],
      ]],
      ['Compliance', [
        ['AML/KYC basics for traders', 16, false],
        ['Documentation and record keeping', 12, false],
        ['Building a payments policy for your company', 14, false],
      ]],
    ]),
  },
  {
    slug: 'building-brand-somali-products-global',
    title: 'Building a Brand: Somali Products Go Global',
    summary: 'Turn \u201cMade in Somalia\u201d into a premium brand story.',
    description:
      'Somali products — camel milk, frankincense, textiles, seafood — have global appeal. This course teaches how to build a brand around them: positioning, packaging, storytelling, certifications, and reaching diaspora and international buyers who pay premium prices.',
    priceCents: 5500,
    level: CourseLevel.ADVANCED,
    language: 'so',
    category: 'marketing',
    teacher: 'hodan@sth.local',
    studentsCount: 280,
    outcomes: [
      'Position your product for premium international buyers',
      'Design packaging that tells the Somali story',
      'Use storytelling and content to build demand',
      'Navigate certifications buyers require',
      'Reach diaspora and export buyers directly',
    ],
    curriculum: curriculum([
      ['Brand foundations', [
        ['What makes Somali products premium', 16, true],
        ['Positioning and brand story', 18, false],
        ['Naming, visual identity and packaging', 20, false],
      ]],
      ['Reaching buyers', [
        ['Diaspora marketing channels', 15, false],
        ['B2B storytelling for international buyers', 17, false],
        ['Trade shows and buyer missions', 13, false],
      ]],
      ['Operations', [
        ['Certifications: organic, halal, origin', 16, false],
        ['Consistency at scale', 12, false],
        ['Protecting your brand internationally', 14, false],
      ]],
    ]),
  },
];

async function main() {
  console.log('Seeding catalogue…');

  const catMap = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, icon: c.icon, sortOrder: c.sortOrder },
      create: c,
    });
    catMap.set(c.slug, row.id);
  }

  const teacherMap = new Map<string, string>();
  for (const t of TEACHERS) {
    const user = await prisma.user.upsert({
      where: { email: t.email },
      update: { name: t.name, role: 'TEACHER', emailVerifiedAt: new Date() },
      create: {
        email: t.email,
        name: t.name,
        role: 'TEACHER',
        emailVerifiedAt: new Date(),
        // Display-only seed teachers — real teachers onboard via invitation.
        passwordHash: null,
      },
    });
    await prisma.teacherProfile.upsert({
      where: { userId: user.id },
      update: { bio: t.bio, headline: t.headline, status: 'ACTIVE' },
      create: { userId: user.id, bio: t.bio, headline: t.headline },
    });
    teacherMap.set(t.email, user.id);
  }

  for (const { category: _cat, teacher: _t, ...course } of COURSES) {
    const categoryId = catMap.get(_cat)!;
    const teacherId = teacherMap.get(_t)!;
    await prisma.course.upsert({
      where: { slug: course.slug },
      update: {
        title: course.title,
        summary: course.summary,
        description: course.description,
        priceCents: course.priceCents,
        level: course.level,
        language: course.language,
        status: CourseStatus.PUBLISHED,
        outcomes: course.outcomes,
        curriculum: course.curriculum,
        studentsCount: course.studentsCount,
        isSample: true,
        categoryId,
        teacherId,
        publishedAt: new Date(),
      },
      create: {
        ...course,
        isSample: true,
        status: CourseStatus.PUBLISHED,
        categoryId,
        teacherId,
        publishedAt: new Date(),
      },
    });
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
