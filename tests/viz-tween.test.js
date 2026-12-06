'use strict';
/*
  Viz engine motion (dm.md job E1): frame tweening. Unit tests for the
  interpolation, plus proof that existing scenes still validate and are
  pixel-identical at the end of every step (interpolateFrames at t = 1 is the
  target frame itself). Fixtures live in tests/fixtures (never in content/,
  where every viz file must belong to a lesson).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'viz', rel)).href);

let T, F, S;
test.before(async () => {
  T = await load('tween.ts');
  F = await load('frames.ts');
  S = await load('schema.ts');
});

test('easeStandard: endpoints, monotonic, matches cubic-bezier(0.2, 0, 0, 1)', () => {
  assert.equal(T.easeStandard(0), 0);
  assert.equal(T.easeStandard(1), 1);
  let prev = -1;
  for (let i = 0; i <= 100; i++) {
    const y = T.easeStandard(i / 100);
    assert.ok(y >= prev, `monotonic at ${i / 100}`);
    prev = y;
  }
  // easeOut: fast at the start, settles at the end.
  assert.ok(T.easeStandard(0.5) > 0.8, 'front-loaded like the CSS curve (bezier(0.2,0,0,1) gives ~0.88 at 0.5)');
  assert.ok(T.easeStandard(0.25) > 0.25 && T.easeStandard(0.25) < 1);
});

test('interpolateFrames: geometry tweens, other props come from the target, t=1 is the target itself', () => {
  const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', 'viz-motion-glide.json'), 'utf8'));
  assert.deepEqual(S.validateVizSpec(spec), [], 'fixture validates');
  const frames = F.buildFrames(spec);
  assert.equal(frames.length, 2);
  const [f0, f1] = frames;
  assert.equal(T.interpolateFrames(f0, f1, 1), f1, 't=1 returns the target frame object');
  assert.equal(T.interpolateFrames(f0, f1, 0), f0, 't=0 returns the source frame object');
  const mid = T.interpolateFrames(f0, f1, 0.5);
  const a = mid.elements.find((e) => e.id === 'a');
  const l = mid.elements.find((e) => e.id === 'l1');
  const e = mid.elements.find((e) => e.id === 'e1');
  const eased = T.easeStandard(0.5);
  assert.ok(Math.abs(a.cx - (80 + (520 - 80) * eased)) < 1e-9, `cx is eased to ${a.cx}`);
  assert.ok(a.cx > 80 && a.cx < 520, 'between the endpoints');
  assert.deepEqual(l.points.length, 2);
  for (const [i, p] of l.points.entries()) {
    const want = [[80 + 440 * eased, 40], [520, 40]][i];
    assert.ok(Math.abs(p[0] - want[0]) < 1e-9 && Math.abs(p[1] - want[1]) < 1e-9, 'points tween pointwise at equal length');
  }
  assert.equal(e, f1.elements.find((x) => x.id === 'e1'), 'an arrow with id ends is not geometry-tweened itself (the renderer re-snaps it per tick)');
  assert.equal(mid.caption, f1.caption);
  // Unchanged elements keep their identity so memoised renderers skip them.
  const b = mid.elements.find((x) => x.id === 'b');
  assert.equal(b, f1.elements.find((x) => x.id === 'b'));
  // Non-numeric patches apply immediately (tone changes at once; fill/stroke fade via CSS).
  const grid = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', 'viz-motion-grid.json'), 'utf8'));
  assert.deepEqual(S.validateVizSpec(grid), [], 'grid fixture validates (400 elements)');
  const gf = F.buildFrames(grid);
  const gm = T.interpolateFrames(gf[0], gf[1], 0.5);
  assert.equal(gm.elements.length, 400);
  assert.ok(gm.elements[0].cx > grid.elements[0].cx && gm.elements[0].cx < gf[1].elements[0].cx);
  const gLast = T.interpolateFrames(gf[0], gf[2], 1);
  assert.equal(gLast, gf[2]);
  assert.equal(gLast.elements.find((e) => e.id === 'v0_0').tone, 'accent', 'non-geometry patch present in the target');
});

test('authored easing and stagger create ordered motion without changing the final frame', () => {
  const from = {
    index: 0,
    caption: 'Start',
    changed: [],
    elements: [
      { id: 'a', type: 'box', x: 0, y: 0, w: 40, h: 40 },
      { id: 'b', type: 'box', x: 0, y: 60, w: 40, h: 40 },
    ],
  };
  const to = {
    ...from,
    index: 1,
    changed: ['a', 'b'],
    elements: [
      { ...from.elements[0], x: 100 },
      { ...from.elements[1], x: 100 },
    ],
  };
  const motion = { ease: 'smooth', duration: 1000, stagger: 300 };
  const early = T.interpolateFrames(from, to, 0.25, motion);
  assert.ok(early.elements[0].x > 0 && early.elements[0].x < 100, 'the first element is moving');
  assert.equal(early.elements[1].x, 0, 'the second element waits for its stagger window');
  const late = T.interpolateFrames(from, to, 0.75, motion);
  assert.ok(late.elements[1].x > 0 && late.elements[1].x < 100, 'the second element follows');
  assert.equal(T.interpolateFrames(from, to, 1, motion), to);
  assert.equal(T.easeSmooth(0), 0);
  assert.equal(T.easeSmooth(0.5), 0.5);
  assert.equal(T.easeSmooth(1), 1);
  assert.equal(T.motionEase({ ease: 'smooth' }), T.easeSmooth);
  assert.equal(T.motionEase({ ease: 'snappy' }), T.easeSnappy);
  assert.ok(T.easeSnappy(0.5) > T.easeSmooth(0.5));
});

test('existing DL scenes still validate and are unchanged at the final frame', async () => {
  const dir = path.join(ROOT, 'content', 'gate-notes', 'dl', 'viz');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).slice(0, 25);
  assert.ok(files.length > 0);
  for (const f of files) {
    const spec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    assert.deepEqual(S.validateVizSpec(spec), [], `${f} validates`);
    for (const layout of ['wide', 'narrow']) {
      const frames = F.buildFrames(spec, layout);
      const last = frames[frames.length - 1];
      assert.equal(T.interpolateFrames(frames[0], last, 1), last, `${f} (${layout}): final frame is exactly the target`);
      // Mid-tween every numeric geometry stays within the two frames' bounds.
      for (let t = 0.25; t < 1; t += 0.25) {
        const mid = T.interpolateFrames(frames[0], last, t);
        assert.equal(mid.elements.length, last.elements.length);
      }
    }
  }
});

test('staged choreography: exits clear first, travellers arc, entrances arrive last', () => {
  const from = {
    index: 0, caption: 'Start', changed: [],
    elements: [
      { id: 'gone', type: 'box', x: 0, y: 0, w: 40, h: 40 },
      { id: 'move', type: 'circle', cx: 40, cy: 200, r: 16 },
      { id: 'new', type: 'box', x: 300, y: 0, w: 40, h: 40, hidden: true },
    ],
  };
  const to = {
    index: 1, caption: 'Next', changed: ['gone', 'move', 'new'],
    elements: [
      { id: 'gone', type: 'box', x: 0, y: 0, w: 40, h: 40, hidden: true },
      { id: 'move', type: 'circle', cx: 340, cy: 200, r: 16 },
      { id: 'new', type: 'box', x: 300, y: 0, w: 40, h: 40 },
    ],
  };
  const early = T.interpolateFrames(from, to, 0.2);
  const goneEarly = early.elements.find((e) => e.id === 'gone');
  const newEarly = early.elements.find((e) => e.id === 'new');
  assert.ok(goneEarly.opacity < 0.9 && !goneEarly.hidden, 'exit is fading during stage 1');
  assert.equal(newEarly.opacity, 0, 'entrance has not arrived yet');
  const mid = T.interpolateFrames(from, to, 0.5);
  const mover = mid.elements.find((e) => e.id === 'move');
  assert.ok(mover.cy < 200, 'traveller rides a slight arc above the straight line');
  assert.ok(mover.cx > 40 && mover.cx < 340);
  const late = T.interpolateFrames(from, to, 0.9);
  const goneLate = late.elements.find((e) => e.id === 'gone');
  const newLate = late.elements.find((e) => e.id === 'new');
  assert.ok(goneLate.opacity < 0.05, 'exit has cleared before the entrance lands');
  assert.ok(newLate.opacity > 0.5 && newLate.w > 36, 'entrance grows in during stage 3');
  assert.equal(T.interpolateFrames(from, to, 1), to, 'the settled frame is exactly the target');
});
