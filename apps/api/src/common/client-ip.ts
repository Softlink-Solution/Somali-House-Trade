import type { Request } from 'express';

/**
 * Real client IP for rate limiting and access logs.
 *
 * Cloudflare sets `CF-Connecting-IP` on every request that arrives through the
 * tunnel. The API binds to 127.0.0.1, so the ONLY public path is cloudflared ->
 * localhost: nothing on the internet can reach the API directly or spoof this
 * header. Local processes are trusted and may set it themselves.
 *
 * Falls back to Express's req.ip, then the socket address.
 */
export function clientIp(req: Request): string {
  const cf = req.headers['cf-connecting-ip'];
  const value = Array.isArray(cf) ? cf[0] : cf;
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return req.ip ?? req.socket?.remoteAddress ?? 'unknown';
}
