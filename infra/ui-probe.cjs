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
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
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
  const info = await page.evaluate(() => {
    return [...document.querySelectorAll('.recharts-surface')].map((s) => {
      const r = s.getBoundingClientRect();
      let p = s.parentElement;
      const chain = [];
      while (p && chain.length < 6) {
        const pr = p.getBoundingClientRect();
        chain.push(`${p.tagName}.${(p.className || '').toString().slice(0, 50)} h=${Math.round(pr.height)}`);
        p = p.parentElement;
      }
      return { svgH: Math.round(r.height), svgW: Math.round(r.width), chain };
    });
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
