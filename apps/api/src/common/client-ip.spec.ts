import { describe, expect, it } from 'vitest';
import type { Request } from 'express';
import { clientIp } from './client-ip';

function req(partial: Partial<Request>): Request {
  return {
    headers: {},
    socket: { remoteAddress: '127.0.0.1' },
    ...partial,
  } as unknown as Request;
}

describe('clientIp', () => {
  it('prefers CF-Connecting-IP (set by Cloudflare edge via tunnel)', () => {
    expect(
      clientIp(
        req({ headers: { 'cf-connecting-ip': '203.0.113.9' } } as Partial<Request>),
      ),
    ).toBe('203.0.113.9');
  });

  it('trims whitespace and takes first value of arrays', () => {
    expect(
      clientIp(
        req({
          headers: { 'cf-connecting-ip': ' 198.51.100.7 ' },
        } as Partial<Request>),
      ),
    ).toBe('198.51.100.7');
  });

  it('falls back to req.ip when header absent', () => {
    expect(clientIp(req({ ip: '10.0.0.5' }))).toBe('10.0.0.5');
  });

  it('falls back to socket address last', () => {
    expect(clientIp(req({}))).toBe('127.0.0.1');
  });
});
