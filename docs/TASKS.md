# Tasks — Somali Trade House

Source of truth for scope and phase gates: `docs/PLAN.md`.
Update this file as phases complete; keep `[x]` only for verified work.

## Phase 0 — Setup ✅ (pending final verification)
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

## Phase 1 — Foundation
- [ ] Design system: Tailwind tokens → shadcn/ui, core components, themes
- [ ] Prisma schema (all entities), migrations, seed
- [ ] Auth: signup/login, email verification, password reset, Argon2id, HttpOnly cookies, CSRF
- [ ] TOTP 2FA + recovery codes (mandatory staff/teacher, optional student)
- [ ] Google + Discord OAuth (student role only, no 2FA bypass)
- [ ] RBAC guards + ownership checks per PLAN.md §4; tests proving isolation
- [ ] Staff invitation flow; super-admin seed CLI
- [ ] Email service: BullMQ queue, React Email templates, Mailpit/Resend transport
- [ ] Audit log module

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
