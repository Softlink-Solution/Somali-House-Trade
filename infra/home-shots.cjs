const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, '..', 'ui-shots', 'home-v3');
const SIZES = [
  { n: '360', w: 360, h: 800 },
  { n: '768', w: 768, h: 1024 },
  { n: '1280', w: 1280, h: 800 },
  { n: '1920', w: 1920, h: 1080 },
];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });
  const errors = [];
  for (const s of SIZES) {
    const page = await browser.newPage();
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${s.n}] ${m.text().slice(0, 200)}`); });
    page.on('pageerror', (e) => errors.push(`[${s.n}] PAGEERROR ${String(e).slice(0, 200)}`));
    await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 120000 });
    await new Promise((r) => setTimeout(r, 2500));
    // full-page screenshot
    await page.screenshot({ path: path.join(OUT, `home-full-${s.n}.png`), fullPage: true });
    // viewport top shot
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: path.join(OUT, `home-top-${s.n}.png`) });
    console.log('saved', s.n);
    await page.close();
  }
  await browser.close();
  console.log('CONSOLE ERRORS:', errors.length ? errors.join('\n') : 'none');
})();
