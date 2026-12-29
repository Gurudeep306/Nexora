'use strict';
// Chapter 1 of Computer Organisation: the circuits the reader taps give what arithmetic and the definitions say,
// for every setting, and a figure that goes on from its own state never gets stuck.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = (f) => import(pathToFileURL(path.join(__dirname, '..', 'client/src/motion/computer', f)).href);
const bits = (v, n) => v.toString(2).padStart(n, '0');

test('adding: columns, and the lamps while the carry is on its way', async () => {
  const A = await load('logic/adding.ts');
  for (let a = 0; a < 32; a++) for (let b = 0; b < 32; b++) {
    const cols = A.columns(bits(a, 5), bits(b, 5));
    assert.equal(cols.reduce((s, c, i) => s + c.sum * 2 ** i, cols.at(-1).out * 32), a + b);
    const looks = A.settling(bits(a, 5), bits(b, 5)).map((l) => l.reduce((s, v, i) => s + v * 2 ** i, 0));
    assert.equal(looks.length, 5);
    assert.equal(looks.at(-1), a + b);
    assert.equal(looks[0] % 32, a ^ b, 'the first look knows no carry');
  }
  assert.equal(A.columns('256', '128', 10).reduce((s, c, i) => s + c.sum * 10 ** i, 0), 384);
});

test('keeping: latch, flip-flop, register', async () => {
  const K = await load('logic/keeping.ts');
  for (const q of [0, 1]) {
    assert.deepEqual(K.settled(q, 0, 0), { q, nq: 1 - q });
    assert.deepEqual(K.settled(q, 1, 0), { q: 1, nq: 0 });
    assert.deepEqual(K.settled(q, 0, 1), { q: 0, nq: 1 });
  }
  // Two latches one behind the other are a flip-flop: Q is D as it stood when the clock rose.
  let [m, s, c, d, want] = [0, 0, 0, 0, 0];
  for (let i = 0, r = 7; i < 500; i++) {
    r = (r * 48271) % 2147483647;
    if (r % 2) d = 1 - d;
    else { c = 1 - c; if (c) want = d; }
    ({ m, s } = K.through(m, s, c, d));
    assert.equal(s, want);
  }
  assert.equal(K.next('0110', '1010', '1'), '1010');
  assert.equal(K.next('0110', '1010', '0'), '0110');
});

test('boxes: a write changes one box', async () => {
  const B = await load('logic/boxes.ts');
  for (let a = 0; a < 4; a++) {
    assert.deepEqual(B.stored([5, 9, 12, 3], a, false, 7), [5, 9, 12, 3]);
    assert.deepEqual(B.stored([5, 9, 12, 3], a, true, 7), [5, 9, 12, 3].map((v, k) => (k === a ? 7 : v)));
  }
  assert.deepEqual([1000, 1024, 8192, 2 ** 20].map(B.short), ['1000', '1 K', '8 K', '1 M']);
});

test('every tap leads to a figure that can be drawn, from every state that taps can reach', async () => {
  const { views } = await load('views/logic.ts');
  const { firstInput } = await import(pathToFileURL(path.join(__dirname, '..', 'client/src/motion/compiler/view.ts')).href);
  const cases = { latch: { start: '0:10' }, doors: { start: '0001' }, register: { d: '10', q: '01', load: '1' }, ripple: { a: '01', b: '11' } };
  for (const [name, data] of Object.entries(cases)) {
    const seen = new Set();
    const open = [firstInput(views[name].controls(data))];
    while (open.length) {
      const input = open.pop();
      const key = JSON.stringify(input);
      if (seen.has(key)) continue;
      seen.add(key);
      const run = views[name].make(data, input);
      const board = run.panels.at(-1).find((p) => p.kind === 'board');
      for (const t of Object.values(board.taps)) open.push({ ...input, [t.set.key]: t.set.value });
    }
    assert.ok(seen.size >= 8, `${name}: only ${seen.size} states`);
  }
});
