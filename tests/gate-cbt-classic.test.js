'use strict';
/*
  The exam console's Classic look (docs/redesign/04-practice-gate.md §3.5.3):
  every chip's number reaches 4.5:1 on its fill (WCAG 2.2 contrast), and the
  defaults follow the owner's answer 33 (Classic for full papers, Calm for
  custom tests).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client/src/gate/cbt/classic.ts')).href);
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

test('every Classic chip number reaches 4.5:1 on its fill', async () => {
  const { CLASSIC } = await load();
  for (const [status, c] of Object.entries(CLASSIC)) assert.ok(ratio(c.fill, c.text) >= 4.5, `${status}: ${ratio(c.fill, c.text).toFixed(2)}:1`);
});

test('the default look: Classic for full papers, Calm for custom tests', async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  const { readLook } = await load();
  assert.equal(readLook('paper'), 'classic');
  assert.equal(readLook('test'), 'calm');
  delete globalThis.localStorage;
});

test('the console CSS draws Classic with exactly the colours in classic.ts', async () => {
  const fs = require('node:fs');
  const css = fs.readFileSync(path.join(__dirname, '..', 'client/src/gate/cbt/cbt-ink.css'), 'utf8').toLowerCase();
  const { CLASSIC } = await load();
  for (const [status, c] of Object.entries(CLASSIC)) {
    const rule = css.split('\n').find((l) => l.includes(`[data-look='classic'][data-status='${status}']`));
    assert.ok(rule, `a Classic rule for ${status}`);
    assert.ok(rule.includes(c.fill.toLowerCase()), `${status} fill ${c.fill}`);
    assert.ok(rule.includes(c.text.toLowerCase()) || (c.text === '#FFFFFF' && rule.includes('#fff')), `${status} number ${c.text}`);
  }
});
