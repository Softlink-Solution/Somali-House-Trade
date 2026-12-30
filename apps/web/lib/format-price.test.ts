import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatPrice } from './format-price.ts';

test('free course shows translated "Free", not the locale code', () => {
  assert.equal(formatPrice(0, 'en'), 'Free');
  assert.equal(formatPrice(0, 'so'), 'Bilaash');
});

test('paid prices format as dollars', () => {
  assert.equal(formatPrice(1500, 'en'), '$15');
  assert.equal(formatPrice(4900, 'en'), '$49');
  assert.equal(formatPrice(1999, 'en'), '$19.99');
});
