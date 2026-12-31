// Trade-story rebuild: all 4 stages at 1366x650 + 360x800, font-size probe, real-time recording.
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const OUT = path.join(__dirname, '..', 'ui-shots', 'home-v8');
const FRAMES = path.join(OUT, 'story-frames');
const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const FFMPEG = process.env.USERPROFILE + '/AppData/Local/ms-playwright/ffmpeg-1013/ffmpeg-win64.exe';

async function clickStage(page, i) {
  await page.evaluate((idx) => {
    const svg = document.querySelector('svg[aria-label]');
    const panel = svg.closest('div.rounded-xl');
    const tabs = [...panel.querySelectorAll('[role="tab"]')];
    tabs[idx] && tabs[idx].click();
  }, i);
  await new Promise((r) => setTimeout(r, 2200));
}

async function fontProbe(page) {
  return page.evaluate(() => {
    const svg = document.querySelector('svg[aria-label]');
    if (!svg) return 'no svg';
    const texts = [...svg.querySelectorAll('text')];
    const sizes = texts.map((t) => {
      const r = t.getBoundingClientRect();
      return Math.round(r.height * 10) / 10;
    }).filter((h) => h > 0);
    return sizes.length ? `min=${Math.min(...sizes)}px max=${Math.max(...sizes)}px count=${sizes.length}` : 'no texts';
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });
  const errors = [];

  for (const vp of [{ n: '1366', w: 1366, h: 650 }, { n: '360', w: 360, h: 800 }]) {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(`[${vp.n}] ${String(e).slice(0, 160)}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${vp.n}] ${m.text().slice(0, 160)}`); });
    await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 120000 });
    await new Promise((r) => setTimeout(r, 1800));

    for (let s = 0; s < 4; s++) {
      await clickStage(page, s);
      await page.screenshot({ path: path.join(OUT, `story-stage${s + 1}-${vp.n}.png`) });
    }
    console.log(vp.n, 'fonts:', await fontProbe(page), '| scrollW:', await page.evaluate(() => document.documentElement.scrollWidth + '/' + innerWidth));
    await page.close();
  }

  // ---- real-time recording at 1366x650 ----
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(`[rec] ${String(e).slice(0, 160)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[rec] ${m.text().slice(0, 160)}`); });
  await page.setViewport({ width: 1366, height: 650, deviceScaleFactor: 1 });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 1200));
  const client = await page.createCDPSession();
  let i = 0;
  client.on('Page.screencastFrame', async (ev) => {
    fs.writeFileSync(path.join(FRAMES, `f${String(i++).padStart(4, '0')}.jpg`), Buffer.from(ev.data, 'base64'));
    client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {});
  });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 });
  await new Promise((r) => setTimeout(r, 16000)); // full loop: 4 stages + 4s hold + restart
  await client.send('Page.stopScreencast');
  await browser.close();
  console.log('frames:', i);
  try {
    execSync(`"${FFMPEG}" -y -framerate 30 -i "${FRAMES}/f%04d.jpg" -c:v libvpx-vp9 -pix_fmt yuv420p -b:v 1.5M "${path.join(OUT, 'story-loop.webm')}"`, { stdio: 'inherit' });
    console.log('webm done');
  } catch (e) {
    console.log('webm failed:', String(e).slice(0, 200));
  }
  console.log('ERRORS:', errors.length ? errors.join(' | ') : 'none');
})();
