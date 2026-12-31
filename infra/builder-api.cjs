// QA helper: call builder API as teacher@example.com (2FA-aware login).
// Usage: node infra/builder-api.cjs <METHOD> <path> [jsonBody]
const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');

const API = process.env.API_URL ?? 'http://localhost:3011';
const store = JSON.parse(fs.readFileSync(path.resolve(__dirname, '.test-2fa.json'), 'utf8'));

function totp(secretB32) {
  return new OTPAuth.TOTP({
    issuer: 'Somali Trade House',
    label: 'teacher@example.com',
    secret: OTPAuth.Secret.fromBase32(secretB32),
  }).generate();
}

async function call(p, init = {}, cookie = '') {
  const res = await fetch(`${API}/api${p}`, {
    ...init,
    headers: { 'content-type': 'application/json', cookie, ...(init.headers ?? {}) },
  });
  const setCookie = res.headers.get('set-cookie') ?? '';
  const jar = [cookie, setCookie.split(';')[0]].filter(Boolean).join('; ');
  return { status: res.status, body: await res.json().catch(() => null), jar };
}

(async () => {
  const [method = 'GET', p = '', body] = process.argv.slice(2);
  let login = await call('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'teacher@example.com', password: 'Teacher-1212' }),
  });
  if (login.body?.twoFactorRequired) {
    const v = await call('/auth/2fa/verify', {
      method: 'POST',
      body: JSON.stringify({ twoFactorToken: login.body.twoFactorToken, code: totp(store['teacher@example.com']) }),
    }, login.jar);
    login = v;
  }
  if (login.status !== 200 && login.status !== 201) {
    console.log('LOGIN FAIL', login.status, JSON.stringify(login.body));
    process.exit(1);
  }
  const r = await call(p, {
    method,
    body: body ? JSON.stringify(JSON.parse(body)) : undefined,
  }, login.jar);
  console.log(r.status, JSON.stringify(r.body).slice(0, 1200));
})();
