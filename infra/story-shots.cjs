// Capture all 5 story stages at 1366x650 and 360x800 + checks.
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const EXE = process.env.CHROME || `${process.env.USERPROFILE}/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe`;
const OUT = path.join(__dirname, '..', 'ui-shots', 'home-v8');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function probe(width, height, tag) {
  const browser = await puppeteer.launch({
    executablePath: EXE, headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(2500);

  // locate the story panel: the svg with viewBox starting "0 0 1200" or "0 0 430"
  const svgSel = await page.evaluateHandle(() => {
    const svgs = [...document.querySelectorAll('svg')];
    return svgs.find((s) => /^0 0 (1200|430) /.test(s.getAttribute('viewBox') || '')) || null;
  });
  const hasSvg = await page.evaluate((s) => !!s, svgSel);
  console.log(`[${tag}] story svg found: ${hasSvg}`);
  if (!hasSvg) { await browser.close(); return { errors }; }

  // pause autoplay, then jump per stage
  const panel = await svgSel.evaluateHandle((s) => s.closest('div[class*="rounded-xl"]'));
  const pauseBtn = await panel.evaluateHandle((p) => p.querySelector('button[aria-pressed]'));
  if (pauseBtn.asElement()) await pauseBtn.click();
  await sleep(300);

  const tabs = await panel.evaluate((p) => [...p.querySelectorAll('[role="tab"]')].length);
  console.log(`[${tag}] stage tabs: ${tabs}`);

  const settle = { 1: 3600, 2: 1400, 3: 1700, 4: 2000, 5: 9500 };
  for (let s = 1; s <= 5; s++) {
    await page.evaluate((p, idx) => {
      const btns = [...p.querySelectorAll('[role="tab"]')];
      btns[idx]?.click();
    }, panel, s - 1);
    await sleep(settle[s]);
    await page.screenshot({ path: path.join(OUT, `story-stage${s}-${tag}.png`) });
    console.log(`[${tag}] stage ${s} shot`);
  }

  // bounds check: any svg text outside viewBox
  const oob = await page.evaluate((s) => {
    const svg = s;
    const vb = svg.viewBox.baseVal;
    const bad = [];
    svg.querySelectorAll('text').forEach((t) => {
      const b = t.getBBox();
      if (b.x < -2 || b.y < -2 || b.x + b.width > vb.width + 2 || b.y + b.height > vb.height + 2)
        bad.push(t.textContent);
    });
    return bad;
  }, svgSel);
  console.log(`[${tag}] texts out of bounds: ${oob.length}`, oob.slice(0, 6));

  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(`[${tag}] scrollW=${scrollW} innerW=${width} errors=${errors.length}`);
  errors.slice(0, 5).forEach((e) => console.log('  ERR:', e.slice(0, 160)));
  await browser.close();
  return { errors, oob };
}

(async () => {
  await probe(1366, 650, '1366');
  await probe(360, 800, '360');
})();
