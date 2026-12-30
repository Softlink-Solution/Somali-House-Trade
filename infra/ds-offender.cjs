const puppeteer = require('puppeteer');
(async () => {
  const exe = `${process.env.USERPROFILE}\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`;
  const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3100/design-system', { waitUntil: 'networkidle2', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 1500));
  const bad = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = [];
    document.querySelectorAll('*').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > vw + 1 || r.right > vw + 1) {
        const cls = (el.className?.baseVal ?? el.className ?? '').toString().slice(0, 80);
        out.push(`${el.tagName.toLowerCase()} w=${Math.round(r.width)} right=${Math.round(r.right)} .${cls}`);
      }
    });
    return { vw, scrollW: document.documentElement.scrollWidth, out: out.slice(0, 25) };
  });
  console.log('vw', bad.vw, 'scrollW', bad.scrollW);
  bad.out.forEach((l) => console.log(l));
  await browser.close();
})();
