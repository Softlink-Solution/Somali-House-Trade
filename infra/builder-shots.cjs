// Screenshot the course builder UI (web :3002, api :3011) as teacher@example.com.
// Usage: node infra/builder-shots.cjs [path ...]
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');

const WEB = 'http://localhost:3002';
const API = 'http://localhost:3011';
const OUT = path.join(__dirname, '..', 'ui-shots');
const EMAIL = 'teacher@example.com';
const PASSWORD = 'Teacher-1212';

function totp(secretB32) {
  return new OTPAuth.TOTP({
    issuer: 'Somali Trade House', label: EMAIL,
    secret: OTPAuth.Secret.fromBase32(secretB32),
  }).generate();
}

async function apiCall(page, p, init = {}) {
  return page.evaluate(async (p, init) => {
    const r = await fetch('http://localhost:3011/api' + p, {
      ...init,
      headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
      credentials: 'include',
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, p, init);
}

(async () => {
  const targets = process.argv.slice(2);
  if (!targets.length) targets.push('/teacher/courses');
  fs.mkdirSync(OUT, { recursive: true });
  const exe = process.env.USERPROFILE + '\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe';
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });

  for (const size of [{ n: '1440', w: 1440, h: 900 }, { n: '390', w: 390, h: 844 }]) {
    const page = await browser.newPage();
    await page.setViewport({ width: size.w, height: size.h });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(WEB + '/login', { waitUntil: 'networkidle0' });

    let login = await apiCall(page, '/auth/login', {
      method: 'POST', body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });
    if (login.body?.twoFactorRequired) {
      const store = JSON.parse(fs.readFileSync(path.resolve(__dirname, '.test-2fa.json'), 'utf8'));
      const v = await apiCall(page, '/auth/2fa/verify', {
        method: 'POST',
        body: JSON.stringify({ twoFactorToken: login.body.twoFactorToken, code: totp(store[EMAIL]) }),
      });
      login = v;
    }
    console.log(`[${size.n}] login:`, login.status);
    if (login.status !== 200 && login.status !== 201) { console.log(JSON.stringify(login.body)); }

    for (const t of targets) {
      await page.goto(WEB + t, { waitUntil: 'networkidle0' });
      await new Promise((r) => setTimeout(r, 1500));
      const name = t.replace(/\//g, '_').replace(/^_/, '') || 'home';
      const file = path.join(OUT, `_${name}-${size.n}.png`);
      await page.screenshot({ path: file, fullPage: true });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const h1 = await page.evaluate(() => document.querySelector('h1')?.innerText ?? '');
      console.log(`[${size.n}] ${t} -> ${file} | h1="${h1}" overflow=${overflow}px errors=${errors.length}`);
    }
    if (errors.length) console.log('  pageerrors:', errors.slice(0, 3));
    await page.close();
  }
  await browser.close();
})();
