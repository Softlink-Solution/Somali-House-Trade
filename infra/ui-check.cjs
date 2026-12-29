/* DOM metrics check for the admin dashboard layout. */
const path = require('path');
const puppeteer = require('puppeteer');

const EXE = process.env.CHROME_PATH ||
  `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;

const TARGET = process.argv[2] || '/admin';
const EMAIL = process.argv[3] || 'nazirfxone@gmail.com';
const PASSWORD = process.argv[4] || 'Hacksom-1212';
const SIZES = [
  { name: '1920', width: 1920, height: 1080 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1280', width: 1280, height: 800 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
  { name: '360', width: 360, height: 780 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: EXE,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1'],
  });

  for (const size of SIZES) {
    const page = await browser.newPage();
    await page.setViewport({ width: size.width, height: size.height, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
    await sleep(1500);
    await page.evaluate(async (email, password) => {
      await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
    }, EMAIL, PASSWORD);
    await page.goto(`http://localhost:3000${TARGET}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.recharts-surface', { timeout: 30000 }).catch(() => {});
    await sleep(2500);

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const grid = document.querySelector('main .grid-cols-12');
      const cells = grid ? [...grid.children] : [];
      const rects = cells.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom) };
      });
      // group by row (same y)
      const rows = {};
      rects.forEach((r) => {
        const key = r.y;
        (rows[key] = rows[key] || []).push(r);
      });
      const rowSummary = Object.values(rows).map((rs) => ({
        y: rs[0].y,
        bottoms: [...new Set(rs.map((r) => r.bottom))],
        count: rs.length,
      }));
      // clipped content: any element wider than viewport or overflowing card
      const vw = window.innerWidth;
      let hOverflow = doc.scrollWidth > vw + 1;
      // find widest offender
      let offender = null;
      if (hOverflow) {
        document.querySelectorAll('*').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.right > vw + 2 && (!offender || r.right > offender.right)) offender = { tag: el.tagName, cls: (el.className || '').toString().slice(0, 60), right: Math.round(r.right) };
        });
      }
      // cards whose content overflows horizontally inside widget card
      const clippedCards = [];
      document.querySelectorAll('main .grid-cols-12 > *').forEach((cell) => {
        const card = cell.querySelector('[class*="rounded-[10px]"]');
        if (card && card.scrollWidth > card.clientWidth + 2) {
          clippedCards.push((card.textContent || '').slice(0, 40));
        }
      });
      return {
        vw,
        scrollW: doc.scrollWidth,
        hOverflow,
        offender,
        clippedCards,
        rowSummary,
        cellCount: cells.length,
      };
    });

    console.log(`\n=== ${size.name} (${size.width}px) ===`);
    console.log(`viewport=${metrics.vw} scrollW=${metrics.scrollW} hOverflow=${metrics.hOverflow}`);
    if (metrics.offender) console.log('offender:', JSON.stringify(metrics.offender));
    if (metrics.clippedCards.length) console.log('clippedCards:', metrics.clippedCards);
    metrics.rowSummary.forEach((r) => console.log(`  row y=${r.y} cells=${r.count} bottoms=[${r.bottoms.join(',')}]`));
    await page.close();
  }

  await browser.close();
})();
