// Records a scroll-through of the homepage as JPEG frames -> mp4 via ffmpeg.
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const FFMPEG = process.env.USERPROFILE + '/AppData/Local/ms-playwright/ffmpeg-1013/ffmpeg-win64.exe';
const DIR = path.join(__dirname, '..', 'ui-shots', 'home-v2', 'frames');
(async () => {
  fs.rmSync(DIR, { recursive: true, force: true });
  fs.mkdirSync(DIR, { recursive: true });
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 120000 });
  await new Promise(r => setTimeout(r, 2000));
  const client = await page.createCDPSession();
  let i = 0;
  client.on('Page.screencastFrame', async (ev) => {
    fs.writeFileSync(path.join(DIR, `f${String(i++).padStart(4, '0')}.jpg`), Buffer.from(ev.data, 'base64'));
    client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {});
  });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 2 });
  // scripted scroll: hero hold, then smooth scroll to bottom and back
  const steps = [0, 0.12, 0.25, 0.38, 0.52, 0.66, 0.8, 0.92, 1];
  for (const p of steps) {
    await page.evaluate((p) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      window.scrollTo({ top: max * p, behavior: 'smooth' });
    }, p);
    await new Promise(r => setTimeout(r, 1400));
  }
  await new Promise(r => setTimeout(r, 1200));
  await client.send('Page.stopScreencast');
  await browser.close();
  console.log('frames:', i);
  execSync(`"${FFMPEG}" -y -framerate 30 -i "${DIR}/f%04d.jpg" -c:v libx264 -pix_fmt yuv420p -movflags +faststart "${path.join(__dirname, '..', 'ui-shots', 'home-v2', 'homepage-scroll.mp4')}"`, { stdio: 'inherit' });
  console.log('mp4 done');
})();
