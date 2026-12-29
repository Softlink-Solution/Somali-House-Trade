const puppeteer = require('puppeteer');
const EXE = process.env.CHROME_PATH ||
  `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: EXE,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  for (const w of [768, 390]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: 1000, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
    await sleep(1200);
    await page.evaluate(async () => {
      await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: 'nazirfxone@gmail.com', password: 'Hacksom-1212' }),
      });
    });
    await page.goto('http://localhost:3000/admin', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.recharts-surface', { timeout: 30000 }).catch(() => {});
    await sleep(2500);
    const cards = await page.evaluate(() =>
      [...document.querySelectorAll('main .grid-cols-12 > *')].map((c) => {
        const r = c.getBoundingClientRect();
        const t = c.querySelector('h3,h2,[class*="font-semibold"]');
        return { y: Math.round(r.y), h: Math.round(r.height), title: (t ? t.textContent : '').slice(0, 34) };
      })
    );
    console.log(`=== ${w}px ===`);
    cards.forEach((c) => console.log(` y=${c.y} h=${c.h} "${c.title}"`));
    await page.close();
  }
  await browser.close();
})();
