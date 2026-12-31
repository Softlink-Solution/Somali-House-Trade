// Verify sample-data OFF build renders empty states, no sample badge, no fake numbers.
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');

function totp(s, l) { return new OTPAuth.TOTP({ issuer: 'Somali Trade House', label: l, secret: OTPAuth.Secret.fromBase32(s) }).generate(); }

async function login(page, email, password) {
  const r = await page.evaluate(async (email, password) => {
    const res = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  }, email, password);
  if (r.body?.twoFactorRequired) {
    const store = JSON.parse(fs.readFileSync(path.resolve(__dirname, '.test-2fa.json'), 'utf8'));
    await page.evaluate(async (token, code) => {
      await fetch('http://localhost:3001/api/auth/2fa/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ twoFactorToken: token, code }),
      });
    }, r.body.twoFactorToken, totp(store[email.toLowerCase()], email));
  }
  return r.status;
}

(async () => {
  const exe = process.env.CHROME_PATH || `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
  const b = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
  await login(p, 'student@example.com', 'Student-1212');
  await p.goto('http://localhost:3000/learn', { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 2500));
  const learn = await p.evaluate(() => ({
    sampleBadge: document.body.innerText.includes('Sample data'),
    emptyStates: (document.body.innerText.match(/Nothing here yet|Wali waxba/gi) || []).length,
    fakeNumbers: /1,284|932|417/.test(document.body.innerText),
    kpiZeros: (document.body.innerText.match(/\b0\b/g) || []).length,
  }));
  console.log('LEARN:', JSON.stringify(learn));

  // admin
  await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
  await login(p, 'admin-test@example.com', 'Admin-1212');
  await p.goto('http://localhost:3000/admin', { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 2500));
  const admin = await p.evaluate(() => ({
    sampleBadge: document.body.innerText.includes('Sample data'),
    emptyStates: (document.body.innerText.match(/Nothing here yet|Wali waxba/gi) || []).length,
    fakeRevenue: /12\.5|\$12|1,284/.test(document.body.innerText),
  }));
  console.log('ADMIN:', JSON.stringify(admin));
  await b.close();
})();
