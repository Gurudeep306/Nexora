'use strict';
/*
  Nexora Motion (client/src/motion): the animation library's geometry rules,
  checked on every frame of every built-in lesson at a wide and a phone
  width. These are the quality bar for any lesson made with the library:
  blocks never overlap, no arrow passes through a block, every arrow's tip
  lands on its target's edge, and a change at t = 1 is exactly the next
  frame at rest.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = (rel) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', rel)).href);

let M, R, L, C, X;
test.before(async () => {
  M = await load('model.ts');
  R = await load('record.ts');
  L = await load('layout.ts');
  C = await load('choreo.ts');
  X = await load('lessons.ts');
});

const defaults = (maker) => Object.fromEntries((maker.inputs ?? []).map((i) => [i.key, i.value]));
const overlap = (a, b, m = 0) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;

/** Does segment p→q pass through the inside of rect r (shrunk by k)? */
function crosses(p, q, r, k = 2) {
  const x0 = r.x + k, x1 = r.x + r.w - k, y0 = r.y + k, y1 = r.y + r.h - k;
  if (x1 <= x0 || y1 <= y0) return false;
  for (let s = 0; s <= 20; s++) {
    const t = s / 20;
    const x = p[0] + (q[0] - p[0]) * t;
    const y = p[1] + (q[1] - p[1]) * t;
    if (x > x0 && x < x1 && y > y0 && y < y1) return true;
  }
  return false;
}

function checkFrame(lesson, i, width) {
  const m = L.measureLesson(lesson);
  const f = lesson.frames[i];
  const lay = L.layoutFrame(f, m, width);
  const where = `${lesson.id} frame ${i} at ${width}px`;
  const blocks = Object.values(lay.blocks);
  for (let a = 0; a < blocks.length; a++)
    for (let b = a + 1; b < blocks.length; b++)
      assert.ok(!overlap(blocks[a], blocks[b]), `${where}: ${blocks[a].id} overlaps ${blocks[b].id}`);
  const wires = C.routeWires(f, C.wiresOf(f), lay.blocks);
  for (const w of wires) {
    const pts = w.path.pts;
    assert.ok(pts.length >= 2 && w.path.len > 4, `${where}: ${w.id} has no length`);
    for (const r of blocks) {
      if (r.id === w.from || r.id === w.to) continue;
      for (let k = 1; k < pts.length; k++) assert.ok(!crosses(pts[k - 1], pts[k], r), `${where}: ${w.id} passes through ${r.id}`);
    }
    if (w.directed) {
      const tip = pts[pts.length - 1];
      const t = lay.blocks[w.to];
      const round = f.blocks[w.to].shape === 'circle';
      let d;
      if (round) d = Math.abs(Math.hypot((tip[0] - t.x - t.w / 2) / (t.w / 2), (tip[1] - t.y - t.h / 2) / (t.h / 2)) - 1) * (t.w / 2);
      else {
        const dx = Math.max(t.x - tip[0], 0, tip[0] - t.x - t.w);
        const dy = Math.max(t.y - tip[1], 0, tip[1] - t.y - t.h);
        d = Math.hypot(dx, dy);
      }
      assert.ok(d <= 3, `${where}: ${w.id} tip is ${d.toFixed(1)}px off ${w.to}`);
    }
  }
  return lay;
}

test('every built-in lesson builds from its default inputs', () => {
  assert.ok(X.LESSONS.length >= 8);
  const ids = new Set();
  for (const maker of X.LESSONS) {
    assert.ok(!ids.has(maker.id), `duplicate lesson id ${maker.id}`);
    ids.add(maker.id);
    const lesson = maker.make(defaults(maker));
    assert.ok(lesson.frames.length >= 3, `${maker.id} has too few steps`);
    for (const f of lesson.frames) assert.ok(f.note.title, `${maker.id}: a step has no title`);
  }
});

test('geometry: no overlaps, arrows clear of blocks, tips on edges (wide and phone)', () => {
  for (const maker of X.LESSONS) {
    const lesson = maker.make(defaults(maker));
    for (const width of [880, 330]) for (let i = 0; i < lesson.frames.length; i++) checkFrame(lesson, i, width);
  }
});

test('choreography: t = 1 lands exactly on the next frame, t = 0 starts on the last', () => {
  for (const maker of X.LESSONS) {
    const lesson = maker.make(defaults(maker));
    const m = L.measureLesson(lesson);
    const lays = lesson.frames.map((f) => L.layoutFrame(f, m, 880));
    for (let i = 1; i < lesson.frames.length; i++) {
      const A = lesson.frames[i - 1];
      const B = lesson.frames[i];
      const end = C.picture(A, lays[i - 1], B, lays[i], 1);
      for (const d of end.blocks) {
        if (!B.blocks[d.id]) {
          assert.equal(d.opacity, 0, `${maker.id} ${i}: freed ${d.id} still visible`);
          continue;
        }
        const r = lays[i].blocks[d.id];
        assert.ok(Math.abs(d.x - r.x) < 0.01 && Math.abs(d.y - r.y) < 0.01, `${maker.id} ${i}: ${d.id} not at rest`);
        assert.equal(d.opacity, 1);
      }
      for (const w of end.wires) assert.ok(w.drawn === 1 || !B.blocks[w.from] || w.opacity === 0 || C.wiresOf(B).every((x) => x.id !== w.id) === false, `${maker.id} ${i}: ${w.id} half drawn at rest`);
      const start = C.picture(A, lays[i - 1], B, lays[i], 0);
      for (const d of start.blocks) {
        if (!A.blocks[d.id]) {
          assert.ok(d.opacity === 0, `${maker.id} ${i}: ${d.id} visible before it exists`);
          continue;
        }
        const r = lays[i - 1].blocks[d.id];
        assert.ok(Math.abs(d.x - r.x) < 0.01 && Math.abs(d.y - r.y) < 0.01, `${maker.id} ${i}: ${d.id} jumps at the start`);
      }
    }
  }
});

test('beats: only the needed beats play, in order', () => {
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const A = m.array('A', [3, 1]);
  m.step('a');
  m.point('i', A.at(0));
  m.step('point');
  A.swap(0, 1);
  m.step('swap');
  const lesson = m.done();
  const met = L.measureLesson(lesson);
  const lays = lesson.frames.map((f) => L.layoutFrame(f, met, 600));
  const b1 = C.planBeats(lesson.frames[0], lays[0], lesson.frames[1], lays[1]);
  assert.equal(b1.detach, null);
  assert.equal(b1.move, null);
  assert.ok(b1.attach);
  const b2 = C.planBeats(lesson.frames[1], lays[1], lesson.frames[2], lays[2]);
  assert.ok(b2.move);
  assert.ok(b2.ms < 1600);
});

test('swaps arc: one value goes over, the other under, so they never meet', () => {
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const A = m.array('A', [7, 2, 5]);
  m.step('a');
  A.swap(0, 2);
  m.step('b');
  const lesson = m.done();
  const met = L.measureLesson(lesson);
  const lays = lesson.frames.map((f) => L.layoutFrame(f, met, 600));
  for (const t of [0.3, 0.5, 0.7]) {
    const p = C.picture(lesson.frames[0], lays[0], lesson.frames[1], lays[1], t);
    const [a, b] = [p.blocks.find((x) => x.id === lesson.frames[0].structures[0].order[0]), p.blocks.find((x) => x.id === lesson.frames[0].structures[0].order[2])];
    assert.ok(!overlap(a, b), `swap blocks meet at t=${t}`);
  }
});

test('linked list: records keep their place; tidy() re-slots in chain order', () => {
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const Ls = m.list('L', [1, 2, 3]);
  const [a, b, c] = Ls.ids();
  Ls.setNext(c, b).setNext(b, a).setNext(a, null).setHead(c);
  m.step('reversed');
  const s = m.structures[0];
  assert.deepEqual(s.slots, { [a]: 0, [b]: 1, [c]: 2 });
  const n = Ls.create(9);
  m.step('float');
  assert.ok(m.frames[1].structures[0].float[n] !== undefined);
  Ls.setNext(n, c).setHead(n).tidy();
  assert.deepEqual(m.structures[0].slots, { [n]: 0, [c]: 1, [b]: 2, [a]: 3 });
});

test('router: a reversed reference leaves through the top or bottom, never through its own record', async () => {
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const Ls = m.list('L', [1, 2]);
  const [a, b] = Ls.ids();
  Ls.setNext(b, a).setNext(a, null);
  m.step('back');
  const lesson = m.done();
  checkFrame(lesson, 0, 880);
  const lay = L.layoutFrame(lesson.frames[0], L.measureLesson(lesson), 880);
  const [w] = C.routeWires(lesson.frames[0], C.wiresOf(lesson.frames[0]), lay.blocks);
  const rb = lay.blocks[b];
  assert.ok(w.path.pts.some((p) => p[1] < rb.y - 4 || p[1] > rb.y + rb.h + 4), 'route should curl over or under');
});

test('inputs: bad values give a plain-language error', () => {
  assert.throws(() => M.parseNumbers('1, x'), /numbers/);
  assert.throws(() => X.binarySearch.make({ a: '5, 1, 3', x: '1' }), /sorted/);
  assert.throws(() => X.brackets.make({ s: 'abc' }), /\(/);
  const ok = X.bubbleSort.make({ a: '3, 2, 1' });
  assert.match(ok.frames[ok.frames.length - 1].note.result, /1, 2, 3/);
});

test('many blocks arriving at once come a row at a time, top to bottom', () => {
  const m = R.motion({ id: 'bulk-rows', eyebrow: '', title: '' });
  const T = m.table('t', ['a', 'b', 'c', 'd'], []);
  m.step('empty');
  for (let i = 0; i < 6; i++) T.add([`a${i}`, `b${i}`, `c${i}`, `d${i}`], undefined, `r${i}`);
  m.step('filled');
  const lesson = m.done();
  const met = L.measureLesson(lesson);
  const [LA, LB] = lesson.frames.map((f) => L.layoutFrame(f, met, 880));
  const [A, B] = lesson.frames;
  const delays = C.enterDelays(LA, LB);
  assert.ok(delays && delays.size === 24 && 24 > C.BULK_BLOCKS, 'each of the 24 new cells has its start');
  const ys = [...delays.keys()].map((id) => [LB.blocks[id].y, delays.get(id)]).sort((p, q) => p[0] - q[0]);
  for (let i = 1; i < ys.length; i++) assert.ok(ys[i][1] >= ys[i - 1][1], 'a lower row never starts before a higher one');
  assert.equal(Math.max(...delays.values()), C.ENTER_SPREAD);
  // early on, only the first rows are drawn; at rest every one is, exactly as frame B
  const early = C.picture(A, LA, B, LB, 0.55).blocks.filter((d) => !A.blocks[d.id]).length;
  const rest = C.picture(A, LA, B, LB, 1).blocks.filter((d) => !A.blocks[d.id]).length;
  assert.ok(early < 24, `${early} new cells drawn early`);
  assert.equal(rest, 24);
  // a few new blocks still arrive together
  const s = R.motion({ id: 'few-rows', eyebrow: '', title: '' });
  const U = s.table('t', ['a', 'b'], []);
  s.step('empty');
  U.add(['x', 'y']);
  s.step('one');
  const few = s.done();
  const fm = L.measureLesson(few);
  const [FA, FB] = few.frames.map((f) => L.layoutFrame(f, fm, 880));
  assert.equal(C.enterDelays(FA, FB), null);
});
