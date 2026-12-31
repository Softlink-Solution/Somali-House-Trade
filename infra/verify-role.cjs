// Verify a role dashboard/page renders its own content (no role-home redirect).
// Handles staff 2FA: secrets live in infra/.test-2fa.json (gitignored),
// populated by apps/api/scripts/setup-2fa.ts.
// Usage: node infra/verify-role.cjs <path> <email> <password>
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');

const [PAGE, EMAIL, PASSWORD] = process.argv.slice(2);
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');

function totp(secretB32, label) {
  const t = new OTPAuth.TOTP({
    issuer: 'Somali Trade House',
    label,
    secret: OTPAuth.Secret.fromBase32(secretB32),
  });
  return t.generate();
}

(async () => {
  const exe = process.env.CHROME_PATH || `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
  const b = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e).slice(0, 120)));
  p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('429')) errors.push(m.text().slice(0, 120)); });
  await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
  const login = await p.evaluate(async (email, password) => {
    const r = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, EMAIL, PASSWORD);

  if (login.body?.twoFactorRequired) {
    const storePath = path.resolve(__dirname, '.test-2fa.json');
    const store = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, 'utf8')) : {};
    const secret = store[EMAIL.toLowerCase()];
    if (!secret) {
      console.log('login=2fa-required but no stored secret for', EMAIL);
      await b.close();
      process.exit(1);
    }
    const code = totp(secret, EMAIL);
    const v = await p.evaluate(async (token, c) => {
      const r = await fetch('http://localhost:3001/api/auth/2fa/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ twoFactorToken: token, code: c }),
      });
      return r.status;
    }, login.body.twoFactorToken, code);
    console.log('2fa verify:', v);
  }
  console.log('login:', login.status, login.body?.user?.role ?? login.body?.twoFactorRequired);

  await p.goto('http://localhost:3000' + PAGE, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 2500));
  const m = await p.evaluate(() => ({
    url: location.pathname + location.hash,
    h1: document.querySelector('h1')?.textContent,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  console.log(JSON.stringify(m), 'errors:', errors.length, errors.slice(0, 3));
  await b.close();
})();
