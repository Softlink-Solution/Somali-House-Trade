// End-to-end check: /reports builder runs a report and renders rows + CSV button.
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

// Reuse the login helper from ui-screenshots by requiring it is awkward (it runs
// on import), so inline the same flow.
const { createRequire } = require('module');
const apiRequire = createRequire(path.resolve(__dirname, '../apps/api/package.json'));
const OTPAuth = apiRequire('otpauth');

function totp(secretB32, label) {
  const t = new OTPAuth.TOTP({ issuer: 'Somali Trade House', label, secret: OTPAuth.Secret.fromBase32(secretB32) });
  return t.generate();
}

(async () => {
  const exe = process.env.CHROME_PATH || `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
  const b = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('429')) errors.push(m.text().slice(0, 160)); });

  await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
  const login = await p.evaluate(async () => {
    const r = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ email: 'admin-test@example.com', password: 'Admin-1212' }),
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  });
  if (login.body?.twoFactorRequired) {
    const store = JSON.parse(fs.readFileSync(path.resolve(__dirname, '.test-2fa.json'), 'utf8'));
    const code = totp(store['admin-test@example.com'], 'admin-test@example.com');
    await p.evaluate(async (token, c) => {
      await fetch('http://localhost:3001/api/auth/2fa/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ twoFactorToken: token, code: c }),
      });
    }, login.body.twoFactorToken, code);
  }

  await p.goto('http://localhost:3000/reports', { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 2000));

  // Click "Run report"
  const clicked = await p.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => /run report|samee warbixin/i.test(b.textContent ?? ''));
    if (btn) { btn.click(); return true; }
    return false;
  });
  await new Promise((r) => setTimeout(r, 3000));

  const m = await p.evaluate(() => ({
    runClicked: true,
    tableRows: document.querySelectorAll('tbody tr').length,
    hasChart: !!document.querySelector('.recharts-wrapper'),
    exportBtn: [...document.querySelectorAll('button')].some((b) => /csv/i.test(b.textContent ?? '')),
    bodySnippet: document.body.innerText.slice(0, 300),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  console.log('clicked:', clicked, JSON.stringify(m, null, 2));
  console.log('errors:', errors.length, errors.slice(0, 4));
  await new Promise((r) => setTimeout(r, 800));
  await p.screenshot({ path: path.resolve(__dirname, '../ui-shots/_reports-run-1440.png'), fullPage: true });
  console.log('saved ui-shots/_reports-run-1440.png');
  await b.close();
})();
