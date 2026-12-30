const puppeteer = require('puppeteer');
const PAGES = ['/login','/register','/forgot-password','/reset-password?token=demo','/verify-email','/accept-invite?token=demo','/security'];
(async () => {
  const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  for (const s of [{n:'1440',w:1440,h:900},{n:'390',w:390,h:844}]) {
    for (const p of PAGES) {
      const page = await browser.newPage();
      await page.setViewport({ width: s.w, height: s.h });
      const errors = [];
      page.on('console', m => { if (m.type()==='error') errors.push(m.text().slice(0,120)); });
      page.on('pageerror', e => errors.push(String(e).slice(0,120)));
      await page.goto('http://localhost:3000'+p, { waitUntil: 'networkidle2', timeout: 90000 });
      await new Promise(r=>setTimeout(r,1500));
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      console.log(`[${s.n}] ${p} overflow=${m.sw-m.cw}px errors=${errors.length}`);
      errors.slice(0,3).forEach(e=>console.log('   ERR:',e));
      await page.close();
    }
  }
  await browser.close();
})();
