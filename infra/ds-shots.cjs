const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, '..', 'ui-shots');
const SIZES = [
  { name: '1440', width: 1440, height: 900 },
  { name: '390', width: 390, height: 844 },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const exe = `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });
  for (const s of SIZES) {
    const page = await browser.newPage();
    await page.setViewport({ width: s.width, height: s.height, deviceScaleFactor: 1 });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('http://localhost:3100/design-system', { waitUntil: 'networkidle2', timeout: 120000 });
    await new Promise((r) => setTimeout(r, 1500));
    const file = path.join(OUT, `_ds-${s.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`[${s.name}] saved ${file} overflow=${overflow}px consoleErrors=${errors.length}`);
    errors.slice(0, 5).forEach((e) => console.log('  ERR:', e.slice(0, 200)));
    await page.close();
  }
  await browser.close();
})();
