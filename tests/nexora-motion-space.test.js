'use strict';
/*
  Nexora Motion: the space-time picture and the ring (docs/ui/space-and-ring.md).
  The rules of travel, the collision area, and a layout whose words stay inside
  the picture, off each other and in one place over a run.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const src = (rel) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', rel)).href);
const load = async () => {
  const [S, L, C, R, G, Ring] = await Promise.all(['spacetime.ts', 'layout.ts', 'choreo.ts', 'record.ts', 'gallery.ts', 'ring.ts'].map(src));
  return { S, L, C, R, G, Ring };
};
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg ?? ''} ${a} should be ${b}`);
const widthOf = (L) => (t, z) => L.textWidth(t, z, false, 500);

test('travel: a place hears a signal after its share of the delay, for as long as it was sent', async () => {
  const { R } = await load();
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const S = m.space('S', [['A', 0], ['B', 1], ['C', 4]], { tp: 8 });
  const a = S.send('A', { at: 1, for: 3, to: 'C' });
  assert.deepEqual(S.heard(a, 'A'), [1, 4]);
  assert.deepEqual(S.heard(a, 'B'), [3, 6]);
  assert.deepEqual(S.heard(a, 'C'), [9, 12]);
  const lost = S.send('A', { at: 0, for: 1, to: 'C', lost: 0.5 });
  assert.throws(() => S.heard(lost, 'C'), /never hears/, 'a lost frame never arrives');
  assert.ok(S.heard(lost, 'B'));
});

test('collision: the hatched area is where two bands really overlap', async () => {
  const { S, L, R } = await load();
  near(S.polyArea(S.meet([[0, 0], [4, 0], [4, 4], [0, 4]], [[2, 2], [6, 2], [6, 6], [2, 6]])), 4);
  assert.deepEqual(S.meet([[0, 0], [1, 0], [1, 1], [0, 1]], [[2, 2], [3, 2], [3, 3], [2, 3]]), []);
  const clashes = (late, shared) => {
    const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
    const P = m.space('P', ['A', 'B'], { tp: 5, shared });
    P.send('A', { at: 0, for: 2 });
    P.send('B', { at: late, for: 2 });
    P.clock(null);
    m.step('s');
    const { frames } = m.done();
    return L.layoutRun(frames, L.measureFrames(frames), 760)[0].plots[0];
  };
  assert.equal(clashes(4.9, true).clashes.length, 1, 'B starts just before the first bit: a collision');
  assert.equal(clashes(7.1, true).clashes.length, 0, 'B waits until the last bit has passed: none');
  assert.equal(clashes(4.9, false).clashes.length, 0, 'separate directions never collide');
});

test('the worst case: news of a collision is back just under 2 Tp after the start', async () => {
  const { R } = await load();
  for (const gap of [1, 0.1, 0.001]) {
    const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
    const S = m.space('S', ['A', 'B'], { tp: 5, shared: true });
    const b = S.send('B', { at: 5 - gap, for: 1 });
    near(S.heard(b, 'A')[0], 10 - gap);
  }
});

test('layout: words stay inside the picture, off each other and in one place, at every width', async () => {
  const { S, L, G } = await load();
  const width = widthOf(L);
  const problems = [];
  for (const ex of G.KIND_EXAMPLES.filter((e) => e.kind === 'space')) {
    const { frames } = ex.lesson();
    for (const w of [760, 330, 238]) {
      const places = new Map();
      L.layoutRun(frames, L.measureFrames(frames), w, { foresight: true }).forEach((lay, i) => {
        const p = lay.plots[0];
        const at = `${ex.id} ${w}px step ${i + 1}`;
        const shown = [...p.bands.filter((b) => b.label).map((b) => [b.id, b.label]), ...p.spans.map((s) => [s.id, s.label])].filter(([, t]) => S.lowest(t, width) <= p.line + 1);
        const boxes = shown.map(([id, t]) => [id, S.textBox(t, width)]);
        for (const s of p.states) {
          const tw = width(s.text, S.TEXT);
          const cx = s.x + s.side * (9 + tw / 2);
          boxes.push([`${s.id} ${s.text}`, S.textBox({ text: s.text, x: cx, y: s.at, turn: 0, size: S.TEXT }, width)]);
        }
        for (const [id, box] of boxes) {
          for (const [x, y] of box) if (x < -1 || x > p.w + 1 || y < 0 || y > p.h + 1) problems.push(`${at}: ${id} leaves the picture at ${x.toFixed(0)},${y.toFixed(0)}`);
          const key = JSON.stringify(box.map((c) => c.map(Math.round)));
          if (places.has(id) && places.get(id) !== key) problems.push(`${at}: ${id} moved`);
          places.set(id, key);
        }
        boxes.forEach(([a, x], n) => boxes.slice(n + 1).forEach(([b, y]) => S.polyArea(S.meet(x, y)) > 6 && problems.push(`${at}: ${a} and ${b} overlap`)));
        for (const c of p.clashes) for (const [a, x] of boxes) if (S.polyArea(S.meet(x, S.above(c.pts, p.line))) > 6) problems.push(`${at}: ${a} stands on a collision`);
      });
    }
  }
  assert.deepEqual(problems.slice(0, 12), []);
});

test('a step moves the clock evenly, and the picture keeps its place', async () => {
  const { L, C, G } = await load();
  const { frames } = G.KIND_EXAMPLES.find((e) => e.id === 'ex-space-collision').lesson();
  const lays = L.layoutRun(frames, L.measureFrames(frames), 480, { foresight: true });
  const [a, b] = [lays[0].plots[0], lays[1].plots[0]];
  const half = C.plotAt(a, b, 0.5);
  near(half.line, (a.line + b.line) / 2);
  for (const l of lays) assert.deepEqual([l.plots[0].x0, l.plots[0].x1, l.plots[0].u], [a.x0, a.x1, a.u]);
});

test('ring: an arc covers its share of the cable and ends at its head', async () => {
  const { Ring } = await load();
  const [x, y] = Ring.onRing(100, 100, 50, 0.25);
  near(x, 150);
  near(y, 100);
  assert.deepEqual(Ring.onRing(0, 0, 10, 1).map((n) => Math.round(n) + 0), [0, -10], 'one turn is back at the top');
  assert.match(Ring.arcPath(0, 0, 10, 0.5, 0.25), /^M/);
});
