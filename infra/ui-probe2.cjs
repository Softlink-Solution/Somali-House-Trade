const puppeteer = require('puppeteer');
const EXE = process.env.CHROME_PATH ||
  `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
const TARGET = process.argv[2] || '/teacher';
const EMAIL = process.argv[3] || 'teacher@sth.local';
const PASSWORD = process.argv[4] || 'Test1234!';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: EXE,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 200)); });
  await page.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  await page.evaluate(async (email, password) => {
    await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
  }, EMAIL, PASSWORD);
  await page.goto(`http://localhost:3000${TARGET}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('main .grid-cols-12, main h1', { timeout: 60000 }).catch(() => {});
  await sleep(3000);
  const info = await page.evaluate(() => {
    const grid = document.querySelector('main .grid-cols-12');
    if (!grid) return { grid: false, bodyText: document.body.innerText.slice(0, 300) };
    return {
      grid: true,
      cells: grid.children.length,
      titles: [...grid.children].map((c) => {
        const h = c.querySelector('h3');
        const r = c.getBoundingClientRect();
        return `${h ? h.textContent.slice(0, 25) : '(no title)'} y=${Math.round(r.y)} h=${Math.round(r.height)} cls=${c.className.toString().replace(/col-span-\d+|min-\[\d+px\]:[a-z-]+|min-w-0|h-full/g, '').replace(/\s+/g, ' ').slice(0, 80)}`;
      }),
    };
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
