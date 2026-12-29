'use strict';
// Chapters 11, 16, 17, 19 and 20 of the Databases course: the formulas behind the figures against programs that count
// (content/gate-notes/_checks/dbms/_lib_cost.py and _lib_beyond.py), on random input.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/database', f)).href);
const count = (lib, cases) => JSON.parse(execFileSync('python3', ['-B', path.join(root, 'content/gate-notes/_checks/dbms', lib), '--json'], { input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1 << 26 }));
let seed = 29;
const rnd = (a, b) => { seed = (seed * 48271) % 2147483647; return a + (seed % (b - a + 1)); };

test('costs of sorting and joining are what the loops count', async () => {
  const C = await load('rules/cost.ts');
  const cases = Array.from({ length: 160 }, () => {
    const [vr, vs] = [rnd(1, 6), rnd(1, 6)];
    const share = {};
    for (const p of ['AB', 'AC', 'AD', 'BC', 'BD', 'CD']) if (rnd(0, 2)) share[p] = 1 / rnd(1, 20);
    return {
      r: { b: rnd(1, 24), per: rnd(1, 5) }, s: { b: rnd(1, 24), per: rnd(1, 5) }, m: rnd(3, 9), probe: rnd(1, 5),
      file: Array.from({ length: rnd(1, 30) }, () => [rnd(0, 99), rnd(0, 99)]), vr, vs, nr: vr * rnd(1, 7), ns: vs * rnd(1, 7),
      rows: { A: rnd(1, 40), B: rnd(1, 40), C: rnd(1, 40), D: rnd(1, 40) }, share,
    };
  });
  count('_lib_cost.py', cases).forEach((py, i) => {
    const c = cases[i];
    const [r, s] = [c.r, c.s].map((x) => ({ n: x.b * x.per, b: x.b }));
    const at = JSON.stringify(c);
    assert.equal(C.tupleLoop(r, s), py.tuple, at);
    assert.equal(C.blockLoop(r, s, c.m), py.block, at);
    assert.equal(C.indexLoop(r, c.probe), py.index, at);
    assert.deepEqual(C.runs(c.file.length, c.m), py.runs, at);
    assert.equal(C.sortCost(c.file.length, c.m), py.sort, at);
    const passes = C.sortRuns(c.file, c.m);
    assert.deepEqual(passes.map((p) => p.length), py.runs, at);
    assert.deepEqual(passes.at(-1)[0], py.sorted, at);
    assert.equal(C.mergeJoin(r, s, c.m), py.merge, at);
    assert.equal(C.hashJoin(r, s, c.m), py.hash, at);
    assert.ok(Math.abs(C.joinRows(c.nr, c.ns, c.vr, c.vs) - py.join) < 1e-9, at);
    const best = C.bestOrders({ rows: c.rows, share: c.share }).at(-1);
    assert.ok(Math.abs(best.best.middle - py.best) <= 1e-3 * (1 + py.best), `${at}: ${best.best.middle} ${py.best}`);
    assert.equal(C.treesOf(4), py.trees);
  });
});

test('a share of values is what counting them gives', async () => {
  const C = await load('rules/cost.ts');
  for (const op of ['=', '≠', '<', '≤', '>', '≥']) for (let v = 0; v < 12; v++) {
    const a = { min: 2, max: 9, op, v }, b = { min: 1, max: 5, op: '>', v: 3 };
    let [and, or, n] = [0, 0, 0];
    for (let x = 2; x <= 9; x++) for (let y = 1; y <= 5; y++) { const [p, q] = [C.passes(op, x, v), y > 3]; n++; and += p && q; or += p || q; }
    assert.ok(Math.abs(C.both(C.share(a), C.share(b)) - and / n) < 1e-12);
    assert.ok(Math.abs(C.either(C.share(a), C.share(b)) - or / n) < 1e-12);
  }
});

test('the bill of the cost lab is what running each plan reads', async () => {
  const C = await load('rules/cost.ts');
  const cases = Array.from({ length: 200 }, () => {
    const per = rnd(1, 6), rb = rnd(1, 30), values = rnd(1, 12), n = per * rb;
    return { r: [n, rb], s: [n * rnd(1, 4), rnd(1, 40)], probe: [rnd(1, 4), rnd(1, 6)], values, push: !!rnd(0, 1), outer: rnd(0, 1) ? 'r' : 's', way: rnd(0, 1) ? 'loop' : 'index', m: rnd(3, 9) };
  });
  count('_lib_cost.py', cases.map((c) => ({ plan: [c.r, c.s, c.probe, c.values, c.push, c.outer, c.way, c.m] }))).forEach(([blocks, joined], i) => {
    const c = cases[i];
    const b = C.bill({ n: c.r[0], b: c.r[1] }, { n: c.s[0], b: c.s[1] }, { r: c.probe[0], s: c.probe[1] }, c);
    assert.equal(b.total, blocks, JSON.stringify(c));
    if (c.r[0] % c.values === 0) assert.equal(b.joined, joined, JSON.stringify(c));
  });
});

test('operator trees give the same rows after every allowed rewrite', async () => {
  const P = await load('rules/plans.ts');
  const rows = (p) => P.run(p).rows.map((r) => r.join('|')).toSorted();
  const join = ['join', 'course_id', 'enrolled', 'course'];
  const late = ['project', 'title', ['select', 'roll = 1 and marks > 80', join]];
  const early = ['project', 'title', ['join', 'course_id', ['select', 'roll = 1 and marks > 80', 'enrolled'], 'course']];
  assert.deepEqual(rows(late), ['Algorithms', 'Databases']);
  assert.deepEqual(rows(early), rows(late));
  assert.ok(P.middle(early) < P.middle(late));
  assert.equal(P.run(join).rows.length, 12);
  assert.equal(P.run(['product', 'enrolled', 'course']).rows.length, 72);
  assert.throws(() => P.run(['select', 'marks > 80', 'course']), /not a column/);
});

test('machines, copies, a dying leader, files and near points are what trying every case gives', async () => {
  const B = await load('rules/beyond.ts');
  const cases = Array.from({ length: 80 }, () => {
    const n = rnd(1, 6);
    const places = [...new Set(Array.from({ length: rnd(1, 6) }, () => rnd(0, 99)))];
    return {
      ring: Object.fromEntries(places.map((p, i) => [`M${i}`, p])), keys: Array.from({ length: 20 }, () => rnd(0, 99)),
      nrw: [n, rnd(1, n), rnd(1, n)], size: rnd(1, 4), files: rnd(2, 4), writes: Array.from({ length: rnd(1, 30) }, (_, i) => [rnd(0, 9), rnd(0, 6) ? `v${i}` : '×']),
      failover: [Array.from({ length: 5 }, (_, i) => i * 30), Array.from({ length: rnd(1, 4) }, () => [rnd(0, 3) > 0, rnd(5, 90)]), ['none', 'one', 'all'][rnd(0, 2)], rnd(1, 200)],
      points: Array.from({ length: rnd(4, 14) }, () => [rnd(0, 9999) / 1000, rnd(0, 9999) / 1000]), q: [rnd(0, 9999) / 1000, rnd(0, 9999) / 1000],
    };
  });
  count('_lib_beyond.py', cases).forEach((py, i) => {
    const c = cases[i];
    const at = JSON.stringify(c);
    assert.deepEqual(c.keys.map((k) => B.byRing(k, Object.entries(c.ring).map(([id, p]) => ({ id, at: p })))), py.ring, at);
    const q = B.quorum(...c.nrw);
    assert.deepEqual([q.fresh, q.oneWriter, q.readsSurvive], [py.fresh, py.oneWriter, py.readsSurvive], at);
    assert.equal(B.overlap(...c.nrw).length > 0, q.fresh, at);
    const t = B.lsm(c.writes, c.size, c.files).at(-1).at;
    assert.ok(py.right);
    assert.deepEqual([t.written, t.flushes, t.merges], [py.written, py.flushes, py.merges], at);
    for (let k = 0; k < 12; k++) assert.deepEqual([B.find(t, k).opened, B.find(t, k).value ?? null], py.finds[k], `${at}: key ${k}`);
    const [commits, copies, waits, crash] = c.failover;
    const f = B.failover(commits, copies.map(([up, away]) => ({ up, away })), waits, crash);
    const which = (has) => f.rows.flatMap((r, i) => (has(r) ? [i] : []));
    assert.deepEqual({ told: which((r) => r.told !== undefined), has: copies.map((_, k) => which((r) => r.has[k])), next: f.next, lost: f.lost }, py.failover, at);
    const links = B.near(c.points, 2);
    const steps = B.walk(c.points, links, 0, c.q);
    assert.deepEqual([B.nearest(c.points, c.q), links, steps.map((s) => s.at), steps.at(-1).seen.length], [py.nearest, py.near, ...py.walk], at);
  });
  assert.deepEqual(B.commit2([true, false], 'none'), { end: 'abort', blocked: [] });
  assert.deepEqual(B.commit2([true, true], 'coordinator').blocked, [0, 1]);
});

test('the figures about PostgreSQL show what it answers today', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts/gate-notes/postgres.mjs'), '--check'], { encoding: 'utf8' });
});
