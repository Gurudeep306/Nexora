'use strict';
// The cache of the Computer Organisation course: the engine in the browser (computer/rules/cache.ts) and the one in
// Python (_checks/coa/_cache.py) agree on every step of random lists, and addresses are split without a loss.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/cache.ts')).href);
let seed = 11;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;

test('both cache engines agree on 600 random lists, for every policy and way of writing', async () => {
  const C = await load();
  const cases = Array.from({ length: 600 }, () => ({
    sets: 2 ** rnd(3), ways: 1 + rnd(4), policy: ['lru', 'fifo', 'opt'][rnd(3)], write: ['back', 'through'][rnd(2)], allocate: !rnd(2),
    ops: Array.from({ length: 5 + rnd(25) }, () => [rnd(3) ? 'R' : 'W', rnd(14)]),
  }));
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_cache.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  const num = (a, b) => a - b;
  JSON.parse(py.stdout).forEach((theirs, i) => {
    const c = cases[i];
    const ops = c.ops.map(([kind, block]) => ({ kind, block }));
    const es = C.run(ops, c);
    const held = (ls) => ls.flat().filter((x) => x !== null).map((x) => x.block ?? x).sort(num);
    const what = JSON.stringify(c);
    assert.deepEqual(es.map((e) => [e.hit, held(e.lines), e.out ? e.out.block : null]), theirs.steps, what);
    assert.deepEqual(['fetched', 'back', 'words'].map((k) => es.reduce((a, e) => a + e[k], 0)), theirs.bus, what);
    const blocks = ops.map((o) => o.block);
    assert.deepEqual(C.kinds(blocks, c), theirs.kinds, what);
    for (const inclusive of [true, false]) {
      const ours = C.runTwo(blocks, c, { sets: c.sets * 2, ways: c.ways }, inclusive);
      assert.deepEqual(ours.map((x) => [x.at, held(x.l1), held(x.l2), x.forced ?? null]), theirs.two[inclusive ? 'True' : 'False'], what);
      if (inclusive) assert.ok(ours.every((x) => !x.alone.length), what);
    }
  });
});

test('LRU hits exactly when fewer than A other blocks were used in between', async () => {
  const C = await load();
  for (let n = 0; n < 300; n++) {
    const blocks = Array.from({ length: 30 }, () => rnd(9));
    const ways = 1 + rnd(6);
    C.run(C.reads(blocks), { sets: 1, ways }).forEach((e, i) => {
      const others = C.between(blocks, i);
      assert.equal(e.hit, others !== undefined && others.length < ways);
    });
  }
});

test('an address is split without a loss, and the widths add up', async () => {
  const C = await load();
  for (let n = 0; n < 500; n++) {
    const [o, i, w, bits] = [rnd(7), rnd(8), rnd(4), 20 + rnd(12)];
    const f = C.fields({ bits, size: 2 ** (o + i + w), block: 2 ** o, ways: 2 ** w });
    assert.deepEqual([f.tag + f.index + f.offset, f.index, f.offset], [bits, i, o]);
    const addr = rnd(2 ** 20);
    const s = C.split(addr, f.sets, 2 ** o);
    assert.equal(parseInt(C.binary(s.tag, f.tag) + C.binary(s.set, i) + C.binary(s.offset, o), 2), addr);
  }
  assert.throws(() => C.fields({ bits: 32, size: 3000, block: 16, ways: 1 }), /even/);
});
