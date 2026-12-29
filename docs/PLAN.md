# Somali Trade House: Instructions and Build Plan for Devin

Tagline: "The House of Somali Traders"

## 1. Your role

You are building Somali Trade House on this machine: a public website, a course marketplace and learning management system, role-based dashboards, payments and live chat. It is single tenant, with a modern fintech look. This file is the source of truth.

### Working rules
1. Before writing code, inspect the machine (OS, installed tools) and tell me your setup plan.
2. Install and configure every prerequisite. Ask first for anything needing admin rights, a login, a payment, a DNS change or a secret.
3. Build one phase at a time (section 14). After each phase, report what works, how to check it and what is open, then wait for my approval.
4. Never commit secrets. Commit and push to `dev`; merge to `main` only after I approve a phase.
5. Use mock payment providers until I give you credentials. Follow official provider docs; never guess endpoints or fields.
6. If something here is unclear, unsafe or impossible, say so and propose an option. Do not silently change scope.
7. Do not report a feature as done unless you have run and tested it.

## 2. Setup

Required: Git, Node.js (current LTS), pnpm, Docker with Compose (WSL2 on Windows), cloudflared. GitHub CLI and Vercel CLI are not needed.

Create `AGENTS.md` (conventions, commands, security rules), `docs/TASKS.md`, `docs/PLAN.md` (a copy of this file), `.env.example` and a `README.md` with one command to start everything.

The logo will be at `docs/brand/logo.png`. Ask for it if missing.

## 3. Architecture

| Layer | Choice |
| --- | --- |
| Web | Next.js, TypeScript, Tailwind CSS, shadcn/ui, Motion, Recharts |
| API | NestJS, TypeScript, REST with OpenAPI docs |
| Database | PostgreSQL with Prisma migrations |
| Real-time and jobs | Socket.IO, Redis, BullMQ |
| Files | S3-compatible: SeaweedFS locally, managed bucket in production |
| Email | Resend for the dev and live sites; Mailpit for local tests |
| Local services | Docker Compose |
| Testing | Vitest or Jest, Playwright, GitHub Actions |

Layout: `apps/web`, `apps/api`, `packages/shared`, `infra`, `docs`.

Main data: users, roles, sessions, teacher profiles, categories, courses, modules, lessons, assets, enrolments, progress, exams, questions, attempts, certificates, orders, payments, ledger entries, refunds, payouts, conversations, messages, tickets, notifications, audit logs, settings.

## 4. Roles and access

| Area | Super admin | Admin | Finance | Support | Teacher | Student (trader) |
| --- | --- | --- | --- | --- | --- | --- |
| Users and roles | Full | Manage, except super admins | View payers | View | Own students | Own profile |
| Courses and categories | Full | Full | View prices | View | Own courses | Browse, enrolled content |
| Payments, refunds, payouts | Full | None | Full | Order status only | Own earnings (if revenue share) | Own orders |
| System configuration | Full | None | None | None | None | None |
| Teacher-student chat | Audit | Audit | None | None | Own students | Own teachers |
| Support chat | Full | Full | Payment escalations | Full | Contact support | Contact support |
| Audit logs | Full | Non-financial | Financial | None | None | None |

Enforce permissions in the API on every request, including record ownership. Test that each role is refused what it should not reach.

## 5. Public website

- Home: hero, featured categories and courses, how it works, stats from real data, our teachers, testimonials, FAQ, call to action.
- Course showroom: categories, search, filters (level, price, language, teacher), sorting.
- Course detail: outcomes, curriculum, free preview lessons, teacher, price, reviews, buy button.
- Our teachers, plus a page per teacher with bio and courses grouped by category.
- About, contact, certificate verification, terms, privacy, refund policy.

## 6. Dashboards

| Role | Screens |
| --- | --- |
| Super admin | Platform KPIs, users and roles, gateway settings, branding, system configuration, audit logs, all other areas |
| Admin | Users, course approval, categories, site content, announcements, reviews, reports |
| Teacher | Course builder, uploads, quizzes and exams, grading, certificate templates, students, chat, analytics |
| Student | My courses, progress, exams, certificates, orders and receipts, chat, support |
| Finance | Revenue by gateway and course, transactions, reconciliation, refunds, payouts, exports |
| Support | Live chat queue, tickets, canned replies, user lookup, escalation |

## 7. Core flows

- **Purchase:** preview, register or log in, verify email, choose gateway, pay. Unlock the course only after the server verifies payment.
- **Publishing:** teacher drafts modules and lessons (video, PDF, text) and assessments, then submits. Admin approves or returns with notes.
- **Certificate:** student completes required lessons and passes the exam. Issue a PDF with a unique ID and QR code for public verification.
- **Teacher chat:** enrolled students only.
- **Support chat:** any signed-in user, with attachments, unread counts, assignment and history.

## 8. Payments

| Gateway | Route | Credentials needed |
| --- | --- | --- |
| Zaad | WaafiPay API | Merchant UID, API user ID, API key |
| eDahab | eDahab merchant API (USD or SLSH) | API key, secret, agent code |
| M-Pesa | Safaricom Daraja STK push | Paybill or Till, production approval |
| Binance | Binance Pay merchant API | Verified merchant account, API key and secret |

- One provider interface for all four, plus a mock provider. Each can be switched on or off by the super admin.
- Prices stored in USD. Finance sets any KES or SLSH rate; save the rate on the order.
- Calculate amounts on the server.
- Unique reference per payment, so retries never charge or enrol twice.
- Verify callbacks where supported and re-check status with the provider.
- A timeout stays pending until reconciled.
- Refunds are new ledger entries; never edit history.
- Disable the mock provider in production.

## 9. Authentication and security

- Pages: sign up, log in, email verification, forgot and reset password, 2FA setup and challenge, recovery codes.
- Google and Discord sign-in. New social accounts get the student role only, and social login never bypasses 2FA.
- Authenticator-app 2FA: mandatory for staff and teachers, optional for students.
- Staff accounts by invitation only. Seed the first super admin through a command that asks for the password.
- Argon2id, HttpOnly secure cookies, rate limiting, CSRF protection, strict CORS, input validation, upload type and size checks.
- Private course files served by short-lived signed links.
- Audit log for sensitive actions.

### Email (Resend)
- Send all email through Resend from the API only, behind one email service, queued with BullMQ with retries and idempotency keys.
- Emails: verification, password reset, staff invitation, security alerts, payment receipts, enrolment, certificate issued, support updates.
- Use branded, mobile-friendly templates (React Email).
- Env vars: `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TRANSPORT` (`mailpit` or `resend`). Use `mailpit` for local and CI tests.
- Ask me for the API key and to verify the sending domain; give me the exact DNS records shown by Resend.
- Verify signatures on Resend webhooks and record bounces and complaints.

## 10. Design system

| Token | Value | Use |
| --- | --- | --- |
| Navy | #001C53 | Sidebar, headings, footer |
| Blue | #0178D7 | Links, primary actions, charts |
| Gold | #DC8E06 | Accents; navy text on gold buttons |
| Surface | #F6F8FC | Page background |

- Plus Jakarta Sans for headings, Inter for body, 16px base.
- Collapsible sidebar, sticky header with search and notifications, profile menu, footer.
- KPI and insight cards, charts, data tables, side drawers, dialogs, forms, toasts, skeleton and empty states.
- Short transitions and scroll reveals that respect reduced motion.
- Mobile first from 360px, light and dark themes, WCAG AA contrast.

## 11. Git and Vercel

- Use plain `git`. Commit small changes and push to `dev`.
- After I approve a phase and checks pass, merge `dev` into `main` and push.
- I deploy to Vercel manually. Do not run deployments. Tell me the settings (root `apps/web`, env vars) and when `main` is ready.

## 12. Development tunnel

Use a named Cloudflare Tunnel. All names are one level under `softlinksolution.org`, because Cloudflare's free certificate does not cover deeper ones.

| Address | Points to |
| --- | --- |
| `somali.softlinksolution.org` | Tunnel to the local API, WebSockets and payment callbacks |
| `somali.softlinksolution.org/sth-files/` | Tunnel to local file storage (bucket `sth-files`, path-style, signed links only) |
| `somali-app.softlinksolution.org` | Web app on Vercel (I add the domain and DNS record) |

- Route the `/sth-files/` path to SeaweedFS and everything else to the API. Do not use that path prefix in the API.
- Never tunnel PostgreSQL, Redis, Mailpit or storage admin pages.
- Point OAuth redirect URLs and sandbox callbacks at `https://somali.softlinksolution.org`.
- Allow CORS with credentials only from `https://somali-app.softlinksolution.org` and localhost.
- Keep login cookies host-only on the API (no `Domain=.softlinksolution.org`), and keep CSRF protection. The web app must check sessions through the API.
- Upload large files in parts below the request limit (100 MB on the Free plan).
- Check Cloudflare's current terms before serving video through it.
- Use test data only.
- Ask me to log in to Cloudflare when `cloudflared` needs it.

## 13. Production

Before real payments, move the API, database, Redis and files to a cloud server or managed services. Keep web and API hostnames one level under `softlinksolution.org` (confirm them with me), with HTTPS, automated off-site backups, a tested restore, monitoring and separate production secrets. Propose providers and costs for my approval. Vercel needs a Pro plan for commercial use.

## 14. Phases

| Phase | Scope | Done when |
| --- | --- | --- |
| 0. Setup | Tools, repository, Docker services, CI, env template, tunnel | One documented command starts everything; `dev` site reaches the API |
| 1. Foundation | Design system, database, auth, 2FA, social login, roles | Each role reaches only its own dashboard, proven by tests |
| 2. Website and catalogue | Public pages, categories, courses, teachers | Visitors can browse and preview on mobile and desktop |
| 3. Learning | Course builder, uploads, player, exams, certificates | A course goes from draft to verified certificate |
| 4. Payments and finance | Gateways, orders, ledger, reconciliation, refunds | Mock or sandbox purchases unlock courses exactly once |
| 5. Chat and support | Teacher chat, live support, tickets, notifications | Messages arrive live and stay private |
| 6. Admin and insights | Remaining dashboards, KPIs, reports, audit logs | Figures match database records |
| 7. Launch | Security review, performance, backups, cloud move, production deploy | Restore tested; one small live payment per enabled gateway |

## 15. Ask me before the related phase

- Git remote URL (phase 0)
- English only, or English and Somali (phase 1)
- Can anyone apply to teach, or are teachers invited (phase 1)
- Is approval needed between a student applying and paying (phase 4)
- Which merchant accounts exist (phase 4)
- Do teachers share revenue, and how are they paid (phase 4)
- Where production will run (phase 7)

## Start now

Read this whole file, inspect the machine, then send me your phase 0 plan and the list of things you need from me.
