const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, '..', 'ui-shots', 'home-v4');

// viewport-sized captures at real scroll positions
const STOPS = [
  ['01-hero', 0],
  ['02-lp-start', null],   // resolved at runtime: LP section top
  ['03-lp-mid', null],
  ['04-lp-end', null],
  ['05-categories', null],
  ['06-featured', null],
  ['07-story', null],
  ['08-teacher', null],
  ['09-faq', null],
  ['10-closing', null],
];

async function sectionTops(page) {
  return page.evaluate(() => {
    const secs = [...document.querySelectorAll('main section, footer')];
    return secs.map((s) => ({ top: s.offsetTop, h: s.offsetHeight }));
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });

  for (const vp of [{ n: '1440', w: 1440, h: 900 }, { n: '360', w: 360, h: 800 }]) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
    await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 120000 });
    await new Promise((r) => setTimeout(r, 2000));

    const tops = await sectionTops(page);
    // map stops to sections: 0 hero, 1 lp, 4 categories(idx varies) — resolve by order
    // sections order: hero, lp-pinned(hidden on mobile→h0), lp-mobile(h0 on desktop), cats, featured, story, teacher, faq, footer
    const visible = tops.filter((s) => s.h > 50);
    // visible[0]=hero, [1]=lp(or cats on mobile), then rest in order
    const isDesktop = vp.w >= 768;
    const lpIdx = isDesktop ? 1 : -1;
    const base = 2; // visible[0]=hero, [1]=learning path (pinned or static), [2]=categories

    const targets = [];
    targets.push({ name: '01-hero', y: 0 });
    if (isDesktop) {
      const lp = visible[1];
      targets.push({ name: '02-lp-start', y: lp.top + 80 });
      targets.push({ name: '03-lp-mid', y: lp.top + lp.h * 0.55 - vp.h / 2 });
      targets.push({ name: '04-lp-end', y: lp.top + lp.h - vp.h - 40 });
    }
    const cats = visible[base];
    const feat = visible[base + 1];
    const story = visible[base + 2];
    const teacher = visible[base + 3];
    const faq = visible[base + 4];
    const foot = visible[visible.length - 1];
    if (cats) targets.push({ name: '05-categories', y: cats.top + 100 });
    if (feat) targets.push({ name: '06-featured', y: feat.top + 100 });
    if (story) targets.push({ name: '07-story', y: story.top + 200 });
    if (teacher) targets.push({ name: '08-teacher', y: teacher.top + 200 });
    if (faq) targets.push({ name: '09-faq', y: faq.top + 100 });
    if (foot) targets.push({ name: '10-closing', y: foot.top + 300 });

    for (const t of targets) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, t.y));
      await new Promise((r) => setTimeout(r, 1400)); // let reveals finish
      await page.screenshot({ path: path.join(OUT, `${vp.n}-${t.name}.png`) });
      console.log(vp.n, t.name, 'y=' + Math.round(t.y));
    }
    console.log(vp.n, 'ERRORS:', errors.length ? errors.join(' | ') : 'none');
    await page.close();
  }
  await browser.close();
})();
