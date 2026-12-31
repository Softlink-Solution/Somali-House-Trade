# Somali Trade House — Homepage UI/UX Component Specification

**Document type:** Frontend implementation and design handoff  
**Product:** Somali Trade House — Forex Trading Education  
**Design direction:** Premium fintech / trading academy  
**Primary brand palette:** Black, deep navy, white, and vivid red  
**Brand line:** Learn · Trade · Grow

---

## 1. Purpose and implementation notes

This document describes the full homepage shown in the latest portrait redesign reference, section by section and component by component. It is intended to guide a frontend developer or design team rebuilding the page as a responsive, accessible, production-quality website.

The supplied reference is a tall visual mockup, not a source design file. It does not expose exact CSS values, font files, breakpoints, or original asset dimensions. Therefore:

- Measurements below are **recommended implementation measurements**, not claims about hidden source CSS.
- Desktop dimensions use a **1440 px viewport** as the baseline.
- Tablet and mobile values are responsive targets and should be tuned during browser testing.
- Use the actual supplied Somali Trade House logo where available. Do not redraw, distort, recolour, or replace the official logo.
- Replace illustrative teacher portraits, testimonials, course figures, ratings, and performance claims with verified business data before publishing.
- The design reference uses a portrait composition for presentation; the live website should be a responsive, vertically scrolling page rather than a fixed portrait canvas.

## 2. Global design system

### 2.1 Brand identity

The page uses a high-contrast visual identity:

- **Primary red:** `#F20D25` — primary buttons, highlights, badges, active states, chart accents.
- **Deep navy:** `#071A4A` — secondary dark surfaces and selected navigation states.
- **Near-black:** `#05070D` — dark section backgrounds, footer, and cinematic hero areas.
- **White:** `#FFFFFF` — light section backgrounds and text on dark surfaces.
- **Soft white:** `#F6F7FA` — light section backgrounds and cards.
- **Body text on light:** `#182033`.
- **Muted text on light:** `#667085`.
- **Muted text on dark:** `#B8C0D0`.
- **Borders on light:** `#E6E9F0`.
- **Borders on dark:** `rgba(255,255,255,.14)`.

Use red as an accent, not as a large background everywhere. Dark surfaces should retain sufficient contrast and avoid excessive glow.

### 2.2 Typography

Recommended font family: **Inter**, **Manrope**, or a similar modern geometric sans-serif. Use one family consistently, with a strong weight range.

| Role | Desktop recommendation | Weight | Line height |
|---|---:|---:|---:|
| Hero headline | 58–68 px | 750–850 | 0.98–1.08 |
| Section heading | 36–44 px | 700–800 | 1.1–1.2 |
| Card heading | 18–22 px | 650–750 | 1.2 |
| Body lead | 17–19 px | 400–500 | 1.45–1.6 |
| Body text | 14–16 px | 400–500 | 1.45–1.65 |
| Navigation | 13–15 px | 550–650 | 1.2 |
| Eyebrow / badge | 10–12 px | 650–750 | 1.2 |
| Metadata | 11–13 px | 450–600 | 1.3 |

Mobile typography should scale down fluidly. Avoid setting every heading to a fixed desktop size; use `clamp()` where practical.

### 2.3 Layout grid and spacing

- Desktop content max-width: **1240 px**.
- Wide hero / footer max-width: **1320 px**.
- Desktop horizontal page padding: **48–64 px**.
- Tablet horizontal padding: **28–36 px**.
- Mobile horizontal padding: **18–22 px**.
- Desktop grid: 12 columns with a 20–24 px gutter.
- Card grid gap: 18–24 px.
- Standard section vertical padding: 72–96 px desktop; 52–68 px tablet; 40–52 px mobile.
- Small component spacing: 8, 12, 16, 20, 24, 32 px.
- Large section spacing: 48, 64, 80, 96 px.

### 2.4 Shape, borders, and elevation

- Small controls: 8–10 px radius.
- Standard cards: 14–18 px radius.
- Large feature panels: 20–26 px radius.
- Pill buttons and badges: 999 px radius.
- Light card border: 1 px solid `#E6E9F0`.
- Dark card border: 1 px solid `rgba(255,255,255,.12)`.
- Light shadow: `0 10px 30px rgba(16,24,40,.08)`.
- Elevated shadow: `0 18px 48px rgba(3,10,30,.18)`.
- Red glow should be subtle and reserved for active or featured elements.

### 2.5 Iconography

Use one consistent icon family, such as Lucide. Icons should generally be 16–22 px, with 1.8–2 px stroke. Use filled red icons only for key feature illustrations. Do not mix unrelated icon styles.

---

## 3. Page structure and section order

The homepage is composed of the following sections:

1. Global header and navigation
2. Hero / primary introduction
3. Academy benefits / trust features
4. Browse courses by category
5. Our teachers
6. Certification process
7. Student testimonials
8. Frequently asked questions
9. Final call-to-action
10. Footer

Recommended desktop page width: 1440 px viewport with a 1240 px content container. The total page height is content-driven and should not be fixed.

---

## 4. Component 01 — Global header and navigation

### Purpose
Provide persistent brand recognition and clear routes to the most important pages and conversion actions.

### Layout
- Full-width horizontal header.
- Desktop height: **72–84 px**.
- Content max-width: **1320 px**.
- Horizontal inner padding: 24–40 px.
- Three primary groups: brand at left, navigation in the centre, account actions at right.
- Header background: near-black or transparent over the hero, depending on the final implementation.
- Add a subtle bottom border or background blur only if needed for legibility.

### Brand block
- Logo display width: **150–180 px** desktop.
- Logo display height: **34–44 px**; preserve original aspect ratio.
- Include the brand line “Learn · Trade · Grow” only if it is part of the approved logo lockup.
- On mobile, logo width: **125–145 px**.

### Navigation links
Recommended links:
- Home
- Courses
- Teachers
- About
- Contact

Specifications:
- Desktop link gap: 22–30 px.
- Font size: 13–15 px.
- Active page uses a red pill or red text treatment.
- Dropdown indicators should be small and aligned to the text baseline.
- Each link must have a real destination and keyboard-accessible focus state.

### Account actions
- Search icon button: 38–42 px square.
- Login button: 42–46 px high, outlined or low-emphasis.
- Get Started button: 42–46 px high, red filled, with right arrow.
- Button horizontal padding: 16–20 px.

### Responsive behaviour
- Tablet: retain logo and primary CTA; collapse secondary links if necessary.
- Mobile: use a 60–68 px header with logo, menu trigger, and optionally a compact CTA.
- Mobile menu opens a full-width panel or drawer with clear close control, links, and account actions.
- Keep focus trapped in the open menu and restore focus to the trigger when closed.

---

## 5. Component 02 — Hero section

### Purpose
Explain the academy's value proposition immediately and drive visitors toward course discovery or free learning.

### Layout
- Full-width, dark cinematic background.
- Desktop minimum height: **560–640 px**.
- Inner container: 1240–1320 px.
- Two-column composition:
  - Left content: approximately 44–48% width.
  - Right visual: approximately 52–56% width.
- Vertical alignment: centre.
- Use a subtle chart-grid or candlestick texture behind the content, with low opacity.

### Left content stack
1. Eyebrow label: “FOREX TRADING EDUCATION”
2. Main headline: “Learn Forex Trading, Step by Step”
3. Supporting paragraph
4. Primary and secondary CTA buttons
5. Trust / platform metrics row

### Eyebrow
- Height: 24–28 px.
- Border: 1 px red.
- Pill radius.
- Horizontal padding: 12–14 px.
- Text: 10–12 px uppercase, with slight letter spacing.
- Use a small red accent or dot if appropriate.

### Main headline
- Desktop width: 540–600 px.
- Font size: 58–68 px.
- Line height: approximately 1.0.
- Weight: 800.
- White text with the phrase “Step by Step” in brand red.
- Mobile font size: 40–48 px, with a controlled line break.

### Supporting paragraph
- Maximum width: 500 px.
- Font size: 16–18 px.
- Line height: 1.5.
- Text colour: soft white / muted white.
- Keep the copy to 2–4 short lines on desktop.

### CTA buttons
- Primary: “Browse Courses”
  - Height: 48–54 px.
  - Red fill, white text, pill radius.
  - Horizontal padding: 20–24 px.
  - Include a right arrow.
- Secondary: “Start Learning Free”
  - Height: 48–54 px.
  - Transparent or dark fill, light border.
  - Include play icon.
- Gap between buttons: 12–16 px.
- Stack vertically on narrow mobile screens if needed.

### Metrics row
- Three compact metrics, for example students, courses, and rating.
- Use only verified values.
- Each item: icon + bold number + short label.
- Gap: 18–28 px.
- Top margin: 24–30 px.
- On mobile, allow wrapping into two rows.

### Right-side hero visual
- Main asset: high-quality laptop / monitor showing a trading chart.
- Desktop visual width: 600–680 px.
- Preserve chart readability at common desktop widths.
- Add a red upward arrow as a supporting visual element.
- Currency symbols may be used as decorative foreground elements, but must not obscure the screen.
- Add controlled red highlights and reflections; avoid excessive glow.
- The asset should be a real optimized image or carefully composed graphic, not a screenshot of the whole page.

### Hero background and divider
- Background: near-black with subtle navy and red gradients.
- Optional chart candles in the background at 5–12% opacity.
- Bottom edge may use a gentle curved or diagonal white transition.
- Ensure the transition does not clip content.

### Responsive behaviour
- Tablet: reduce visual width and headline scale; preserve the two-column layout only when both columns remain readable.
- Mobile: stack copy first and visual second; use a 360–430 px wide visual container.
- Avoid placing decorative currency symbols over important copy or controls.
- Hero height should be content-driven on mobile.

---

## 6. Component 03 — Academy benefits / trust features

### Purpose
Communicate the core learning benefits directly after the hero and reinforce confidence.

### Section layout
- Full-width white or soft-white surface.
- Desktop vertical padding: 54–72 px.
- Centered eyebrow and section heading.
- Five benefit cards in one row on wide desktop.
- Container max-width: 1240 px.

### Heading block
- Eyebrow: “WHY CHOOSE SOMALI TRADE HOUSE”.
- Section heading: “Your Trusted Forex Trading Academy”.
- Supporting line: one short sentence about learning experience and support.
- Heading font size: 34–40 px desktop.
- Center-aligned.

### Benefit card
Five cards:
1. Expert-Led Courses
2. Video Tutorials
3. Proven Strategies
4. Certificate Included
5. 24/7 Support

Recommended dimensions:
- Desktop width: 220–235 px each, depending on container and gaps.
- Height: 128–150 px.
- Padding: 18–22 px.
- Radius: 14–18 px.
- Background: white.
- Border: 1 px light grey.
- Shadow: subtle.

Internal layout:
- Red icon: 28–34 px.
- Heading: 15–17 px, bold.
- Description: 12–13 px, muted.
- Center-align content.

### Responsive behaviour
- Tablet: 2 or 3 cards per row.
- Mobile: horizontal scroll or a 2-column grid.
- If horizontally scrollable, show a visual hint that more cards are available.

---

## 7. Component 04 — Browse courses by category

### Purpose
Help visitors discover the right learning pathway by skill level or subject.

### Section layout
- Full-width near-black background.
- Desktop vertical padding: 68–84 px.
- Content max-width: 1240 px.
- Header row at top: section title and “View All Courses” action.
- Main content below: category sidebar and course cards.

### Section header
- Eyebrow: “OUR COURSES”.
- Heading: “Browse by Category”.
- Description: short explanation of course range.
- View All Courses button aligned right on desktop.
- On mobile, place the button below the intro or make it full width.

### Main grid
- Desktop: 240–260 px sidebar + remaining card area.
- Gap: 20–24 px.
- Course cards: 3 columns where available.
- Tablet: sidebar becomes a horizontal category filter above the cards.
- Mobile: one card per row or horizontally scrollable cards.

### Category sidebar
Suggested categories:
- All Courses
- Beginner
- Intermediate
- Advanced
- Trading Strategies
- Risk Management
- Psychology

Dimensions:
- Width: 230–250 px.
- Item height: 38–44 px.
- Vertical gap: 4–6 px.
- Active item uses red fill, white text, and a right arrow.
- Inactive items use transparent background and muted white text.
- Icon size: 16–18 px.

Interaction:
- Selecting a category filters the visible course cards.
- Show the selected state accessibly using `aria-pressed` or an equivalent tab/filter pattern.
- Provide an empty state if no courses match.

### Course card
Three example cards:
- Forex Basics — Beginner
- Technical Analysis — Intermediate
- Advanced Trading Strategies — Advanced

Recommended desktop dimensions:
- Width: 250–285 px.
- Height: 300–340 px.
- Radius: 14–18 px.
- Background: dark navy / charcoal.
- Border: subtle light border.
- Padding: 10–14 px.

Internal structure:
1. Level badge at top-left of image.
2. Course thumbnail: 100–130 px high, full card width.
3. Course title.
4. One- or two-line summary.
5. Rating and student count, only when verified.
6. Enrol Now button.

Thumbnail:
- Aspect ratio: approximately 16:9.
- `object-fit: cover`.
- Use trading charts or relevant educational imagery.
- Add a subtle dark overlay only if needed for badge contrast.

Card typography:
- Title: 16–18 px, bold.
- Description: 12–14 px.
- Metadata: 11–12 px.
- Button: 40–44 px high, full width.

### Interaction
- Entire card may link to the course detail page, but avoid nested clickable controls.
- Enrol Now must navigate to the correct course or enrolment flow.
- Category filter should update without a full page reload where possible.

---

## 8. Component 05 — Our teachers

### Purpose
Build trust by introducing the educators and allowing visitors to understand their expertise.

### Section layout
- Full-width white / soft-white background.
- Desktop vertical padding: 68–84 px.
- Centered heading and supporting line.
- Four teacher cards in one row on wide desktop.
- Container max-width: 1240 px.
- Card gap: 18–24 px.

### Section heading
- Eyebrow: “OUR TEACHERS”.
- Heading: “Learn from the Best”.
- Supporting line: “Our expert instructors are experienced traders and educators, dedicated to your success.”
- Heading size: 34–40 px desktop.
- Supporting line max-width: 620 px.

### Teacher card
The reference shows four cards. Use the following as example content only; replace names and roles with confirmed instructor information:
- Abdinasir Ismail — Forex Mentor & Trader
- Fadumo Hassan — Trading Educator
- Mohamed Ali — Market Strategist
- Amina Yusuf — Trading Coach

Recommended dimensions:
- Desktop width: 270–290 px.
- Height: 300–340 px.
- Tablet width: 240–280 px.
- Mobile: full-width or two-column cards depending on available width.
- Radius: 16–20 px.
- Background: white.
- Border: 1 px `#E7EAF0`.
- Shadow: `0 10px 30px rgba(16,24,40,.07)`.
- Overflow: hidden.

### Portrait area
- Height: 150–175 px.
- Full card width.
- Image aspect ratio: approximately 16:9 or 5:4, depending on the portrait.
- Use authentic, approved teacher portraits.
- `object-fit: cover`; position each image to keep the face visible.
- Keep image treatment consistent across all cards.
- A very subtle pale chart pattern may sit behind the portrait, but should not compete with the person.

### Teacher information
- Name: 16–18 px, bold, centered.
- Role: 12–14 px, red accent, centered.
- Optional short biography: 12–13 px, 2–3 lines.
- Optional expertise tags: small neutral pills.
- Optional years of experience or credentials only when verified.

### Rating row
- Use five red stars only if the teacher has a legitimate, defined rating.
- If there is no rating system, replace stars with expertise tags or omit the row.
- Star size: 13–15 px.
- Gap: 2–4 px.

### Social links
- YouTube, Telegram, LinkedIn or other approved public profiles.
- Icon button: 28–32 px square.
- Gap: 8 px.
- Use actual profile URLs.
- Add accessible labels such as “Mohamed Ali on LinkedIn”.

### Card interaction
- Optional “View Profile” link or button.
- Card should not imply a verified endorsement or credential that has not been confirmed.
- Social icons must open the correct public profiles.

### Responsive behaviour
- Desktop: 4 columns.
- Tablet: 2 columns.
- Mobile: 1 column or a swipeable carousel; ensure cards remain readable and keyboard accessible.
- Keep card heights consistent within each row.

---

## 9. Component 06 — Certification process

### Purpose
Explain how a student progresses from course registration to course completion and certification.

### Section layout
- Full-width near-black background with red chart accents.
- Desktop vertical padding: 72–88 px.
- Two-column layout:
  - Left: certificate artwork, approximately 44–48%.
  - Right: heading and three-step process, approximately 52–56%.
- Container max-width: 1240 px.
- Optional curved red/white section divider.

### Certificate artwork
- Recommended display width: 480–540 px.
- Keep certificate within a landscape frame.
- Use a genuine sample certificate design approved by the academy.
- Do not show a real student's personal details without permission.
- Add a soft shadow and slight rotation only if it does not reduce legibility.

### Process content
Eyebrow: “GET CERTIFIED”  
Heading: “From Signup to Certificate in Three Simple Steps”

Three steps:
1. Choose a Course
2. Learn at Your Pace
3. Get Your Certificate

### Step layout
- Desktop: horizontal sequence.
- Each step: 150–190 px wide.
- Step number: 34–40 px red circle.
- Step title: 15–17 px bold.
- Description: 12–14 px.
- Arrow between steps: 22–28 px.
- Mobile: vertical sequence with a connector line.

### CTA
- Label: “Start Learning Now”.
- Height: 44–48 px.
- Red fill, white text, arrow icon.
- Link to course catalogue or registration.

### Accuracy requirement
Clearly state the actual requirements for receiving a certificate. Do not promise a certificate merely for registration if course completion or assessment is required.

---

## 10. Component 07 — Student testimonials

### Purpose
Present authentic student feedback and reinforce confidence in the academy.

### Section layout
- White / soft-white background.
- Desktop padding: 56–72 px.
- Centered heading or left-aligned heading depending on final composition.
- Three testimonial cards in one row.
- Container max-width: 1240 px.

### Testimonial card
Recommended dimensions:
- Width: 360–390 px.
- Height: 150–190 px.
- Padding: 18–22 px.
- Radius: 14–18 px.
- Border: 1 px light grey.
- Background: white.
- Shadow: subtle.

Internal structure:
- Student avatar: 40–48 px circle.
- Quote: 13–15 px, line height 1.45–1.6.
- Student name: 13–14 px bold.
- Student role / course: 11–12 px muted.
- Rating: optional and only if genuine.

### Carousel behaviour
- Desktop: three visible cards.
- Tablet: two visible cards.
- Mobile: one visible card.
- Include previous/next controls and accessible pagination indicators.
- Support keyboard navigation and reduced-motion preferences.
- Do not autoplay by default.

### Content governance
Use testimonials only with permission and preserve the student's intended meaning. Do not invent names, results, returns, or financial outcomes.

---

## 11. Component 08 — Frequently asked questions

### Purpose
Answer common questions and reduce uncertainty before registration.

### Layout
- Can share the same light background as testimonials.
- Desktop: two-column layout:
  - Left: FAQ title, short description, View All FAQs button.
  - Right: accordion list.
- Column ratio: approximately 38% / 62%.
- Gap: 32–48 px.
- Mobile: stack title above accordion.

### FAQ title block
- Eyebrow: “FAQ”.
- Heading: “Frequently Asked Questions”.
- Description: 2–3 lines.
- Button: “View All FAQs”.

### Accordion items
Example questions:
- Do I need prior experience to start?
- Can I get a certificate?
- How long do I have access to the courses?
- What payment methods do you accept?

Dimensions:
- Row minimum height: 48–56 px.
- Horizontal padding: 16–20 px.
- Vertical padding: 12–16 px.
- Border radius: 10–12 px.
- Gap between items: 8–10 px.
- Question text: 14–15 px, medium weight.
- Expand/collapse icon: 18–20 px.

### Interaction and accessibility
- Use a real accordion pattern.
- Trigger must be a button.
- Set `aria-expanded` and associate the trigger with its answer panel.
- Enter and Space should toggle the panel.
- Allow one or multiple panels open according to the product decision; one open at a time is a simple default.
- Animate height carefully and respect reduced-motion settings.

---

## 12. Component 09 — Final call-to-action

### Purpose
Give visitors one clear final opportunity to begin learning.

### Layout
- Wide dark panel placed immediately above the footer.
- Desktop height: 110–140 px.
- Container max-width: 1240 px.
- Internal padding: 22–32 px.
- Radius: 16–20 px.
- Background: near-black with a subtle red glow or chart accent.

### Content
- Brand icon or red chart mark at left.
- Heading: “Ready to learn Forex Trading?”
- Supporting line: “Join thousands of learners and start your journey today!” Use only if the scale claim is verified; otherwise use “Start building your trading knowledge today.”
- CTA: “Get Started Now”.

### Dimensions
- Icon / brand mark: 54–68 px.
- Heading: 24–30 px.
- Supporting line: 13–15 px.
- CTA height: 46–52 px.
- CTA width: 170–210 px.

### Responsive behaviour
- Desktop: horizontal alignment.
- Mobile: stack content and button, with button full width.
- Maintain sufficient contrast and a large touch target.

---

## 13. Component 10 — Footer

### Purpose
Provide secondary navigation, support routes, social links, legal information, and a final brand impression.

### Layout
- Full-width near-black background.
- Desktop vertical padding: 44–56 px.
- Container max-width: 1240 px.
- Top area uses four columns:
  1. Brand and short description
  2. Quick Links
  3. Support
  4. Follow Us
- A subtle world map or abstract trading-network graphic may sit at the far right as decoration.

### Brand column
- Logo width: 150–180 px.
- Description width: 240–280 px.
- Body font: 12–14 px.
- Text colour: muted white.

### Quick Links
- Home
- Courses
- About
- Contact

### Support
- FAQ
- Help Center
- Contact Us

### Follow Us
- Approved social channels only.
- Icon buttons: 34–38 px.
- Gap: 10–12 px.
- Each link must have an accessible name and correct destination.

### Bottom legal row
- Top border: 1 px subtle white transparency.
- Copyright line on left.
- Privacy Policy and Terms of Service on right.
- Font size: 11–12 px.
- On mobile, stack and centre or left-align the content.

### Footer decoration
- Optional low-contrast world map.
- Keep decorative opacity low (approximately 8–15%).
- Hide purely decorative imagery from screen readers.

---

## 14. Reusable UI components

### 14.1 Primary button
- Height: 44–54 px.
- Horizontal padding: 18–24 px.
- Red background.
- White text.
- Radius: 999 px.
- Font size: 13–15 px, weight 650–700.
- Hover: slightly darker red and a subtle elevation.
- Focus: visible 2–3 px outline with offset.
- Disabled: muted fill and disabled cursor/state.

### 14.2 Secondary button
- Height: 44–54 px.
- Transparent or dark background.
- 1 px border.
- White text on dark surfaces; dark text on light surfaces.
- Same typography and radius as primary button.

### 14.3 Eyebrow label
- 10–12 px uppercase.
- Weight: 650–750.
- Letter spacing: 0.04–0.08 em.
- Red border or red text.
- Use consistently above section headings.

### 14.4 Badge / chip
- Height: 22–26 px.
- Horizontal padding: 9–12 px.
- Radius: 999 px.
- Font size: 10–12 px.
- Red fill for level or featured status; neutral fill for secondary metadata.

### 14.5 Card
- Use consistent padding and radius.
- Include a clear content hierarchy.
- Avoid unnecessary nested borders.
- Ensure hover states do not cause layout shifts.

### 14.6 Icon button
- Minimum touch target: 40 × 40 px desktop; 44 × 44 px mobile.
- Icon size: 18–20 px.
- Visible hover and keyboard focus state.
- Add an accessible label when the icon has no visible text.

---

## 15. Responsive breakpoint specification

Use content-driven breakpoints; these are recommended starting points.

| Breakpoint | Viewport | Layout guidance |
|---|---:|---|
| Small mobile | 320–374 px | One-column layout; compact header; 18 px side padding |
| Mobile | 375–599 px | One-column cards; stacked hero; 20 px side padding |
| Large mobile | 600–767 px | Two-column cards where content permits |
| Tablet | 768–1023 px | Two-column sections; collapsed or simplified navigation |
| Desktop | 1024–1279 px | Standard desktop layout with reduced gaps |
| Wide desktop | 1280 px and above | Full multi-column layout; max-width container |

### Section-specific responsive rules

- Header: desktop links collapse into a mobile menu.
- Hero: two columns on desktop, stacked on mobile.
- Benefits: five cards on wide desktop, 2–3 columns on smaller screens.
- Course category: sidebar on desktop, horizontal filter on tablet/mobile.
- Course cards: three columns desktop, two tablet, one mobile.
- Teachers: four columns desktop, two tablet, one mobile.
- Certification: two columns desktop, vertical stack mobile.
- Testimonials: three cards desktop, two tablet, one mobile.
- FAQ: two columns desktop, one column mobile.
- CTA: horizontal desktop, stacked mobile.
- Footer: four columns desktop, two tablet, one mobile.

---

## 16. Interaction and UX requirements

1. All navigation links must lead to valid routes or page sections.
2. Course category controls must filter the actual course collection.
3. Course cards must open the correct course detail page.
4. Enrolment buttons must use a real enrolment or registration flow.
5. Teacher profile links and social icons must use verified destinations.
6. Testimonial controls must work with mouse, touch, and keyboard.
7. FAQ accordion rows must expand and collapse accessibly.
8. Login and Get Started must route to the correct authentication or onboarding pages.
9. Buttons must have hover, focus, active, loading, and disabled states where relevant.
10. Use clear feedback for form submission, enrolment, and authentication errors.
11. Avoid fake counters or fabricated social proof.
12. Do not use motion that interferes with reading or accessibility.

---

## 17. Accessibility requirements

- Target WCAG 2.2 AA.
- Maintain at least 4.5:1 contrast for normal text and 3:1 for large text and essential UI graphics.
- Provide visible keyboard focus indicators.
- Use semantic landmarks: `header`, `nav`, `main`, `section`, and `footer`.
- Use one H1 for the page, followed by logical H2 and H3 hierarchy.
- Provide meaningful alt text for informative images; use empty alt text for decorative images.
- Do not communicate course level or status through colour alone.
- Ensure touch targets are at least 44 × 44 px where practical.
- Respect `prefers-reduced-motion`.
- Make menus, accordions, filters, and carousels keyboard operable.
- Avoid flashing effects and excessive animated chart backgrounds.

---

## 18. Image and asset requirements

| Asset | Recommended source dimensions | Display treatment |
|---|---:|---|
| Official logo | SVG preferred; otherwise 2× display size | Preserve aspect ratio |
| Hero trading visual | 1600 × 1100 px or larger | Crop responsively; focal point on chart |
| Benefit icons | SVG, 64 × 64 px viewbox | Render around 28–34 px |
| Course thumbnails | 960 × 540 px | 16:9, `object-fit: cover` |
| Teacher portraits | 900 × 700 px or larger | Consistent crop and lighting |
| Certificate artwork | 1400 × 1000 px or larger | Landscape, preserve document ratio |
| Student avatars | 256 × 256 px | Circular crop |
| Footer map graphic | SVG preferred | Low-contrast decoration |

Use WebP or AVIF for raster images where supported, with sensible fallbacks. Use SVG for logos and icons when available. Lazy-load below-the-fold images and specify width/height or aspect ratio to prevent layout shifts.

---

## 19. Suggested component architecture

A React / Next.js implementation can use the following component structure:

```text
app/
  page.tsx
  layout.tsx

components/
  layout/
    SiteHeader.tsx
    MobileNavigation.tsx
    SiteFooter.tsx

  home/
    HeroSection.tsx
    BenefitsSection.tsx
    CourseCategorySection.tsx
    CourseCategoryFilter.tsx
    CourseCard.tsx
    TeachersSection.tsx
    TeacherCard.tsx
    CertificationSection.tsx
    CertificationStep.tsx
    TestimonialsSection.tsx
    TestimonialCard.tsx
    FAQSection.tsx
    FAQAccordion.tsx
    FinalCTASection.tsx

  ui/
    Button.tsx
    Badge.tsx
    SectionHeading.tsx
    IconButton.tsx
    RatingStars.tsx
```

### Data-driven content

Keep course, teacher, testimonial, and FAQ content in structured data rather than hardcoding it into presentation components.

Example teacher type:

```ts
type Teacher = {
  id: string;
  name: string;
  role: string;
  portrait: string;
  bio?: string;
  expertise?: string[];
  socialLinks?: {
    platform: "youtube" | "telegram" | "linkedin" | "website";
    url: string;
  }[];
};
```

Example course type:

```ts
type Course = {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  summary: string;
  thumbnail: string;
  rating?: number;
  studentCount?: number;
  href: string;
};
```

---

## 20. Performance and quality targets

- Aim for Lighthouse Performance, Accessibility, Best Practices, and SEO scores of 90+ where practical.
- Avoid loading large hero imagery at unnecessarily high byte sizes.
- Use responsive image sources and modern formats.
- Lazy-load below-the-fold media.
- Prevent layout shifts by reserving image dimensions.
- Keep animation lightweight and GPU-friendly.
- Avoid autoplay video with sound.
- Use server rendering or static rendering for the public homepage where appropriate.
- Test on low-bandwidth mobile connections and mid-range Android devices.

---

## 21. SEO and content requirements

- Page title should identify Somali Trade House and forex education.
- Meta description should explain the courses and target audience without unsupported claims.
- Use descriptive alt text for the hero and course images.
- Add structured data only when it accurately represents the business, courses, and instructors.
- Each course and teacher should have a dedicated, indexable detail page if those features exist.
- Keep heading text meaningful; do not use headings solely for visual styling.
- Add canonical URLs and social sharing metadata.

---

## 22. Final implementation checklist

### Branding
- [ ] Use the approved Somali Trade House logo.
- [ ] Apply the black, navy, white, and red colour system consistently.
- [ ] Preserve the “Learn · Trade · Grow” brand line where approved.
- [ ] Use one typography system and one icon family.

### Layout
- [ ] Build all ten page sections in the specified order.
- [ ] Apply the shared max-width and spacing system.
- [ ] Verify desktop, tablet, and mobile layouts.
- [ ] Ensure the page is not constrained to the portrait mockup's aspect ratio.

### Content
- [ ] Verify course titles, levels, and descriptions.
- [ ] Verify teacher names, roles, portraits, and social links.
- [ ] Verify student testimonials and permissions.
- [ ] Verify ratings, learner counts, and all numerical claims.
- [ ] Verify certificate eligibility and completion rules.

### Functionality
- [ ] Navigation and mobile menu work.
- [ ] Course filters work.
- [ ] Course cards and enrolment actions work.
- [ ] Teacher links work.
- [ ] Testimonial carousel works accessibly.
- [ ] FAQ accordion works.
- [ ] Login and registration routes work.

### Quality
- [ ] Keyboard and screen-reader checks completed.
- [ ] Contrast checked.
- [ ] Images optimized.
- [ ] No layout shift from images or fonts.
- [ ] Reduced-motion preference respected.
- [ ] Cross-browser and real-device testing completed.

---

**End of specification.**
