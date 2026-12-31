/**
 * One-off QA helper: enable TOTP 2FA on a staff test account and store the
 * base32 secret for screenshot/verify scripts.
 *
 *   pnpm --filter api exec tsx --env-file=.env scripts/setup-2fa.ts <email> <password>
 *
 * Writes/merges infra/.test-2fa.json (gitignored) — never commit real secrets.
 */
import * as OTPAuth from 'otpauth';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const API = process.env.API_URL ?? 'http://localhost:3001';
const OUT = resolve(__dirname, '../../../infra/.test-2fa.json');

async function call(path: string, init: RequestInit = {}, cookie = '') {
  const res = await fetch(`${API}/api${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', cookie, ...(init.headers ?? {}) },
  });
  const setCookie = res.headers.get('set-cookie') ?? '';
  const jar = [cookie, setCookie.split(';')[0]].filter(Boolean).join('; ');
  const body = await res.json().catch(() => null);
  return { status: res.status, body, jar };
}

const main = async () => {
  const [email = '', password = ''] = process.argv.slice(2);
  if (!email || !password) {
    console.error('Usage: setup-2fa.ts <email> <password>');
    process.exit(1);
  }

  const login = await call('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (login.status !== 200) throw new Error(`login failed: ${login.status} ${JSON.stringify(login.body)}`);

  // Already has a session (no 2FA yet) — go straight to setup.
  if (login.body?.twoFactorRequired) {
    console.error('Account already requires 2FA — cannot self-serve setup.');
    process.exit(1);
  }
  const cookie = login.jar;

  const setup = await call('/auth/2fa/setup', { method: 'POST' }, cookie);
  if (setup.status !== 200 && setup.status !== 201) {
    throw new Error(`2fa setup failed: ${setup.status} ${JSON.stringify(setup.body)}`);
  }
  const secret: string = setup.body.secret;

  const totp = new OTPAuth.TOTP({
    issuer: 'Somali Trade House',
    label: email,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secret),
  });
  const code = totp.generate();

  const enable = await call('/auth/2fa/enable', { method: 'POST', body: JSON.stringify({ code }) }, cookie);
  if (enable.status !== 200 && enable.status !== 201 && enable.status !== 204) {
    throw new Error(`2fa enable failed: ${enable.status} ${JSON.stringify(enable.body)}`);
  }

  const store = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
  store[email.toLowerCase()] = secret;
  writeFileSync(OUT, JSON.stringify(store, null, 2));
  console.log(`2FA enabled for ${email}; secret stored in infra/.test-2fa.json`);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
