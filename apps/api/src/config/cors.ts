/**
 * Builds the CORS origin allowlist. Credentials (cookies) are only ever sent
 * to these origins — per docs/PLAN.md section 12:
 *   https://somali-app.softlinksolution.org  (Vercel web app)
 *   http://localhost:3000                     (local web dev)
 */
export function getCorsOrigins(raw?: string): (string | RegExp)[] {
  const defaults = [
    'https://somali-app.softlinksolution.org',
    'http://localhost:3000',
  ];
  const extra = (raw ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  return [...new Set([...defaults, ...extra])];
}
