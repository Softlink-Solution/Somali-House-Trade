# Tasks — Somali Trade House

Source of truth for scope and phase gates: `docs/PLAN.md`.
Update this file as phases complete; keep `[x]` only for verified work.

## Phase 0 — Setup ✅
- [x] Brand assets committed; logo at `docs/brand/logo.png`
- [x] pnpm workspaces + Turborepo monorepo (`apps/web`, `apps/api`, `packages/shared`)
- [x] NestJS API: `/api/health` (Postgres + Redis checks), Swagger at `/api/docs`, CORS locked to web origins, throttler baseline
- [x] Socket.IO gateway stub (real namespaces in Phase 5)
- [x] BullMQ worker entry point (`src/worker.ts`, separate process, `email` queue skeleton)
- [x] Prisma client + empty schema (full schema in Phase 1)
- [x] Next.js web app: brand tokens (navy/blue/gold/surface), Plus Jakarta Sans + Inter, logo, favicon/PWA assets, live API health check
- [x] Docker Compose: Postgres 17, Redis 7, SeaweedFS 4.59 (S3 :8333 only), Mailpit, `sth-files` bucket init
- [x] `.env.example`, per-app `.env` / `.env.local` (gitignored)
- [x] Cloudflare tunnel config template (`infra/cloudflared/`) — needs `cloudflared tunnel login`
- [x] GitHub Actions CI skeleton
- [x] Tunnel hardening: Swagger localhost-only (404 on public host), SeaweedFS S3 auth (anonymous → 403, presigned URLs verified via `pnpm --filter api s3:smoke`), all infra ports bound to 127.0.0.1, API bound to 127.0.0.1
- [x] Pushed `dev` + `main` (baseline) to github.com/Softlink-Solution/Somali-House-Trade
- [x] Named tunnel `somali-trade-house` created, DNS routed, running; verified via public hostname (health 200, WS handshake, docs 404, sth-files signed/unsigned)

## Phase 1 — Foundation ✅ (merged to main)
- [x] i18n foundation: `packages/shared` en+so dictionaries (`t()`, `ti()`), locale cookie on web
- [x] Prisma schema: User, Session, AuthToken, Invitation, TeacherProfile, OAuthAccount, AuditLog + migrations
- [x] Auth: register/login/logout/me, email verification, password reset (Argon2id, HttpOnly SameSite=Lax cookies, origin check on mutations)
- [x] TOTP 2FA (otpauth) + 10 hashed recovery codes; mandatory for SUPER_ADMIN/ADMIN/FINANCE/SUPPORT/TEACHER via TwoFactorSetupGuard (incl. social logins); students optional
- [x] Google + Discord OAuth via Passport (env-gated, student role only, 2FA not bypassed); per-request callbackURL + return-origin cookie
- [x] RBAC: global AuthGuard + RolesGuard, `@Public`/`@Roles`, SUPER_ADMIN bypass; e2e matrix test proves refusals (`RUN_E2E=1 pnpm --filter api test`)
- [x] Staff/teacher invite-only flow: admin invitations → email → accept-invite; super-admin seed CLI (`scripts/create-super-admin.ts`)
- [x] Email: BullMQ `email` queue (idempotent jobIds), worker delivers via Mailpit SMTP or Resend API, React Email templates localized en/so
- [x] Resend: verified domain `somali.softlinksolution.org`, webhook `/api/webhooks/resend` (svix-verified, audit-logged)
- [x] Audit log module (append-only, non-blocking)
- [x] Web auth pages: /login (password + 2FA step + social), /register, /forgot-password, /reset-password, /verify-email, /accept-invite, /security (2FA setup + recovery codes)
- [x] Design system: shadcn-style ui primitives, light/dark themes, AppShell (sidebar/header/profile/footer), six role shells, mobile drawer, EN/so nav

## Phase 2 — Website & catalogue
- [ ] Home, showroom (search/filters/sort), course detail + previews
- [ ] Teacher pages, about/contact/legal/verify pages
- [ ] Categories + seed content, admin-managed content

## Phase 3 — Learning
- [ ] Course builder (modules/lessons: video/PDF/text), uploads via signed URLs
- [ ] Video provider interface: SeaweedFS dev → Bunny Stream prod (costs first)
- [ ] Lesson player + progress, quizzes/exams, grading
- [ ] Certificates: PDF + QR + public verification
- [ ] Publishing workflow: draft → submit → admin approve/return

## Phase 4 — Payments & finance (reduced first-launch scope)
- [ ] Provider interface + mock provider
- [ ] Zaad (WaafiPay), then eDahab
- [ ] Orders, idempotent references, callback verification, pending-until-reconciled
- [ ] Append-only ledger, refunds as entries
- [ ] M-Pesa, Binance, payouts, advanced analytics — **after first launch**

## Phase 5 — Chat & support
- [ ] Teacher↔student chat (enrolled only), support chat + attachments
- [ ] Tickets, canned replies, notifications

## Phase 6 — Admin & insights
- [ ] All role dashboards, KPIs, reports, audit log UI

## Phase 7 — Launch
- [ ] Security review, performance, backups + tested restore
- [ ] Cloud migration (propose providers/costs), production deploy
- [ ] One small live payment per enabled gateway
