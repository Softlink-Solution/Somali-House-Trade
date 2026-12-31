// Hero trade-story: stage screenshots (1440x900, 360x800) + autoplay recording.
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const OUT = path.join(__dirname, '..', 'ui-shots', 'home-v4');
const FRAMES = path.join(OUT, 'hero-frames');
const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const FFMPEG = process.env.USERPROFILE + '/AppData/Local/ms-playwright/ffmpeg-1013/ffmpeg-win64.exe';

async function clickTab(page, idx) {
  await page.evaluate((i) => {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    tabs[i] && tabs[i].click();
  }, idx);
  await new Promise((r) => setTimeout(r, 1600));
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });
  const errors = [];

  for (const vp of [{ n: '1440', w: 1440, h: 900 }, { n: '360', w: 360, h: 800 }]) {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(`[${vp.n}] ${String(e).slice(0, 160)}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${vp.n}] ${m.text().slice(0, 160)}`); });
    await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 120000 });
    await new Promise((r) => setTimeout(r, 1800));

    // stage 2 = tab index 1, stage 4 = tab index 3
    await clickTab(page, 1);
    await page.screenshot({ path: path.join(OUT, `hero-${vp.n}-stage2.png`) });
    await clickTab(page, 3);
    await page.screenshot({ path: path.join(OUT, `hero-${vp.n}-stage4.png`) });
    // stage 5 / replay state
    await page.evaluate(() => {
      const tabs = [...document.querySelectorAll('[role="tab"]')];
      tabs[3] && tabs[3].click();
    });
    await new Promise((r) => setTimeout(r, 3200)); // let auto-advance reach stage 5
    await page.screenshot({ path: path.join(OUT, `hero-${vp.n}-stage5.png`) });
    console.log(vp.n, 'done');
    await page.close();
  }

  // ---- record autoplay story at 1440 ----
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(`[rec] ${String(e).slice(0, 160)}`));
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 1200));
  const client = await page.createCDPSession();
  let i = 0;
  client.on('Page.screencastFrame', async (ev) => {
    fs.writeFileSync(path.join(FRAMES, `f${String(i++).padStart(4, '0')}.jpg`), Buffer.from(ev.data, 'base64'));
    client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {});
  });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 75, everyNthFrame: 2 });
  // hold on hero ~14s so the full story + hold plays
  await new Promise((r) => setTimeout(r, 14500));
  await client.send('Page.stopScreencast');
  await browser.close();
  console.log('frames:', i);
  try {
    execSync(`"${FFMPEG}" -y -framerate 30 -i "${FRAMES}/f%04d.jpg" -c:v libvpx-vp9 -pix_fmt yuv420p -b:v 1M "${path.join(OUT, 'hero-story.webm')}"`, { stdio: 'inherit' });
    console.log('webm done');
  } catch (e) {
    console.log('webm failed:', String(e).slice(0, 200));
  }
  console.log('ERRORS:', errors.length ? errors.join(' | ') : 'none');
})();
