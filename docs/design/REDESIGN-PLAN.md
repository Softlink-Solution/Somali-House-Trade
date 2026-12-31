# Somali Trade House — Redesign Plan (feat/redesign-red)

Phase 1 deliverable: audit, asset list, tokens, plan. Sources: task message >
`homepage-mockup.png` > `Somali_Trade_House_Homepage_UI_UX_Specification.md`.

> NOTE: the mockup PNG (827×1952, thumbnail resolution) could not be visually
> inspected in this session — findings below rely on the spec + task message.
> Palette sanity-check via pixel sampling: dominant colors are near-black
> (~#05070D family) and soft lavender-white (~#F6F7FA family) — consistent
> with the specified tokens.

## 1. Branch / merge status — CONFLICTS FOUND (needs decision)

Worktree: `H:\Downloads\Somali-House-Trade-redesign`, branch `feat/redesign-red`
created from `feat/homepage-cinematic`, then `git merge origin/dev`.

`origin/dev` is 5 commits ahead (Phase-3 slices 3–5: exams, certificates,
publishing) and `feat/homepage-cinematic` has 20 commits not in dev. Merge is
**in progress with 8 conflicts**:

| File | Conflict type | Assessment |
|---|---|---|
| `apps/api/src/learn/learn.controller.ts` | add/add | dev version is newer (exams/certs endpoints) |
| `apps/api/src/learn/learn.module.ts` | add/add | dev imports CertificatesModule |
| `apps/web/lib/learn-api.ts` | add/add | dev has cert/exam types |
| `apps/web/app/learn/[slug]/page.tsx` | add/add | dev has exam UI |
| `apps/web/app/learn/page.tsx` | content | dev newer |
| `apps/api/prisma/schema.prisma` | content | dev has maxAttempts/cooldown/isBank, Restrict deletes |
| `apps/api/src/app.module.ts` | content | dev registers new modules |
| `packages/shared/src/i18n.ts` | content | BOTH added keys — needs union merge (454 diff lines) |

**Proposed resolution:** take `origin/dev` (theirs) for all API/learn files —
dev contains the complete Phase-3 work; homepage-cinematic only has an earlier
slice. For `i18n.ts`, union-merge (keep homepage `pub.*` keys AND dev's learn
keys). Homepage components are untouched by dev → no conflict there.

## 2. Audit — current homepage vs target

Current `app/page.tsx` sections (feat/homepage-cinematic):
Hero(light, animated EUR/USD chart) → LearningPath(pinned scroll) →
CategoryIndex(light showcase) → FeaturedCourses → ProductStory →
TeacherSpread(portrait cards) → Faq → ClosingScene/footer.

Target: Header → Hero(dark, laptop visual) → Benefits(5) → Browse by
Category(dark, sidebar+3 cards) → Teachers(4/row) → Certificate(3 steps) →
Testimonials+FAQ(side by side) → Final CTA → 4-col footer.

### Features the mockup/spec REMOVES (flagging per phase-1 requirement)
1. **Animated trade-story chart** (`trade-story.tsx`, ~800 lines, the
   EUR/USD 5-stage loop we just built) — replaced by a static hero visual.
   This is the biggest loss; the chart could be preserved inside the course
   detail page or a "how it works" section if you want it back.
2. **LearningPath** pinned-scroll section.
3. **CategoryIndex** interactive showcase + `?cat=` URL state (replaced by
   simpler sidebar filter; can keep `?cat=` deep-linking).
4. **ProductStory** (how-it-works visuals).
5. **FeaturedCourses** section (courses move into Browse-by-Category).
6. **ClosingScene** (replaced by CTA panel + new footer).
7. Light theme overall → dark-first theme. Gold accent → red accent.

### Data reality check (verified against live API)
- Teachers: **1** (Moalimuu, no photo → initials avatar). Spec's 4 teacher
  cards will show 1 real card; layout must look intentional with 1.
- Courses: 7 published, 5 categories. `studentsCount: 0`, `ratingAvg: null`
  everywhere → **no ratings/student counts anywhere** (spec allows hiding).
- Testimonials: **no Testimonial model in Prisma** → section renders nothing;
  FAQ takes full width (per task rules).
- Certificates: real feature exists (Phase-3 slice 4, `verify/[certNo]`) →
  certificate section can be truthful: "complete all lessons and pass the
  final exam".
- Payment methods: none configured → "Coming soon".
- Social links: none in DB → footer "Follow Us" column will be omitted or
  show only real channels (none exist → likely omit column, adjust to 3-col).

## 3. Design tokens (proposal — add to `globals.css` `@theme`)

```css
/* New red-theme tokens (keep existing names where possible) */
--color-brand-red: #F20D25;      /* accents, borders, badges */
--color-brand-red-press: #E00B22;/* button fill w/ white text (AA) */
--color-ink-950: #05070D;        /* near-black sections/footer/hero */
--color-navy-900: #071A4A;       /* dark surfaces, active nav (replaces #001B52 family) */
--color-soft-white: #F6F7FA;     /* light sections (replaces #F7F9FC/surface) */
--color-body-dark: #182033;      /* body text on light */
--color-muted-light: #667085;    /* muted on light (exists) */
--color-muted-dark: #B8C0D0;     /* muted on dark */
--color-line-light: #E6E9F0;     /* borders on light */
--color-line-dark: rgba(255,255,255,.14);
--shadow-light: 0 10px 30px rgba(16,24,40,.08);
--shadow-elev: 0 18px 48px rgba(3,10,30,.18);
--radius-card: 16px; --radius-panel: 22px; --radius-pill: 9999px;
```

Decisions needed:
- **Navy remap**: current site navy `#001B52/#001C53` → new `#071A4A`. Gold
  `#DC8E06` → red. This restyles ALL pages (header is shared) — intended.
- **Fonts**: keep Plus Jakarta Sans (headings) + Inter (body) — both already
  loaded, Inter is the spec's own recommendation. Spec's single-family ideal
  is approximated; flag if you want Manrope instead.
- **Brand line**: task says keep "Learn · Trade · Earn"; spec says
  "Learn · Trade · Grow" → using **Earn** (task wins).
- **Logo**: keep official `public/brand/logo.png` (1536×1024) + emblem.

## 4. Asset list

| Asset | Size needed | Status |
|---|---|---|
| Hero visual: laptop + trading chart + red arrow + currency symbols | ~1600×1100 | **MISSING** → propose hand-built SVG illustration (crisp, lightweight, no cropping of real assets); placeholder until you supply one |
| Certificate artwork (landscape, no personal data) | ~1400×1000 | **MISSING** → propose SVG certificate template using real cert design tokens; placeholder |
| Course thumbnails (16:9) | 960×540 | HAVE — `public/img/course/*.webp` real covers |
| Category images/icons | — | HAVE — `public/img/cat/*.webp` + icons |
| Teacher portraits | 900×700 | PARTIAL — 1 teacher, no photo → styled initials (consistent w/ current) |
| Benefit icons (5) | SVG 64px | HAVE — phosphor/lucide set already in repo |
| Footer world-map decoration | SVG | OPTIONAL — propose simple dot-grid SVG or omit |
| Student avatars / testimonials | — | N/A — section hidden (no data) |
| Logo | SVG/2× | HAVE — `public/brand/logo.png` |

## 5. Section → component mapping

New `components/home/` (redesign): `site-header` (restyle existing),
`hero-red`, `benefits`, `browse-courses` (sidebar filter, client),
`teachers-grid` (reuse TeacherSpread data flow, restyle),
`certificate-steps`, `faq-red` (restyle existing `faq.tsx`),
`final-cta`, `site-footer` (4-col). Shared `ui/` button/badge/eyebrow.

Sub-pages (public only): `/courses`, `/courses/[slug]`, `/teachers`,
`/teachers/[id]`, `/about`, `/contact`, `/privacy`, `/terms`,
`/refund-policy`, `/security`, `/support`, `/verify/[certNo]`,
`/login`, `/register` — each gets compact dark banner + new tokens.
Learn/dashboard/teacher/admin apps: **out of scope** (ask before touching).

## 6. Phase plan (stop for approval each)

- **Phase 1 (this doc)** — audit/assets/tokens/plan + conflict report. ⬅ NOW
- **Phase 2** — resolve merge, tokens in globals.css, header, hero,
  benefits. Screenshots vs mockup + diff list.
- **Phase 3** — browse-by-category, teachers, certificate, testimonials
  (hidden), FAQ, CTA, footer. Screenshots + diffs.
- **Phase 4** — sub-pages restyle. Screenshots + diffs.

Quality gates per phase: EN+SO, 1920/1366/768/360, WCAG AA, keyboard,
reduced motion, 0 console errors, no h-overflow, Lighthouse mobile 90+.

## 7. Open questions

1. Approve merge resolution direction (dev wins API/learn; union i18n)?
2. Mockup not viewable — OK to build from spec alone, or can you describe
   the hero visual / certificate art / overall look?
3. Search icon returns in header — re-add ⌘K palette, or link to
   `/courses?q=`?
4. SVG placeholders for hero visual + certificate art acceptable?
5. Testimonials: confirm fully hidden until real approved quotes exist.
6. Footer "Follow Us": no social URLs exist — omit column (3-col footer)?
