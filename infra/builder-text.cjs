const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');
const store = JSON.parse(fs.readFileSync(path.resolve(__dirname, '.test-2fa.json'), 'utf8'));
const totp = (s) => new OTPAuth.TOTP({ issuer: 'Somali Trade House', label: 'teacher@example.com', secret: OTPAuth.Secret.fromBase32(s) }).generate();

async function call(page, p, init = {}) {
  return page.evaluate(async (p, init) => {
    const r = await fetch('http://localhost:3011/api' + p, {
      ...init, headers: { 'content-type': 'application/json', ...(init.headers ?? {}) }, credentials: 'include',
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, p, init);
}

(async () => {
  const exe = process.env.USERPROFILE + '\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe';
  const b = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto('http://localhost:3002/login', { waitUntil: 'networkidle0' });
  let login = await call(p, '/auth/login', { method: 'POST', body: JSON.stringify({ email: 'teacher@example.com', password: 'Teacher-1212' }) });
  if (login.body?.twoFactorRequired) {
    login = await call(p, '/auth/2fa/verify', { method: 'POST', body: JSON.stringify({ twoFactorToken: login.body.twoFactorToken, code: totp(store['teacher@example.com']) }) });
  }
  console.log('login', login.status);
  for (const t of process.argv.slice(2)) {
    await p.goto('http://localhost:3002' + t, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));
    const text = await p.evaluate(() => document.body.innerText);
    console.log(`\n===== ${t} =====\n${text.slice(0, 1200)}`);
  }
  await b.close();
})();
