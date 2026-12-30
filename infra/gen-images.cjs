/**
 * Generates original Somali Trade House illustrations (SVG -> WebP via sharp).
 * Brand tokens: navy #001C53, blue #0178D7, gold #DC8E06, surface #F6F8FC.
 * Output: apps/web/public/img/{cat,course,banner}/<key>.webp
 * Credits: docs/content/image-credits.md (all entries = original artwork).
 */
const { mkdirSync, writeFileSync } = require('node:fs');
const { join, dirname } = require('node:path');

const sharp = require('../node_modules/.pnpm/sharp@0.35.6_@types+node@24.19.5/node_modules/sharp');

const ROOT = join(__dirname, '..');
const OUT = join(ROOT, 'apps/web/public/img');

const NAVY = '#001C53';
const BLUE = '#0178D7';
const GOLD = '#DC8E06';
const WHITE = '#FFFFFF';

const W = 1200, H = 675;

/* ---------- shared frame ---------- */
function frame({ from = NAVY, to = '#013a8f', accent = GOLD } = {}) {
  return `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.14"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H/2}" fill="url(#sheen)"/>
  <g stroke="#ffffff" stroke-opacity="0.05" stroke-width="1">
    ${Array.from({length:15},(_,i)=>`<line x1="${i*80}" y1="0" x2="${i*80}" y2="${H}"/>`).join('')}
    ${Array.from({length:9},(_,i)=>`<line x1="0" y1="${i*80}" x2="${W}" y2="${i*80}"/>`).join('')}
  </g>
  <circle cx="${W-140}" cy="120" r="260" fill="${accent}" opacity="0.10"/>
  <circle cx="140" cy="${H-80}" r="200" fill="${BLUE}" opacity="0.16"/>`;
}

const svg = (inner, opts) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${frame(opts)}${inner}</svg>`;

/* ---------- motifs ---------- */
// candlestick cluster, baseline y=470
function candles(x = 0, y = 470, up = WHITE, down = GOLD, scale = 1) {
  const c = [
    [0, 60, 26, 90], [70, 40, 30, 70], [140, 80, 26, 60],
    [210, 30, 30, 110], [280, 55, 26, 80], [350, 20, 30, 130],
  ];
  return `<g transform="translate(${x},${y}) scale(${scale})">` + c.map(([dx, h, w, wick], i) => {
    const upC = i % 3 !== 1;
    const col = upC ? up : down;
    const top = 200 - h;
    return `<line x1="${dx + w/2}" y1="${top - wick}" x2="${dx + w/2}" y2="${top + h + wick}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>
    <rect x="${dx}" y="${top}" width="${w}" height="${h}" rx="4" fill="${col}"/>`;
  }).join('') + `<line x1="0" y1="200" x2="430" y2="200" stroke="${WHITE}" stroke-opacity="0.35" stroke-width="3"/></g>`;
}

// upward trend polyline with arrow
function trend(x = 0, y = 0, color = GOLD, scale = 1) {
  return `<g transform="translate(${x},${y}) scale(${scale})">
    <polyline points="0,180 160,140 300,110 460,60 620,20" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon points="620,20 560,8 566,72" fill="${color}"/>
    <circle cx="0" cy="180" r="12" fill="${WHITE}"/><circle cx="300" cy="110" r="12" fill="${WHITE}"/><circle cx="620" cy="20" r="14" fill="${color}" stroke="${WHITE}" stroke-width="4"/>
  </g>`;
}

// supply/demand zones: two bands + bouncing path
function zones(cx = 600, cy = 340) {
  return `<g transform="translate(${cx},${cy})">
    <rect x="-420" y="-190" width="840" height="86" rx="14" fill="${GOLD}" opacity="0.9"/>
    <rect x="-420" y="104" width="840" height="86" rx="14" fill="${BLUE}" opacity="0.95"/>
    <text x="-396" y="-138" fill="${NAVY}" font-family="Arial" font-size="26" font-weight="bold">SUPPLY</text>
    <text x="-396" y="168" fill="${WHITE}" font-family="Arial" font-size="26" font-weight="bold">DEMAND</text>
    <path d="M -260,20 C -120,-30 120,-10 260,20" fill="none" stroke="${WHITE}" stroke-width="6" stroke-dasharray="14 12" opacity="0.8"/>
    <polygon points="260,20 226,8 230,34" fill="${WHITE}"/>
  </g>`;
}

// newspaper/document + bars
function news(cx = 600, cy = 350) {
  return `<g transform="translate(${cx},${cy})">
    <rect x="-300" y="-210" width="380" height="470" rx="18" fill="${WHITE}"/>
    <rect x="-270" y="-180" width="200" height="34" rx="6" fill="${NAVY}"/>
    ${[-130,-96,-62,-28,6].map(y=>`<rect x="-270" y="${y}" width="${[300,260,300,220,300][[-130,-96,-62,-28,6].indexOf(y)]}" height="16" rx="8" fill="${NAVY}" opacity="0.18"/>`).join('')}
    <g transform="translate(120,-160)">
      ${[-60,-20,20,60].map((x,i)=>`<rect x="${x}" y="${120 - [40,80,60,110][i]}" width="34" height="${[40,80,60,110][i]}" rx="6" fill="${i%2? GOLD : BLUE}"/>`).join('')}
      <polyline points="-77,60 -43,10 -9,40 25,30 59,10 93,-30" fill="none" stroke="${NAVY}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <circle cx="180" cy="160" r="86" fill="none" stroke="${GOLD}" stroke-width="14"/>
    <line x1="238" y1="218" x2="290" y2="270" stroke="${GOLD}" stroke-width="20" stroke-linecap="round"/>
  </g>`;
}

// shield + check
function shield(cx = 600, cy = 330) {
  return `<g transform="translate(${cx},${cy})">
    <path d="M0,-210 C120,-170 190,-160 190,-160 L190,40 C190,150 100,205 0,235 C-100,205 -190,150 -190,40 L-190,-160 C-190,-160 -120,-170 0,-210 Z" fill="${WHITE}"/>
    <path d="M0,-170 C95,-135 150,-127 150,-127 L150,38 C150,128 75,172 0,197 C-75,172 -150,128 -150,38 L-150,-127 C-150,-127 -95,-135 0,-170 Z" fill="${BLUE}"/>
    <polyline points="-80,10 -20,75 90,-70" fill="none" stroke="${GOLD}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

// clipboard + checklist
function plan(cx = 600, cy = 340) {
  return `<g transform="translate(${cx},${cy})">
    <rect x="-260" y="-230" width="520" height="600" rx="24" fill="${WHITE}"/>
    <rect x="-120" y="-290" width="240" height="80" rx="16" fill="${GOLD}"/>
    ${[-160,-80,0,80,160].map((y,i)=>`
      <circle cx="-180" cy="${y-20}" r="20" fill="${i<3? NAVY : 'none'}" stroke="${WHITE}" stroke-width="6"/>
      ${i<3? `<polyline points="${-188},${y-20} ${-184},${y-15} ${-172},${y-28}" fill="none" stroke="${GOLD}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`:''}
      <rect x="-140" y="${y-32}" width="${[300,260,320,240,280][i]}" height="24" rx="12" fill="${i<3? GOLD : WHITE}" opacity="${i<3?0.95:0.4}"/>
    `).join('')}
  </g>`;
}

// podium / institution columns
function podium(cx = 600, cy = 380) {
  return `<g transform="translate(${cx},${cy})">
    <rect x="-330" y="60" width="220" height="160" rx="10" fill="${WHITE}" opacity="0.95"/>
    <rect x="-70" y="-20" width="220" height="280" rx="10" fill="${GOLD}"/>
    <rect x="190" y="60" width="220" height="160" rx="10" fill="${WHITE}" opacity="0.7"/>
    <rect x="-290" y="-40" width="140" height="120" rx="8" fill="${NAVY}"/>
    <rect x="-30" y="0" width="140" height="120" rx="8" fill="${NAVY}"/>
    <rect x="230" y="20" width="140" height="100" rx="8" fill="${NAVY}"/>
    <polygon points="-70,-150 70,-150 40,-60 -40,-60" fill="${WHITE}"/>
    <rect x="-16" y="-240" width="32" height="100" rx="8" fill="${GOLD}"/>
    <circle cx="0" cy="-270" r="26" fill="${GOLD}"/>
  </g>`;
}

// monitor / platform
function monitor(cx = 600, cy = 340) {
  return `<g transform="translate(${cx},${cy})">
    <rect x="-320" y="-210" width="640" height="400" rx="24" fill="${WHITE}"/>
    <rect x="-280" y="-170" width="560" height="240" rx="12" fill="${NAVY}"/>
    ${trend(-250, -150, GOLD, 0.55)}
    <rect x="-140" y="80" width="280" height="20" rx="10" fill="${BLUE}"/>
    <rect x="-80" y="120" width="160" height="20" rx="10" fill="${GOLD}"/>
    <rect x="-200" y="230" width="400" height="26" rx="13" fill="${BLUE}" opacity="0.85"/>
  </g>`;
}

// webinar: play button + broadcast arcs
function webinar(cx = 600, cy = 340) {
  return `<g transform="translate(${cx},${cy})">
    <circle cx="0" cy="0" r="190" fill="${WHITE}"/>
    <circle cx="0" cy="0" r="150" fill="${BLUE}"/>
    <polygon points="-40,-70 90,0 -40,70" fill="${WHITE}"/>
    ${[230,280,330].map(r=>`<circle cx="0" cy="0" r="${r}" fill="none" stroke="${GOLD}" stroke-width="10" opacity="${0.9 - (r-230)/200}"/>`).join('')}
    <circle cx="330" cy="-230" r="16" fill="${GOLD}"/><circle cx="390" cy="-160" r="10" fill="${WHITE}" opacity="0.8"/>
    <circle cx="-330" cy="-200" r="12" fill="${WHITE}" opacity="0.7"/><circle cx="-390" cy="-120" r="8" fill="${GOLD}"/>
  </g>`;
}

// mentorship: two chat bubbles + spark
function mentor(cx = 600, cy = 340) {
  return `<g transform="translate(${cx},${cy})">
    <rect x="-330" y="-190" width="430" height="220" rx="30" fill="${WHITE}"/>
    <polygon points="-60,-20 -110,60 -20,10" fill="${WHITE}"/>
    ${[-260,-180,-100].map(x=>`<rect x="${x}" y="-140" width="90" height="18" rx="9" fill="${NAVY}" opacity="0.4"/>`).join('')}
    <rect x="-90" y="90" width="420" height="200" rx="30" fill="${GOLD}"/>
    <polygon points="80,290 40,230 120,240" fill="${GOLD}"/>
    ${[-20,60,140].map(x=>`<rect x="${x}" y="140" width="80" height="16" rx="8" fill="${NAVY}" opacity="0.55"/>`).join('')}
    <path d="M250,-190 l14,36 36,14 -36,14 -14,36 -14,-36 -36,-14 36,-14 z" fill="${WHITE}"/>
  </g>`;
}

// hero: candlestick skyline + big trend arrow
function heroArt() {
  return `<g>
    ${candles(180, 560, WHITE, GOLD, 1.15)}
    ${trend(120, 300, GOLD, 0.9)}
    <circle cx="1080" cy="140" r="60" fill="${GOLD}" opacity="0.9"/>
    <circle cx="1080" cy="140" r="90" fill="none" stroke="${GOLD}" stroke-width="4" opacity="0.4"/>
  </g>`;
}

// about: network of nodes (community)
function aboutArt() {
  const pts = [[300,300],[520,220],[760,260],[980,180],[420,460],[640,430],[880,470],[1080,380],[180,460],[700,120],[1120,540]];
  const lines = [[0,1],[1,2],[2,3],[0,4],[1,5],[2,6],[3,7],[4,5],[5,6],[6,7],[5,8],[2,9],[6,10],[9,4],[10,7]];
  return `<g stroke="${WHITE}" stroke-opacity="0.35" stroke-width="4">${lines.map(([a,b])=>`<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}"/>`).join('')}</g>
  ${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===5?26:18}" fill="${i===5?GOLD:WHITE}"/>`).join('')}
  ${trend(120, 120, GOLD, 0.6)}`;
}

// teachers: grad cap + star
function teachersArt() {
  return `<g transform="translate(600,360)">
    <polygon points="-260,-40 0,-150 260,-40 0,70" fill="${WHITE}"/>
    <polygon points="-160,30 0,110 160,30 160,110 0,190 -160,110" fill="${GOLD}"/>
    <rect x="-24" y="190" width="48" height="90" rx="10" fill="${WHITE}"/>
    <rect x="-110" y="-30" width="220" height="26" rx="13" fill="${GOLD}"/>
    <path d="M300,-160 l16,40 40,16 -40,16 -16,40 -16,-40 -40,-16 40,-16 z" fill="${GOLD}"/>
    <circle cx="-300" cy="-140" r="14" fill="${WHITE}" opacity="0.8"/>
    <circle cx="330" cy="120" r="10" fill="${WHITE}" opacity="0.6"/>
  </g>`;
}

// cta: rocket
function ctaArt() {
  return `<g transform="translate(600,350)">
    <path d="M0,-260 C110,-220 160,-120 150,-10 C140,90 90,180 0,210 C-90,180 -140,90 -150,-10 C-160,-120 -110,-220 0,-260 Z" fill="${WHITE}"/>
    <circle cx="0" cy="-40" r="62" fill="${BLUE}"/>
    <circle cx="0" cy="-40" r="42" fill="${NAVY}"/>
    <polygon points="-60,140 -110,240 -50,200" fill="${GOLD}"/>
    <polygon points="60,140 110,240 50,200" fill="${GOLD}"/>
    <polygon points="-30,210 -50,300 0,260 50,300 30,210" fill="${GOLD}"/>
    <path d="M-90,-160 C-160,-80 -180,20 -160,120" fill="none" stroke="${GOLD}" stroke-width="12" stroke-linecap="round"/>
    <path d="M90,-160 C160,-80 180,20 160,120" fill="none" stroke="${GOLD}" stroke-width="12" stroke-linecap="round"/>
    <path d="M0,-320 l18,44 44,18 -44,18 -18,44 -18,-44 -44,-18 44,-18 z" fill="${GOLD}"/>
  </g>`;
}

/* ---------- image table ---------- */
const IMAGES = [
  // categories
  ['cat/forex-basics', 'Forex Basics', candles(360, 540, WHITE, GOLD, 1.0)],
  ['cat/smart-money-ict', 'Smart Money and ICT', `<g transform="translate(600,360)"><circle cx="0" cy="0" r="200" fill="none" stroke="${WHITE}" stroke-width="8" opacity="0.5"/><circle cx="0" cy="0" r="120" fill="none" stroke="${GOLD}" stroke-width="10"/><circle cx="0" cy="0" r="48" fill="${GOLD}"/>${[[0,-200],[200,0],[0,200],[-200,0],[140,-140],[-140,140],[140,140],[-140,-140]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="14" fill="${WHITE}"/>`).join('')}</g>`],
  ['cat/supply-demand', 'Supply and Demand', zones(600, 360)],
  ['cat/fundamental-analysis', 'Fundamental Analysis', news(600, 360)],
  ['cat/risk-management-psychology', 'Risk Management and Psychology', shield(600, 350)],
  ['cat/trading-plans-systems', 'Trading Plans and Systems', plan(600, 360)],
  ['cat/prop-firms', 'Prop Firms', podium(600, 400)],
  ['cat/brokers-platforms', 'Brokers and Platforms', monitor(600, 360)],
  // courses
  ['course/forex-beginner-course', 'Forex Beginner Course', candles(380, 560, WHITE, GOLD, 1.1)],
  ['course/advanced-forex-course', 'Advanced Forex Course', `<g>${trend(140, 260, GOLD, 0.85)}${candles(360, 560, WHITE, GOLD, 0.9)}</g>`],
  ['course/fundamental-analysis', 'Fundamental Analysis', news(640, 360)],
  ['course/the-trading-system', 'The Trading System', `<g transform="translate(600,360)">${[[0,-160],[140,-60],[280,20],[-140,40],[-280,-60],[0,160],[-280,160],[280,-140]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="26" fill="${i%3===0?GOLD:WHITE}"/>`).join('')}${[[0,-160],[140,-60],[280,20],[0,160],[-280,160],[-140,40],[-280,-60],[280,-140],[0,-160],[140,-60],[280,20],[0,160],[-280,160],[-140,40],[-280,-60],[280,-140]].map((p,i,a)=>{const q=a[(i+1)%a.length];return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${BLUE}" stroke-width="10" opacity="0.9"/>`}).join('')}</g>`],
  ['course/risk-management-and-trading-plan', 'Risk Management and Trading Plan', `<g>${shield(430, 350)}${plan(830, 360).replace('translate(600,360)','translate(0,0)')}</g>`],
  ['course/live-webinars', 'Live Webinars', webinar(600, 350)],
  ['course/live-mentorship-webinars', 'Live Mentorship Webinars', mentor(600, 360)],
  // banners
  ['banner/hero', 'Hero banner', heroArt()],
  ['banner/about', 'About banner', aboutArt()],
  ['banner/teachers', 'Teachers banner', teachersArt()],
  ['banner/cta', 'Call to action banner', ctaArt()],
];

(async () => {
for (const [key, label, motif] of IMAGES) {
  const [dir, name] = key.split('/');
  const file = join(OUT, dir, `${name}.webp`);
  mkdirSync(dirname(file), { recursive: true });
  const markup = svg(motif, {});
  writeFileSync(join(dirname(file), `${name}.svg`), markup);
  await sharp(Buffer.from(markup), { density: 96 })
    .resize(1280, 720, { fit: 'cover' })
    .webp({ quality: 82 })
    .toFile(file);
  console.log('✓', key);
}
console.log('done');
})();
