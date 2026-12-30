/* Horizontal-overflow check for public pages. */
const puppeteer = require('puppeteer');
const EXE = process.env.CHROME_PATH ||
  `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
const PAGES = ['/courses', '/courses/zaad-edahab-mobile-money-business', '/teachers', '/about'];
const SIZES = [
  { name: '390', width: 390, height: 844 },
  { name: '360', width: 360, height: 780 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1440', width: 1440, height: 900 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
  { name: '360', width: 360, height: 780 },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: EXE,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  for (const p of PAGES) {
    for (const s of SIZES) {
      const page = await browser.newPage();
      await page.setViewport({ width: s.width, height: s.height, deviceScaleFactor: 1 });
      await page.goto(`http://localhost:3000${p}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await sleep(2500);
      const m = await page.evaluate(() => ({
        vw: window.innerWidth,
        sw: document.documentElement.scrollWidth,
      }));
      console.log(`${p} @${s.name}: vw=${m.vw} scrollW=${m.sw} overflow=${m.sw > m.vw + 1}`);
      await page.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
