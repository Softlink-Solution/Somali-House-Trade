import { BRAND } from '@sth/shared';

// Rendered per request — never bake the health check into a static build.
export const dynamic = 'force-dynamic';

// Default to the public dev API so deployments work even if env vars are
// missing or were added after the last deploy. Local dev overrides this via
// apps/web/.env.local (API_URL=http://localhost:3001).
const API_URL = process.env.API_URL ?? 'https://somali.softlinksolution.org';

type Health = {
  status: string;
  checks: { postgres: string; redis: string };
  timestamp: string;
};

type HealthResult =
  | { ok: true; health: Health }
  | { ok: false; code: string };

async function getApiHealth(): Promise<HealthResult> {
  const url = `${API_URL}/api/health`;
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      // Server-side only: full diagnostics go to Vercel Runtime Logs.
      const cfRay = res.headers.get('cf-ray') ?? 'none';
      const cfMitigated = res.headers.get('cf-mitigated') ?? 'none';
      console.error(
        `[api-health] HTTP ${res.status} ${res.statusText} url=${url} ` +
          `cf-ray=${cfRay} cf-mitigated=${cfMitigated}`,
      );
      return { ok: false, code: `HTTP ${res.status}` };
    }
    return { ok: true, health: (await res.json()) as Health };
  } catch (err) {
    const e = err as { name?: string; message?: string; cause?: unknown };
    const cause =
      e.cause && typeof e.cause === 'object'
        ? (e.cause as { code?: string; message?: string })
        : undefined;
    console.error(
      `[api-health] fetch failed name=${e.name ?? 'unknown'} ` +
        `message=${e.message ?? 'none'} ` +
        `cause.code=${cause?.code ?? 'none'} cause.message=${cause?.message ?? 'none'} ` +
        `url=${url}`,
    );
    const code =
      e.name === 'TimeoutError' || e.name === 'AbortError'
        ? 'TIMEOUT'
        : (e.name ?? 'FETCH_FAILED').toUpperCase();
    return { ok: false, code };
  }
}

export default async function Home() {
  const result = await getApiHealth();
  const health = result.ok ? result.health : null;
  const apiUp = health?.status === 'ok';

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-xl rounded-2xl border border-navy/10 bg-white p-10 text-center shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/logo.png"
          alt={BRAND.name}
          className="mx-auto h-24 w-auto object-contain"
        />
        <p className="mt-4 text-sm font-medium tracking-wide text-gold uppercase">
          {BRAND.tagline}
        </p>

        <div className="mt-8 rounded-xl bg-surface px-6 py-5">
          <p className="text-xs font-semibold tracking-widest text-navy/50 uppercase">
            API status
          </p>
          <p
            className={`mt-2 text-lg font-bold ${
              apiUp ? 'text-blue' : 'text-gold'
            }`}
          >
            {health ? health.status.toUpperCase() : result.ok ? 'ERROR' : result.code}
          </p>
          {health && (
            <p className="mt-1 text-xs text-navy/60">
              postgres: {health.checks.postgres} · redis: {health.checks.redis}
            </p>
          )}
          {!health && (
            <p className="mt-1 text-xs text-navy/60">
              API check failed — see server logs
            </p>
          )}
        </div>

        <p className="mt-6 text-xs text-navy/40">
          Phase 0 scaffold — public website arrives in Phase 2.
        </p>
      </div>
    </main>
  );
}
