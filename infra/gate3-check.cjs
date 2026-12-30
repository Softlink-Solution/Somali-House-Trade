const puppeteer = require('puppeteer');
const PAGES = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/courses/zaad-edahab-mobile-money-business', '/admin'];
const SIZES = [{ n: '1440', w: 1440, h: 900 }, { n: '390', w: 390, h: 844 }];
(async () => {
  const exe = `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  for (const s of SIZES) {
    const page = await browser.newPage();
    await page.setViewport({ width: s.w, height: s.h });
    // login for /admin
    await page.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.evaluate(async () => {
      await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ email: 'nazirfxone@gmail.com', password: 'Hacksom-1212' }),
      });
    });
    for (const p of PAGES) {
      const errors = [];
      page.removeAllListeners('console'); page.removeAllListeners('pageerror');
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
      page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
      await page.goto('http://localhost:3000' + p, { waitUntil: 'networkidle2', timeout: 120000 }).catch((e) => errors.push('NAV: ' + e.message));
      await new Promise((r) => setTimeout(r, 2500));
      const m = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        title: document.title.slice(0, 40),
      }));
      console.log(`[${s.n}] ${p} overflow=${m.sw - m.cw}px errors=${errors.length} :: ${m.title}`);
      errors.slice(0, 4).forEach((e) => console.log('   ERR:', e));
    }
    await page.close();
  }
  await browser.close();
})();
