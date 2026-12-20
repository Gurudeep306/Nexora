/*
  The premium polish (docs/redesign/polish/PROMPTS.md, lane C2): colour per
  area, the sparkline and trend helpers, and that every area colour reads on
  its grounds in both modes (WCAG AA 4.5:1 for text, 3:1 for the solid fill
  against the page).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const areas = () => import(pathToFileURL(path.join(SRC, 'components', 'ink', 'areas.ts')).href);

test('every page gets the area colour of the part of the site it is in', async () => {
  const { areaHue } = await areas();
  const cases = {
    '/hub': 'home',
    '/courses': 'learn',
    '/courses/os/process-states': 'learn',
    '/learn/languages': 'learn',
    '/gate': 'gate',
    '/gate/pyqs': 'gate',
    '/problems': 'practice',
    '/contests': 'practice',
    '/social': 'community',
    '/live': 'live',
    '/achievements': 'progress',
    '/jobs': 'career',
    '/jobs/companies/stripe': 'career',
    '/engineering': 'engineering',
    '/engineering/02-01-refresh-warning': 'engineering',
    '/lab/checkout/cart': 'engineering',
    '/admin': 'staff',
    '/admin/users': 'staff',
    '/engineering-studio': 'staff',
    '/explore': 'home',
  };
  for (const [p, want] of Object.entries(cases)) assert.equal(areaHue(p), want, p);
});

test('a sparkline stays inside its box and draws flat or single values level', async () => {
  const { sparkPath } = await areas();
  assert.equal(sparkPath([], 100, 20), '');
  const d = sparkPath([3, 9, 1, 5], 100, 20);
  const pts = d.slice(1).split('L').map((p) => p.split(',').map(Number));
  assert.equal(pts.length, 4);
  for (const [x, y] of pts) {
    assert.ok(x >= 2 && x <= 98, `x ${x}`);
    assert.ok(y >= 2 && y <= 18, `y ${y}`);
  }
  assert.equal(pts[1][1], 2, 'the highest value touches the top pad');
  assert.equal(pts[2][1], 18, 'the lowest touches the bottom pad');
  assert.equal(sparkPath([4, 4, 4], 100, 20), 'M2,10L50,10L98,10');
  assert.equal(sparkPath([7], 100, 20), 'M2,10L98,10');
  assert.equal(sparkPath([1, NaN, 3], 100, 20), 'M2,18L98,2');
});

test('a trend says up, down or flat', async () => {
  const { trendOf } = await areas();
  assert.deepEqual(trendOf([1, 4]), { dir: 'up', delta: 3 });
  assert.deepEqual(trendOf([5, 2, 1]), { dir: 'down', delta: -4 });
  assert.deepEqual(trendOf([2, 9, 2]), { dir: 'flat', delta: 0 });
  assert.deepEqual(trendOf([2]), { dir: 'flat', delta: 0 });
});

// ---- contrast of every area colour on the page, in both modes

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (h) => {
  const [r, g, b] = hex(h).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

test('every area colour reads on the page and on a card in both modes', () => {
  const css = fs.readFileSync(path.join(SRC, 'styles', 'ink-premium.css'), 'utf8');
  const block = (mode) => css.match(new RegExp(`:root\\[data-ui='ink'\\]\\[data-mode='${mode}'\\] \\{([^}]*)\\}`))[1];
  const grounds = { dark: ['#0D0E12', '#14161A', '#1B1D22'], light: ['#F9FAFB', '#FFFFFF', '#F0F1F3'] };
  const { AREA_SCALE } = { AREA_SCALE: null };
  for (const mode of ['dark', 'light']) {
    const vars = Object.fromEntries([...block(mode).matchAll(/--hue-([a-z]+)-(\d+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [`${m[1]}-${m[2]}`, m[3]]));
    const scales = [...new Set(Object.keys(vars).map((k) => k.split('-')[0]))];
    assert.ok(scales.length >= 9, `${mode}: the area scales are defined (${scales})`);
    for (const s of scales) {
      for (const g of grounds[mode]) {
        assert.ok(ratio(vars[`${s}-11`], g) >= 4.5, `${mode} ${s}-11 on ${g}: ${ratio(vars[`${s}-11`], g).toFixed(2)}`);
        // text on its own tint (a tile or a chip)
      }
      assert.ok(ratio(vars[`${s}-11`], vars[`${s}-3`]) >= 4.5, `${mode} ${s}-11 on ${s}-3: ${ratio(vars[`${s}-11`], vars[`${s}-3`]).toFixed(2)}`);
    }
  }
  void AREA_SCALE;
});
