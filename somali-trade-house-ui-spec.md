# Somali Trade House: UI Specification

This is the source of truth for the interface. It replaces any earlier dashboard design instruction.

## 0. Rules
- Rebuild the UI from scratch. Keep auth, roles, API calls and i18n logic. Delete the old shell and placeholder cards.
- White theme only. Remove dark mode, the theme toggle, `.dark` styles and `prefers-color-scheme` handling. Set `color-scheme: light`.
- Stack: Tailwind, shadcn/ui, lucide-react, Recharts, Motion.
- Use exactly the values below. If something is not specified, follow the same pattern and tell me.

## 1. Tokens

| Token | Value |
| --- | --- |
| canvas (page) | #E9EEF2 |
| shell | #F5F7F9 |
| card | #FFFFFF |
| border | #E8ECF1 |
| text | #0F1728 |
| text-muted | #667085 |
| navy | #001C53 |
| blue | #0178D7 |
| blue-light | #B9DDF8 |
| gold | #DC8E06 (fills and icons, not small text) |
| green | #12B76A (text: #067647) |
| red | #F04438 (text: #B42318) |
| tint-blue / tint-green / tint-gold | #EEF6FE / #ECFDF3 / #FFF6E5 |

- Radius: shell 20px, cards 14px, buttons and inputs 10px, pills 999px.
- Shadow: cards `0 1px 2px rgba(16,24,40,.05)`; menus `0 8px 24px rgba(16,24,40,.10)`.
- Gaps: 12px between cards, 16px card padding.

## 2. Type
Plus Jakarta Sans for headings and numbers, Inter for everything else. Numbers use `tabular-nums`.

| Use | Size / weight |
| --- | --- |
| Page title | 22 / 700 |
| Card title | 15 / 600 |
| KPI value | 36 / 700, digits after the thousands separator in text-muted |
| Body and menu | 14 / 500 |
| Labels, table headers, badges | 12 / 500 (nothing smaller) |

## 3. App shell
- From 1280px: canvas padding 24px; shell max width 1600px, centred, padding 8px, gap 12px.
- Two columns: sidebar 240px and content (flexible).
- Below 1280px the shell fills the screen with no canvas padding.

### Sidebar (white card, full height, sticky)
Top to bottom:
1. Emblem 32px + "Somali Trade House" (15/700, navy) + collapse button. Never shrink the full horizontal logo into this space.
2. Main menu: Home, Courses, Notifications, Search (Ctrl K), Report Builder.
3. Group label "MY DASHBOARD" (12, muted): Users, Teachers, Finance, Support, Content, Settings, each with a 6px coloured dot, then "+ Add new" in blue (only if it does something; otherwise omit).
4. Bottom: profile row with 36px avatar, name, email, three-dot menu (Profile, Security, Sign out).

- Item: 36px high, 16px icon, 8px radius. Active: background #F2F4F7, text navy. Hover: #F7F8FA.
- Collapsed: 72px, icons only, tooltips.
- Show only items the role may access.

### Top row (no separate header bar)
- Left: page title "Overview", then a segmented control: This month / Last month / Custom (date picker).
- Right: language switch (EN / SO), notification icon button with unread dot, outlined "New report" button, navy pill primary button "Add course" (role-specific).

## 4. Super admin grid (from 1280px)
12 columns, 12px gap.

| Row | Cards (column span) | Height |
| --- | --- | --- |
| 1 | KPI (3), KPI (3), KPI (3), Insights (3, spans rows 1 and 2) | 120px |
| 2 | Total revenue bars (4.5), Performance lines (4.5): use a nested 2-column grid in the 9 columns | 200px |
| 3 | Collection ring (3), Gateway table (6), Revenue gauge (3) | 230px |

Heights are minimums. Nothing may clip or overflow.

## 5. Widgets

### KPI cards: Total students, Enrolments, Orders
Coloured dot + label; large value; bottom pill with trend arrow and "12% since last month". Green if good, red if bad, neutral "No previous data" if none.

### Total revenue
- Title with an arrow-up-right icon button that opens the finance page.
- Value "$12.5K" (24/700) and caption "Last month".
- Bar chart: about 30 thin bars (5px, rounded top, blue), no grid, no Y axis, small time labels.
- Below: one 6px segmented bar showing gateway share, then a legend: Zaad (green), eDahab (gold), M-Pesa (navy), Binance (blue).

### Performance
- Three smooth 2px lines over 5 weeks: New enrolments (blue), Completions (green), Certificates (gold).
- Faint horizontal grid, Y and X labels, legend below.
- Hover: dashed vertical line and a white tooltip with week, series and value.

### Collection ring
- 140px circle with 2px blue border, filled to the percentage with a two-layer wave (blue, blue-light), percentage centred. The wave is static if reduced motion is on.
- Meaning: paid orders / all orders. Below: paid amount and legend (Paid, Pending).

### Gateway table
- Columns: Gateway, Amount, Status. Rows: Zaad, eDahab, M-Pesa, Binance, Mock.
- Each row 40px: 28px tinted rounded-square icon (our lucide icons, not provider logos), name, amount, coloured dot + "Active", "Off" or "Needs setup".

### Revenue gauge
- Open arc of about 240 degrees, 14px thick, rounded ends, three separated segments: Course sales (blue), Renewed access (green), Other (gold). Hide empty segments.
- Centre: "$48.3K" (32/700) and "Total revenue". Legend below.

### Insights panel
- Header chip "Insights" and a pin button (only if pinning works).
- Heading "What needs attention".
- Three tinted boxes, icon + title + two lines + link: Revenue (tint-blue), Course approvals (tint-green), Support (tint-gold).
- Text comes from simple rules over real data. No AI chat and no prompt input.

## 6. Other roles
Same shell, same card styles.

| Role | KPIs | Main widgets |
| --- | --- | --- |
| Admin (NO money data) | Students, Courses, Pending approvals | Enrolment lines, approvals table, activity, insights |
| Finance | Revenue, Refunds, Pending | Revenue bars, gateway table, transactions, gauge |
| Support | Open chats, Tickets, Avg reply time | Queue table, volume chart, canned replies |
| Teacher | My students, My courses, Avg score | Progress lines, grading queue, messages |
| Student | Enrolled, Completed, Certificates | Continue learning cards, progress ring, upcoming exams, teacher chat |

The API must not send financial data to roles that may not see it.

## 7. Auth pages
White page. Desktop: two halves. Left: navy panel with full logo on a white chip, tagline and three benefits. Right: form, max width 400px, 44px inputs with labels, navy primary button, Google and Discord outlined buttons (only when configured), language switch. Mobile: form only with logo above. Apply to login, register, forgot, reset, verify, invite, 2FA.

## 8. Responsive

| Width | Layout |
| --- | --- |
| 1280px and up | As section 4 |
| 768 to 1279px | Sidebar collapsed to 72px; KPIs 3 across; other cards 2 across; insights full width |
| Under 768px | Sidebar becomes a drawer behind a menu button; one column; KPIs stacked; table becomes rows of label and value; touch targets at least 44px |

No horizontal page scroll at 360px.

## 9. States and motion
- Every card has skeleton loading, empty and error (with Retry) states.
- Cards fade up 8px over 200ms, 40ms apart. Charts animate once. Respect `prefers-reduced-motion`.
- Visible 2px blue focus ring; full keyboard use; WCAG AA.

## 10. Data
The values above are examples of format only. Use real data where it exists. Otherwise use sample data from one `lib/sample-data.ts` file, show a "Sample data" badge, never write it to the database, and disable it in production.

## 11. Process and acceptance
1. Build tokens and shell, then the super admin dashboard. Commit to `dev`.
2. Send screenshots at 1440px, 768px and 390px. **Stop and wait for approval.**
3. Then other roles, then auth pages. Don't merge to `main` or start Phase 2.

Before reporting done, confirm: no dark-mode code remains; grid matches section 4; nothing overflows at 360px; EN and SO both fit; admin sees no money data; build and tests pass.
