const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, '..', 'ui-shots', 'redesign-p2');
const BASE = 'http://localhost:3012';

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });

  for (const [n, w, h] of [['1920', 1920, 900], ['1366', 1366, 650], ['768', 768, 1024], ['360', 360, 800]]) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 120000 });
    await new Promise((r) => setTimeout(r, 2500));

    // top: header + hero
    await page.screenshot({ path: path.join(OUT, `top-${n}.png`) });
    // benefits section
    const benY = await page.evaluate(() => {
      const el = [...document.querySelectorAll('section')].find((s) => /Your Trusted Forex|Akademiyadaada/i.test(s.textContent || ''));
      if (!el) return null;
      return el.offsetTop;
    });
    if (benY != null) {
      await page.evaluate((y) => window.scrollTo(0, y - 70), benY);
      await new Promise((r) => setTimeout(r, 1000));
      await page.screenshot({ path: path.join(OUT, `benefits-${n}.png`) });
    }
    // mid-scroll for header state
    await page.evaluate(() => window.scrollTo(0, 700));
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({ path: path.join(OUT, `mid-${n}.png`) });

    const m = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      headerH: Math.round(document.querySelector('header div')?.getBoundingClientRect().height ?? 0),
    }));
    console.log(n, `overflow=${m.scrollW > m.innerW}`, `hdrH=${m.headerH}`, errors.length ? 'ERR:' + errors.join('|').slice(0, 300) : 'ok');
    await page.close();
  }
  await browser.close();
})();
