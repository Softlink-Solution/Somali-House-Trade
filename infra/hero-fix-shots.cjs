// Verification shots: hero stage 4 + learning path at 1440x900 / 360x800.
const puppeteer = require('puppeteer');
const path = require('path');
const OUT = path.join(__dirname, '..', 'ui-shots', 'home-v5');
const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });
  const errors = [];
  for (const vp of [{ n: '1440', w: 1440, h: 900 }, { n: '360', w: 360, h: 800 }]) {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(`[${vp.n}] ${String(e).slice(0, 160)}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${vp.n}] ${m.text().slice(0, 160)}`); });
    await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 120000 });
    await new Promise((r) => setTimeout(r, 1800));

    // hero -> stage 4 (tab index 3)
    await page.evaluate(() => { const t = [...document.querySelectorAll('[role="tab"]')]; t[3] && t[3].click(); });
    await new Promise((r) => setTimeout(r, 1400));
    await page.screenshot({ path: path.join(OUT, `hero-stage4-${vp.n}.png`) });

    // scroll to learning path and let the path draw
    await page.evaluate(() => {
      const els = [...document.querySelectorAll('section')];
      const lp = els.find((s) => s.getAttribute('aria-label') && s.querySelector('svg path[stroke="#DC8E06"]'));
      (lp || document.querySelectorAll('section')[1]).scrollIntoView({ block: 'center' });
    });
    await new Promise((r) => setTimeout(r, 2200));
    await page.screenshot({ path: path.join(OUT, `learning-path-${vp.n}.png`) });

    // featured: click BEGINNER filter (single course -> full width)
    await page.evaluate(() => {
      const secs = [...document.querySelectorAll('section')];
      const feat = secs.find((s) => s.textContent && s.querySelectorAll('[role="tab"]').length > 4);
      feat && feat.scrollIntoView({ block: 'start' });
    });
    await new Promise((r) => setTimeout(r, 900));
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('button[role="tab"]')];
      const b = btns.find((x) => /beginner/i.test(x.textContent));
      b && b.click();
    });
    await new Promise((r) => setTimeout(r, 900));
    await page.screenshot({ path: path.join(OUT, `featured-beginner-${vp.n}.png`) });
    console.log(vp.n, 'done');
    await page.close();
  }
  await browser.close();
  console.log('ERRORS:', errors.length ? errors.join(' | ') : 'none');
})();
