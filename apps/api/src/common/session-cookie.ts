/**
 * Session cookie configuration.
 *
 * Host-only cookie on the API domain (no Domain attribute) — the browser
 * sends it on same-site requests; both localhost dev and the
 * *.softlinksolution.org hosts are same-site, so SameSite=Lax suffices.
 * Secure is enabled whenever either public URL is HTTPS.
 */
export const SESSION_COOKIE = 'sth_session';
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SLIDING_RENEW_BELOW_MS = 15 * 24 * 60 * 60 * 1000; // renew when <15d left

const apiPublic = process.env.API_PUBLIC_URL ?? 'http://localhost:3001';
const webApp = process.env.WEB_APP_URL ?? 'http://localhost:3000';
const secure = apiPublic.startsWith('https://') || webApp.startsWith('https://');

export const sessionCookieOptions = {
  httpOnly: true,
  secure,
  sameSite: 'lax' as const,
  path: '/',
};

export function sessionMaxAge(): number {
  return SESSION_TTL_MS;
}

export function shouldSlideRenew(expiresAt: Date): boolean {
  return expiresAt.getTime() - Date.now() < SLIDING_RENEW_BELOW_MS;
}

/** Set (or clear, with null) the session cookie on a response. */
export function setSessionCookie(
  res: { cookie: (name: string, value: string, opts?: object) => void; clearCookie: (name: string, opts?: object) => void },
  token: string | null,
  expiresAt?: Date,
): void {
  if (token === null) {
    res.clearCookie(SESSION_COOKIE, { path: '/' });
    return;
  }
  res.cookie(SESSION_COOKIE, token, {
    ...sessionCookieOptions,
    expires: expiresAt ?? new Date(Date.now() + SESSION_TTL_MS),
  });
}
