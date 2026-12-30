const puppeteer = require('puppeteer');
(async () => {
  const exe = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  for (const s of [{n:'1440',w:1440,h:900},{n:'390',w:390,h:844}]) {
    const page = await browser.newPage();
    await page.setViewport({ width: s.w, height: s.h });
    const errors = [];
    page.on('console', m => { if (m.type()==='error') errors.push(m.text().slice(0,140)); });
    page.on('pageerror', e => errors.push(String(e).slice(0,140)));
    await page.goto('http://localhost:3000/courses/the-trading-system', { waitUntil: 'networkidle2', timeout: 90000 });
    await new Promise(r=>setTimeout(r,2000));
    const m = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      h1: document.querySelector('h1')?.textContent?.slice(0,50),
      sections: [...document.querySelectorAll('h2')].map(h=>h.textContent).slice(0,12),
      iframes: document.querySelectorAll('iframe').length,
    }));
    console.log(`[${s.n}] overflow=${m.sw-m.cw}px errors=${errors.length} h1="${m.h1}"`);
    console.log('  sections:', JSON.stringify(m.sections));
    console.log('  youtube iframes before click:', m.iframes);
    errors.slice(0,5).forEach(e=>console.log('  ERR:',e));
    await page.close();
  }
  await browser.close();
})();
