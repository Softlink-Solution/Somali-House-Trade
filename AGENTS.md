# Somali Trade House — Agent Guide

The full spec is `docs/PLAN.md` (source of truth). Task tracker: `docs/TASKS.md`.

## Stack
- Monorepo: pnpm workspaces + Turborepo
- `apps/web` — Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui (Phase 1)
- `apps/api` — NestJS 11, REST + OpenAPI (`/api/docs`), Socket.IO, BullMQ worker (`src/worker.ts`, separate process)
- `packages/shared` — brand constants, shared types
- DB: PostgreSQL + Prisma (`apps/api/prisma`) · Cache/queues: Redis · Files: SeaweedFS S3 · Email: Resend (Mailpit local)

## Commands
| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts infra (Docker) then all apps (web :3000, api :3001, worker) |
| `pnpm infra:up` / `infra:down` / `infra:logs` | Docker Compose services |
| `pnpm build` / `test` / `typecheck` | Turbo pipelines |
| `pnpm db:generate` / `db:migrate` | Prisma client / migrations |
| `pnpm tunnel:setup` | One-time Cloudflare tunnel creation (needs login) |

## Conventions
- API routes live under the `/api` global prefix; Swagger at `/api/docs`.
- CORS: credentials allowed only for `https://somali-app.softlinksolution.org` + localhost — edit `apps/api/src/config/cors.ts` defaults, not per-route.
- Env: `apps/api/.env`, `apps/web/.env.local` (gitignored). Template: `.env.example`.
- Commits go to `dev` only. `main` merges happen only after owner approves a phase. Never push to `main` directly, never commit secrets.
- After completing each task, commit AND push to `dev` automatically. Never commit or merge to `main` until the owner approves.
- Mock payment providers until real credentials arrive; follow official provider docs only.

## Brand
- Logo: `docs/brand/logo.png` (master also at repo root). Web copy: `apps/web/public/brand/logo.png`.
- Icons: `somali-trade-house-icons/` — `favicon/`+`web/` already copied into `apps/web/public/`.
- Tokens (PLAN.md §10): navy `#001C53`, blue `#0178D7`, gold `#DC8E06` (navy text on gold), surface `#F6F8FC`. Fonts: Plus Jakarta Sans headings, Inter body. Defined in `apps/web/app/globals.css` `@theme` and `packages/shared` `BRAND`.

## Security rules
- Argon2id password hashing, HttpOnly secure cookies, CSRF protection, strict CORS, input validation (class-validator), upload type/size checks.
- Private files via short-lived signed URLs only; `/sth-files/` tunnel path is the only file route.
- Payments: server-side amount calculation, unique reference per payment, verify callbacks + re-check status, append-only ledger.
- Audit log for sensitive actions. Rate limiting via `@nestjs/throttler` (baseline 300 req/min).
