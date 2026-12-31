const puppeteer = require('puppeteer');
(async () => {
  const exe = process.env.USERPROFILE + '\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe';
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
  const login = await page.evaluate(async () => {
    const r = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email: 'student@example.com', password: 'Student-1212' }),
    });
    return { status: r.status, body: await r.json().catch(() => null) };
  });
  console.log('login:', login.status);
  for (const url of ['/learn', '/learn/forex-beginner-course', '/courses/forex-beginner-course']) {
    await page.goto('http://localhost:3000' + url, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));
    const text = await page.evaluate(() => document.body.innerText.slice(0, 500));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`\n=== ${url} (overflow ${overflow}px) ===\n${text}`);
  }
  console.log('\nERRORS:', errors.length ? errors.slice(0, 8) : 'none');
  await browser.close();
})();
