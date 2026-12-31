// Exports the homepage hero visual at 768/1200/1536px wide as AVIF + WebP.
// Source of truth: docs/design/futuristic-trading-market-surge.png
// Output: apps/web/public/img/hero/market-surge-{w}.{avif,webp}
// Run: node infra/export-hero-images.mjs   (from repo root, sharp resolves via apps/web)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const sharp = require('sharp');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'docs/design/futuristic-trading-market-surge.png');
const outDir = join(root, 'apps/web/public/img/hero');
mkdirSync(outDir, { recursive: true });

const WIDTHS = [768, 1200, 1536];

for (const w of WIDTHS) {
  const base = sharp(src).resize({ width: w, withoutEnlargement: true });
  await base.clone().avif({ quality: 55, effort: 6 }).toFile(join(outDir, `market-surge-${w}.avif`));
  await base.clone().webp({ quality: 78, effort: 6 }).toFile(join(outDir, `market-surge-${w}.webp`));
}
console.log('done ->', outDir);
