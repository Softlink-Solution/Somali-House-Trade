/**
 * UI spec §11: screenshot the app at 1440 / 768 / 390px for approval.
 * Usage: node infra/ui-screenshots.cjs [path] [email] [password]
 * Requires the dev stack (web :3000, api :3001) and global puppeteer.
 */
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');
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

async function apiLogin(page, email, password) {
  const login = await page.evaluate(async (email, password) => {
    const r = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, email, password);
  if (login.body?.twoFactorRequired) {
    const storePath = path.resolve(__dirname, '.test-2fa.json');
    const store = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, 'utf8')) : {};
    const secret = store[email.toLowerCase()];
    if (!secret) return { status: login.status, body: { error: 'no stored 2FA secret' } };
    const v = await page.evaluate(async (token, code) => {
      const r = await fetch('http://localhost:3001/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ twoFactorToken: token, code }),
      });
      return { status: r.status, body: await r.json().catch(() => null) };
    }, login.body.twoFactorToken, totp(secret, email));
    return { status: v.status, body: v.body };
  }
  return login;
}

let TARGET = process.argv[2] || '/admin';
if (!TARGET.startsWith('/')) TARGET = '/' + TARGET.split(/[\\/]/).pop();
const EMAIL = process.argv[3] || 'nazirfxone@gmail.com';
const PASSWORD = process.argv[4] || 'Hacksom-1212';
const OUT = path.join(__dirname, '..', 'ui-shots');

const ALL_SIZES = [
  { name: '1920', width: 1920, height: 1080 },
  { name: '1440', width: 1440, height: 900 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
];
const ONLY = process.env.SHOT_SIZES ? process.env.SHOT_SIZES.split(',') : null;
const SIZES = ONLY ? ALL_SIZES.filter((s) => ONLY.includes(s.name)) : ALL_SIZES;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const exe =
    process.env.CHROME_PATH ||
    `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: exe,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  // One page per size; log in once per context is complex — instead log in
  // via fetch inside each page (cookie is host-scoped, port-independent).
  for (const size of SIZES) {
    const page = await browser.newPage();
    await page.setViewport({ width: size.width, height: size.height, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded', timeout: 90000 });

    const login = await apiLogin(page, EMAIL, PASSWORD);
    console.log(`[${size.name}] login:`, login.status, login.body?.user?.role ?? JSON.stringify(login.body).slice(0, 80));

    await page.goto(`http://localhost:3000${TARGET}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    // Wait for auth + widgets to mount, then for mount animations to finish.
    await page
      .waitForSelector('h1, .recharts-surface', { timeout: 60000 })
      .catch(() => console.log(`[${size.name}] WARN: chart/main selector timeout`));
    await new Promise((r) => setTimeout(r, 2500));
    const file = path.join(OUT, `${TARGET.replace(/[^a-zA-Z0-9]+/g, '_') || 'root'}-${size.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(`[${size.name}] saved ${file}`);
    await page.close();
  }

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
