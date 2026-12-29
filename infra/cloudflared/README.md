# Cloudflare Tunnel (dev) — RUNNING

Tunnel `somali-trade-house` (`78d2d0f5-f848-4af5-8784-330741e3c393`) exposes the
local API, WebSockets, payment callbacks and file storage at
`https://somali.softlinksolution.org`. The web app deploys to Vercel at
`https://somali-app.softlinksolution.org` (owner adds DNS).

## Status: configured and verified

- DNS CNAME `somali.softlinksolution.org` → tunnel `78d2d0f5` (created with
  `cloudflared tunnel route dns --overwrite-dns <uuid> somali.softlinksolution.org`;
  always pass the tunnel **UUID**, not the name — name-based routing picked the
  wrong tunnel once).
- Verified through the public hostname: `/api/health` 200, Socket.IO handshake
  OK, `/api/docs*` 404, `/sth-files/` unsigned 403 / presigned 200.

## Run / restart

```sh
cloudflared tunnel --config infra/cloudflared/config.yml run somali-trade-house
```

## Always-on: Windows scheduled task (approved setup)

The tunnel is meant to run as scheduled task **`SomaliTradeHouse-Tunnel`**:
at-startup trigger, S4U logon (runs whether or not anyone is logged on, no
password stored), restart-on-failure (every 1 min, up to 999 times), no
execution time limit. It does NOT use `cloudflared service install` and does
not touch the other tunnels (`gargaar-hms`, `hazarus`).

Register it from an **elevated** PowerShell prompt (registration was denied
without admin rights):

```powershell
powershell -ExecutionPolicy Bypass -File infra\cloudflared\install-task.ps1
```

Useful commands afterwards:

```powershell
Start-ScheduledTask -TaskName SomaliTradeHouse-Tunnel   # start now
Get-ScheduledTask -TaskName SomaliTradeHouse-Tunnel     # check state
Get-ScheduledTaskInfo -TaskName SomaliTradeHouse-Tunnel # last result/times
```

Remove it with `infra\cloudflared\remove-task.ps1` (elevated).

The action runs:
`cloudflared tunnel --config "H:\Downloads\Somali-House-Trade\infra\cloudflared\config.yml" --logfile "C:\Users\Administrator\.cloudflared\somali-trade-house.log" run somali-trade-house`

Do NOT overwrite `~/.cloudflared/config.yml` — it belongs to the gargaar-hms
tunnel; hazarus uses `hazarus.yml`. Keep this repo's config as the somali one.

## Routing rules (config.yml)

| Public URL | Local target |
| --- | --- |
| `somali.softlinksolution.org/sth-files/*` | SeaweedFS S3 `localhost:8333` (bucket `sth-files`, path-style, signed links only) |
| `somali.softlinksolution.org/*` | NestJS API `localhost:3001` (REST + Socket.IO + callbacks) |

Never route PostgreSQL (5432), Redis (6379), Mailpit (1025/8025) or the
SeaweedFS master/filer ports — they are bound to 127.0.0.1 and only 8333 is
published anyway.

## Notes

- Cookies stay host-only on the API domain; CORS allows credentials only from
  `https://somali-app.softlinksolution.org` and localhost.
- Cloudflare Free tunnels cap request bodies at ~100 MB — course uploads must be
  multipart/resumable and stay under that per part (Phase 3).
- OAuth redirect URIs and payment sandbox callbacks must use
  `https://somali.softlinksolution.org`.
- cloudflared 2026.11.2 shows an upgrade notice (2026.12.2 available) — optional.
