// Verify a role dashboard renders its own content (no role-home redirect).
// Usage: node infra/verify-role.cjs <path> <email> <password>
const puppeteer = require('puppeteer');
const [PATH, EMAIL, PASSWORD] = process.argv.slice(2);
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
    return r.status;
  }, EMAIL, PASSWORD);
  await p.goto('http://localhost:3000' + PATH, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 2500));
  const m = await p.evaluate(() => ({
    url: location.pathname + location.hash,
    h1: document.querySelector('h1')?.textContent,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  console.log(`login=${login}`, JSON.stringify(m), 'errors:', errors.length, errors.slice(0, 3));
  await b.close();
})();
