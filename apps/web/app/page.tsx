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

async function getApiHealth(): Promise<Health | null> {
  try {
    const res = await fetch(`${API_URL}/api/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return (await res.json()) as Health;
  } catch {
    return null;
  }
}

export default async function Home() {
  const health = await getApiHealth();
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
            {health ? health.status.toUpperCase() : 'UNREACHABLE'}
          </p>
          {health && (
            <p className="mt-1 text-xs text-navy/60">
              postgres: {health.checks.postgres} · redis: {health.checks.redis}
            </p>
          )}
          {!health && (
            <p className="mt-1 text-xs text-navy/60">
              API unreachable at {API_URL}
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
