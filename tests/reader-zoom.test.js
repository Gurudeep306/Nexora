/*
  Reader zoom (lane P-A, docs/redesign/polish/research/reader-zoom.md): every
  table, code block, display equation, picture and still diagram of a lesson
  opens large; animations keep their own full screen; text never opens too
  small to read; photos are never blown up past their pixels; the browser's
  own zoom is never blocked; and the viewer's code loads only when opened.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');
const targets = () => import(pathToFileURL(path.join(SRC, 'components', 'zoom', 'targets.ts')).href);

/**
 * A stand-in element: `classes` of itself, a parent chain, matched against
 * simple selectors (".a", "tag", ".a > .b" is not needed by the rules).
 */
function el(tag, classes = [], parent = null, attrs = {}) {
  const node = { tag, classes, parentElement: parent, attrs };
  const one = (n, sel) => {
    sel = sel.trim();
    if (sel.startsWith('.')) {
      const [cls, ...rest] = sel.slice(1).split(':not(');
      const okCls = cls.split('.').every((c) => n.classes.includes(c));
      return okCls && rest.every((r) => !one(n, r.replace(/\)$/, '')));
    }
    if (sel.startsWith('[')) return Object.keys(n.attrs).some((a) => sel.startsWith(`[${a}`));
    const m = /^(\w+)(.*)$/.exec(sel);
    if (!m) return false;
    return n.tag === m[1] && (!m[2] || one(n, m[2]));
  };
  // ".nr-table > .overflow-x-auto": a child combinator, checked against the parent.
  const sel1 = (n, s) => {
    const parts = s.split('>').map((x) => x.trim());
    if (parts.length === 2) return one(n, parts[1]) && !!n.parentElement && one(n.parentElement, parts[0]);
    return one(n, s);
  };
  node.matches = (s) => s.split(',').some((x) => sel1(node, x));
  node.closest = (s) => {
    for (let n = node; n; n = n.parentElement) if (n.matches(s)) return n;
    return null;
  };
  return node;
}

test('every kind of block opens large, by its own class', async () => {
  const { zoomKind } = await targets();
  const prose = el('div', ['rf-prose', 'notes-prose']);
  assert.equal(zoomKind(el('div', ['notes-table'], prose)), 'table');
  assert.equal(zoomKind(el('div', ['md-table-wrap'], prose)), 'table');
  const section = el('section', ['nr-table'], prose);
  assert.equal(zoomKind(el('div', ['overflow-x-auto'], section)), 'table');
  assert.equal(zoomKind(el('pre', ['notes-pre'], prose)), 'code');
  assert.equal(zoomKind(el('pre', ['md-pre'], prose)), 'code');
  assert.equal(zoomKind(el('div', ['nm-display'], prose)), 'equation');
  assert.equal(zoomKind(el('div', ['md-display'], prose)), 'equation');
  assert.equal(zoomKind(el('img', [], prose)), 'picture');
  assert.equal(zoomKind(el('div', ['nm', 'nm-embed'], prose)), 'diagram');
  assert.equal(zoomKind(el('p', [], prose)), null);
});

test('animations, links and nested blocks are left alone', async () => {
  const { zoomKind } = await targets();
  const prose = el('div', ['rf-prose']);
  // An animation's stage is a Motion embed too: it keeps its own full-screen control and stays live.
  const fig = el('figure', ['nr-figure'], prose);
  assert.equal(zoomKind(el('div', ['nm', 'nm-embed'], fig)), null);
  assert.equal(zoomKind(el('div', ['nm', 'nm-embed'], el('div', ['nb-viz'], prose))), null);
  // A picture that is a link goes where the link goes.
  assert.equal(zoomKind(el('img', [], el('a', [], prose))), null);
  // A picture inside a table opens with its table.
  assert.equal(zoomKind(el('img', [], el('td', [], el('div', ['notes-table'], prose)))), null);
  // Opted out, and inside the viewer itself.
  assert.equal(zoomKind(el('pre', ['md-pre'], el('div', [], prose, { 'data-zoom-skip': '' }))), null);
  assert.equal(zoomKind(el('pre', ['md-pre'], el('div', ['zm-stage'], null))), null);
});

test('a block is announced by its own name, a picture by its alt text', async () => {
  const { zoomLabel } = await targets();
  assert.equal(zoomLabel('table', 'Table, scrolls sideways'), 'Table');
  assert.equal(zoomLabel('table', 'Complexity'), 'Complexity');
  assert.equal(zoomLabel('picture', null, 'Truth table of a full adder'), 'Truth table of a full adder');
  assert.equal(zoomLabel('picture', null, ''), 'Picture');
  assert.equal(zoomLabel('equation', ''), 'Equation');
  assert.equal(zoomLabel('code', undefined), 'Code');
});

test('it opens big enough to read, and a photo never past its own pixels', async () => {
  const { fitScale, fitView, READABLE, FIT_PAD, MAX_SCALE, minScale } = await targets();
  const desk = { w: 1440, h: 800 };
  const phone = { w: 360, h: 700 };
  // A small equation grows to fill a large screen, up to 2.5×.
  assert.equal(fitScale({ w: 200, h: 40 }, desk, 'equation'), 2.5);
  // A photo shown at 300 px whose own width is 450 px opens at most at 1.5×.
  assert.equal(fitScale({ w: 300, h: 200 }, desk, 'picture', { w: 450, h: 300 }), 1.5);
  // A small photo is never blown up.
  assert.equal(fitScale({ w: 300, h: 200 }, desk, 'picture', { w: 300, h: 200 }), 1);
  // A wide diagram is seen whole.
  const big = fitScale({ w: 3000, h: 600 }, desk, 'diagram');
  assert.ok(Math.abs(big - (desk.w - 2 * FIT_PAD) / 3000) < 1e-9);
  // A table wider than a phone opens readable and starts at its top-left corner.
  const v = fitView({ w: 900, h: 1400 }, phone, 'table');
  assert.ok(v.k >= READABLE, `scale ${v.k}`);
  assert.equal(v.x, FIT_PAD);
  assert.equal(v.y, FIT_PAD);
  // Text that fits whole is centred.
  const c = fitView({ w: 400, h: 100 }, desk, 'code');
  assert.ok(Math.abs(c.x - (desk.w - 400 * c.k) / 2) < 1e-9 && Math.abs(c.y - (desk.h - 100 * c.k) / 2) < 1e-9);
  // Zoom out goes well below the opening view; zoom in stops at MAX_SCALE.
  assert.ok(minScale(1) <= 0.25 && minScale(0.75) < 0.75);
  assert.ok(MAX_SCALE >= 8);
});

test('a table is laid out as wide as the screen allows, never narrower than on the page', async () => {
  const { tableWidth, FIT_PAD } = await targets();
  assert.equal(tableWidth(632, 1400, 1440), 1440 - 2 * FIT_PAD);
  assert.equal(tableWidth(632, 900, 1440), 900);
  assert.equal(tableWidth(312, 1400, 360), 360 - 2 * FIT_PAD);
  assert.equal(tableWidth(330, 1400, 360), 330);
});

test('every gesture has a key, and the toolbar repeats them for one pointer', async () => {
  const { zoomKey, STEP } = await targets();
  assert.deepEqual(zoomKey('+'), { zoom: STEP });
  assert.deepEqual(zoomKey('='), { zoom: STEP });
  assert.deepEqual(zoomKey('-'), { zoom: 1 / STEP });
  assert.equal(zoomKey('0'), 'fit');
  assert.deepEqual(zoomKey('ArrowLeft'), { pan: [80, 0] });
  assert.deepEqual(zoomKey('ArrowDown', true), { pan: [0, -240] });
  assert.equal(zoomKey('a'), null);
  const viewer = read('components/zoom/ZoomViewer.tsx');
  for (const name of ['Zoom out (−)', 'Zoom in (+)', 'Fit to screen (0)', 'Close (Esc)']) assert.ok(viewer.includes(`aria-label="${name}"`), name);
  // Focus goes back to the block it was opened from.
  assert.match(viewer, /finalFocus=\{\{ current: item\.source \}\}/);
});

test('the reader offers it, the viewer loads only when opened, and the browser zoom is never blocked', () => {
  assert.match(read('components/reader/ink/ReaderFrame.tsx'), /<ZoomLayer root=\{col\} \/>/);
  const layer = read('components/zoom/ZoomLayer.tsx');
  assert.match(layer, /lazy\(\(\) => import\('\.\/ZoomViewer'\)\)/);
  assert.doesNotMatch(layer, /from 'd3-zoom'/);
  // The page never stops pinch zoom: no user-scalable=no, no maximum-scale under 2.
  const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
  const meta = /<meta name="viewport" content="([^"]+)"/.exec(html)[1];
  assert.doesNotMatch(meta, /user-scalable\s*=\s*(no|0)/);
  const max = /maximum-scale\s*=\s*([\d.]+)/.exec(meta);
  assert.ok(!max || Number(max[1]) >= 2, meta);
  // Only the viewer's own stage takes over touch gestures.
  const css = read('components/zoom/zoom.css');
  const owners = [...css.matchAll(/([^{}]+)\{[^}]*touch-action:\s*none/g)].map((m) => m[1].trim());
  assert.deepEqual(owners, [":root[data-ui='ink'] .zm-stage"]);
  // Wide inline equations become keyboard-reachable boxes instead of pushing the page sideways.
  assert.match(layer, /rf-wide-math/);
  assert.match(css, /\.rf-wide-math \{[^}]*overflow: auto hidden/);
});
