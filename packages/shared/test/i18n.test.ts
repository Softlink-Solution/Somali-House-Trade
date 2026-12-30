import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DICTS, t, tc } from '../src/i18n.ts';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const WEB_SRC = join(HERE, '..', '..', '..', 'apps', 'web');

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith('.test.ts')) yield p;
  }
}

test('every English key has a non-empty Somali translation', () => {
  const missing = Object.keys(DICTS.en).filter(
    (k) => !DICTS.so[k] || DICTS.so[k].trim() === '',
  );
  assert.deepEqual(missing, [], `Missing Somali keys: ${missing.join(', ')}`);
});

test('every Somali key exists in English', () => {
  const extra = Object.keys(DICTS.so).filter((k) => !(k in DICTS.en));
  assert.deepEqual(extra, [], `Somali-only keys: ${extra.join(', ')}`);
});

test('payments title is translated in both languages', () => {
  assert.equal(t('en', 'pub.payments_title'), 'Trusted payment methods');
  assert.notEqual(t('so', 'pub.payments_title'), 'Trusted payment methods');
  assert.notEqual(t('so', 'pub.payments_title'), 'pub.payments_title');
});

test('plural counts use singular form for n=1', () => {
  assert.equal(tc('en', 'pub.courses_count', 1), '1 course');
  assert.equal(tc('en', 'pub.courses_count', 6), '6 courses');
  assert.equal(tc('en', 'pub.lessons', 1), '1 lesson');
  assert.equal(tc('so', 'pub.courses_count', 1), 'kooxo 1');
});

test('no key used in apps/web is missing from the dictionaries', () => {
  const used = new Set<string>();
  // tr('key'), t(locale, 'key'), ti(locale, 'key'), tc(locale, 'key'
  const re = /\b(?:tr|t|ti|tc)\(\s*(?:locale\s*,\s*)?'([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)'/g;
  for (const file of walk(WEB_SRC)) {
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(re)) used.add(m[1]);
  }
  const missing = [...used].filter((k) => !(k in DICTS.en));
  assert.ok(used.size > 50, `expected many keys, found ${used.size}`);
  assert.deepEqual(missing, [], `Keys used but missing from en dict: ${missing.join(', ')}`);
});
