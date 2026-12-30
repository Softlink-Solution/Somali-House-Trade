const puppeteer = require('puppeteer');
(async () => {
  const exe = process.env.CHROME_PATH || `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
  const b = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e).slice(0, 120)));
  await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
  await p.evaluate(async () => {
    await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ email: 'student@example.com', password: 'Student-1212' }),
    });
  });
  await p.goto('http://localhost:3000/learn', { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 2500));
  const m = await p.evaluate(() => ({
    url: location.pathname + location.hash,
    h1: document.querySelector('h1')?.textContent,
    body: document.body.innerText.slice(0, 400),
    sampleBadge: document.body.innerText.includes('Sample data'),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  console.log(JSON.stringify(m, null, 2));
  console.log('pageerrors:', errors.length, errors.slice(0, 3));
  await b.close();
})();
