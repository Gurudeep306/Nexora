// The mark (docs/redesign/06 A1; 00-decisions D3, D4): one line of ink and a vermilion full stop,
// no gradients, no clay, and the exported brand files are in step with the geometry.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
let B;
test.before(async () => {
  B = await import(pathToFileURL(path.join(ROOT, 'client', 'src', 'components', 'brand', 'traversal.ts')).href);
});

test('the stop is vermilion, one value per ground', () => {
  assert.deepEqual({ ...B.MARK_STOP }, { onLight: '#CE2C1D', onDark: '#F75F4C' });
  assert.equal(B.MARK_CLAY, undefined, 'clay has left the mark');
});

test('markSvg draws one stop, no gradient and no clay', () => {
  for (const o of [{ id: 'a' }, { id: 'b', ink: '#151922' }, { id: 'c', ink: '#0D0E12', glyph: '#E8E9EC' }, { id: 'd', tiny: true, shape: 'bleed', ink: '#0D0E12', glyph: '#E8E9EC' }]) {
    const svg = B.markSvg(o);
    assert.equal((svg.match(/<circle/g) || []).length, 1, svg);
    assert.ok(!/gradient/i.test(svg), svg);
    assert.ok(!/d97757/i.test(svg), svg);
  }
});

test('the stop follows the ground under the strokes', () => {
  assert.match(B.markSvg({ id: 'l', ink: '#151922' }), /fill="#CE2C1D"/); // dark ink on a light page
  assert.match(B.markSvg({ id: 'd', ink: '#E8E9EC' }), /fill="#F75F4C"/); // light ink on a dark page
  assert.match(B.markSvg({ id: 't', ink: '#0D0E12', glyph: '#E8E9EC' }), /fill="#F75F4C"/); // on the dark tile
  assert.match(B.markSvg({ id: 'x', stop: '#123456' }), /fill="#123456"/);
});

test('the old graph mark is gone', () => {
  for (const name of ['RAMP', 'traversalSvg', 'NODES', 'EDGES', 'ROUTES', 'BEADS', 'GLYPH_D', 'DIST', 'weights']) assert.equal(B[name], undefined, name);
});

test('the exported brand files are up to date with the geometry', async () => {
  const { build } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'brand', 'build-brand.mjs')).href).catch(() => ({}));
  // build-brand writes files when run; here we only compare what it would write for the SVGs.
  const tile = B.markSvg({ id: 't', ink: B.MARK_TILE.dark.tile, glyph: B.MARK_TILE.dark.ink, title: 'NexoraGuru' }) + '\n';
  assert.equal(fs.readFileSync(path.join(ROOT, 'client', 'public', 'brand', 'ngmark-tile.svg'), 'utf8'), tile);
  assert.equal(typeof build, 'function');
});

test('no clay in the mark, the boot screen or the desktop pages', () => {
  const files = [
    'client/src/components/brand/traversal.ts',
    'client/src/components/brand/Logo.tsx',
    'client/src/components/brand/mark.css',
    'scripts/brand/build-brand.mjs',
    'client/index.html',
    'desktop/src-tauri/src/handoff.html',
    'desktop/src-tauri/src/offline.html',
  ];
  for (const f of files) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.ok(!/d97757|clay/i.test(text), `${f} still mentions clay`);
  }
});
