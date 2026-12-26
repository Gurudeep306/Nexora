'use strict';
// Storage and indexes (part D of the Databases course): the rules behind the figures against programs written apart from them in Python
// (content/gate-notes/_checks/dbms/_lib_btree.py, _lib_hash.py, _lib_storage.py), on random input.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/database/rules', f)).href);
const python = (lib, cases) => JSON.parse(execFileSync('python3', ['-B', path.join(root, 'content/gate-notes/_checks/dbms', lib), '--json'], { input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1 << 26 }));
const random = (seed) => (n) => (seed = (seed * 48271) % 2147483647) % n;
const some = (rnd, n, max) => { const s = new Set(); while (s.size < n) s.add(1 + rnd(max)); return [...s]; };

test('B-trees and B+ trees grow and shrink as in Python, and are sound after every step', async () => {
  const B = await load('btree.ts');
  const rnd = random(5);
  const cases = Array.from({ length: 500 }, () => {
    const type = rnd(2) ? 'b' : 'b+';
    const add = some(rnd, 3 + rnd(28), 99);
    const how = { order: 3 + rnd(4), type, more: rnd(2) ? 'left' : 'right', post: rnd(3) ? 'first' : 'last', heir: rnd(2) ? 'next' : 'previous', lend: type === 'b+' && rnd(4) === 0 };
    if (rnd(2)) how.leaf = 1 + rnd(5);
    // A B-tree has no leaf size and no signposts of its own.
    if (type === 'b') { delete how.leaf; how.post = 'first'; }
    if (how.lend) how.post = 'first';
    return { add, how, drop: add.filter(() => rnd(2)) };
  });
  const said = python('_lib_btree.py', cases);
  cases.forEach((c, i) => {
    const at = JSON.stringify(c);
    const { tree, splits } = B.build(c.add, c.how);
    assert.deepEqual({ first: B.levels(tree), splits }, { first: said[i].first, splits: said[i].splits }, at);
    let t = tree;
    for (const v of c.drop) {
      t = B.remove(t, c.how, v).at(-1).tree;
      assert.deepEqual(B.flaws(t, c.how), [], `${at} without ${v}`);
      assert.ok(!B.search(t, c.how, v).found);
    }
    assert.deepEqual(B.levels(t), said[i].last, at);
    for (const v of c.add) assert.equal(B.search(t, c.how, v).found, !c.drop.includes(v));
  });
});

test('a range query finds what lies in the range, along the leaves', async () => {
  const B = await load('btree.ts');
  const rnd = random(8);
  for (let i = 0; i < 200; i++) {
    const keys = some(rnd, 4 + rnd(25), 60);
    const k = { type: 'b+', order: 3 + rnd(3) };
    const { tree } = B.build(keys, k);
    const [lo, hi] = [rnd(60), rnd(60)].sort((a, b) => a - b);
    assert.deepEqual(B.range(tree, k, lo, hi).found, keys.filter((v) => v >= lo && v <= hi).sort((a, b) => a - b));
  }
});

test('the order of a node is what fits, and the bounds of a height are reached', async () => {
  const B = await load('btree.ts');
  const rnd = random(3);
  const cases = Array.from({ length: 300 }, () => ({ block: 128 + rnd(4000), key: 2 + rnd(30), ptr: 2 + rnd(10), rec: 2 + rnd(12) }));
  const said = python('_lib_btree.py', cases);
  cases.forEach((c, i) => assert.deepEqual([B.innerOrder(c), B.leafOrder(c), B.btreeOrder(c)], said[i], JSON.stringify(c)));
  // Every height is reached with the fewest keys that the bounds allow, and never with one less.
  for (const order of [3, 4, 5, 6]) {
    const rows = B.bounds(order, 3);
    const least = rows.reduce((n, r) => n + r.thinKeys, 0);
    const most = rows.reduce((n, r) => n + r.fatKeys, 0);
    assert.equal(least, 2 * Math.ceil(order / 2) ** 2 - 1);
    assert.equal(most, order ** 3 - 1);
  }
});

test('hashing: buckets, directory and split pointer as in Python', async () => {
  const H = await load('hash.ts');
  const rnd = random(9);
  const cases = Array.from({ length: 300 }, () => ({ keys: some(rnd, 3 + rnd(14), 64), size: 2 + rnd(3), first: [2, 3, 4][rnd(3)] }));
  const said = python('_lib_hash.py', cases);
  let compared = 0;
  cases.forEach((c, i) => {
    let lin = H.linear(c.first, c.size);
    for (const k of c.keys) lin = H.linInsert(lin, k).at(-1).table;
    assert.deepEqual([lin.buckets.map((b) => b.toSorted((a, b_) => a - b_)), lin.next], [said[i].linear, said[i].next], JSON.stringify(c));
    let ext = H.extendible(1, c.size);
    try { for (const k of c.keys) ext = H.extInsert(ext, k).at(-1).table; } catch { return; } // too many equal bits
    compared++;
    assert.equal(ext.depth, said[i].depth, JSON.stringify(c));
    const groups = Object.values(ext.buckets).map((b) => b.keys.toSorted((a, b_) => a - b_)).filter((g) => g.length);
    const order = (a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1);
    assert.deepEqual(groups.sort(order), said[i].groups.sort(order), JSON.stringify(c));
    ext.dir.forEach((id, e) => { const b = ext.buckets[id]; assert.ok(b.keys.every((k) => H.bits(k, b.depth) === H.bits(e, b.depth))); });
  });
  assert.ok(compared > 200);
});

test('blocks of a file, levels of an index and pages of a buffer as in Python', async () => {
  const S = await load('storage.ts');
  const rnd = random(21);
  const files = Array.from({ length: 200 }, () => { const block = 256 + rnd(2000); return { n: 1 + rnd(3000), record: 5 + rnd(120), block }; });
  const runs = Array.from({ length: 200 }, () => ({ pages: Array.from({ length: 5 + rnd(25) }, () => 'ABCDEFG'[rnd(7)]), frames: 2 + rnd(4) }));
  const said = python('_lib_storage.py', [...files, ...runs]);
  files.forEach((f, i) => assert.deepEqual([S.blocksOf(f.n, f.record, f.block), S.blocksOf(f.n, f.record, f.block, true), S.indexLevels(f.n, S.perBlock(f.block, f.record)), S.lg(f.n)], said[i], JSON.stringify(f)));
  runs.forEach((r, i) => assert.deepEqual(['LRU', 'FIFO', 'MRU', 'CLOCK'].map((p) => S.buffer(S.asks(r.pages.join(' ')), r.frames, p).reads), said[files.length + i], JSON.stringify(r)));
});

test('a slotted page never lets records overlap, and binary search finds what is there', async () => {
  const S = await load('storage.ts');
  const rnd = random(4);
  for (let i = 0; i < 100; i++) {
    let p = S.slotted(200, 8, 4);
    for (let k = 0; k < 15; k++) {
      const used = p.slots.flatMap((s, n) => (s.at === undefined ? [] : [n]));
      if (used.length && rnd(3) === 0) p = S.slotOut(p, used[rnd(used.length)]);
      else p = S.slotIn(p, `r${k}`, 10 + rnd(30)).page;
      if (rnd(4) === 0) p = S.compact(p);
      const spans = p.slots.filter((s) => s.at !== undefined).map((s) => [s.at, s.at + s.size]).sort((a, b) => a[0] - b[0]);
      spans.forEach(([a, b], n) => assert.ok(a >= p.low && b <= p.size && (!n || spans[n - 1][1] <= a)));
      assert.ok(S.freeIn(p) >= 0);
    }
  }
  const blocks = Array.from({ length: 20 }, (_, b) => [b * 6 + 1, b * 6 + 3, b * 6 + 5]);
  for (let k = 0; k <= 121; k++) {
    const { found, reads } = S.binary(blocks, k);
    assert.equal(found, blocks.flat().includes(k));
    assert.ok(reads.length <= S.lg(20 + 1));
  }
});
