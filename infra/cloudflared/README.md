# Cloudflare Tunnel (dev)

Exposes the local API, WebSockets, payment callbacks and file storage at
`https://somali.softlinksolution.org`. The web app itself is deployed to Vercel
at `https://somali-app.softlinksolution.org` (DNS added by the owner).

## One-time setup

```sh
pnpm tunnel:setup
# or manually:
cloudflared tunnel login
cloudflared tunnel create somali-trade-house
cloudflared tunnel route dns somali-trade-house somali.softlinksolution.org
```

`cloudflared tunnel login` opens a browser — the domain
`softlinksolution.org` must be on the logged-in Cloudflare account.

## Configure and run

1. After `tunnel create`, note the tunnel UUID and the credentials file at
   `~/.cloudflared/<UUID>.json`.
2. Edit `infra/cloudflared/config.yml`: replace `REPLACE_WITH_TUNNEL_UUID`
   (both places).
3. Start the tunnel:

```sh
cloudflared tunnel --config infra/cloudflared/config.yml run somali-trade-house
```

For an always-on tunnel on this machine:

```sh
cloudflared service install
# then edit C:\Windows\System32\config\systemprofile\.cloudflared\config.yml
# (or run the command above in a terminal / scheduled task)
```

## Routing rules (already in config.yml)

| Public URL | Local target |
| --- | --- |
| `somali.softlinksolution.org/sth-files/*` | SeaweedFS S3 `localhost:8333` (bucket `sth-files`, path-style, signed links only) |
| `somali.softlinksolution.org/*` | NestJS API `localhost:3001` (REST + Socket.IO + callbacks) |

Never route PostgreSQL (5432), Redis (6379), Mailpit (1025/8025) or the
SeaweedFS master/filer ports — only 8333 is published by compose anyway.

## Notes

- Cookies stay host-only on the API domain; CORS allows credentials only from
  `https://somali-app.softlinksolution.org` and localhost (see `API_CORS_ORIGINS`).
- Cloudflare Free tunnels cap request bodies at ~100 MB — course uploads must be
  multipart/resumable and stay under that per part (Phase 3).
- OAuth redirect URIs and payment sandbox callbacks must use
  `https://somali.softlinksolution.org`.
