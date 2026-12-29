# Somali Trade House

The House of Somali Traders — a course marketplace and learning platform.
Full specification: [`docs/PLAN.md`](docs/PLAN.md).

## Stack

| Layer | Tech |
| --- | --- |
| Web | Next.js 16, TypeScript, Tailwind CSS v4 |
| API | NestJS 11, REST + Swagger, Socket.IO |
| Jobs | BullMQ worker (separate process in `apps/api`) |
| DB | PostgreSQL + Prisma |
| Cache/queues | Redis |
| Files | SeaweedFS (S3-compatible) |
| Email | Mailpit (local) / Resend (dev+live) |

## Prerequisites

- Node.js 22+ (developed on 24 LTS), pnpm 10, Docker Desktop
- Optional: `cloudflared` for the dev tunnel

## One command to start everything

```sh
pnpm install        # first time only
pnpm dev            # starts Postgres, Redis, SeaweedFS, Mailpit, then web + api + worker
```

Then open:

| URL | What |
| --- | --- |
| http://localhost:3000 | Web app |
| http://localhost:3001/api/docs | API + Swagger UI |
| http://localhost:3001/api/health | Health check (Postgres + Redis) |
| http://localhost:8025 | Mailpit inbox (local email) |

## Common commands

```sh
pnpm infra:up / infra:down   # Docker services only
pnpm build                   # build all apps
pnpm test                    # run tests
pnpm db:migrate              # Prisma migrate dev (run after schema changes)
pnpm --filter api dev:worker # run the BullMQ worker alone
pnpm tunnel:setup            # one-time Cloudflare tunnel setup (see infra/cloudflared/README.md)
```

## Layout

```
apps/web          Next.js frontend
apps/api          NestJS API + worker entry (src/worker.ts)
packages/shared   Shared constants/types (@sth/shared)
infra/            docker-compose.yml, cloudflared tunnel config
docs/             PLAN.md (spec), TASKS.md (tracker), brand/
somali-trade-house-icons/   Brand icon set
```

## Environment

Copy `.env.example` values into `apps/api/.env` and `apps/web/.env.local`
(gitignored dev copies are created automatically on first setup).
Never commit secrets.
