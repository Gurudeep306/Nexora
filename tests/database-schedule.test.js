'use strict';
// Schedules (client/src/motion/database/rules/schedule.ts), compared on random input with content/gate-notes/_checks/dbms/_lib_schedule.py,
// which works from the definitions: swaps of neighbours, marks that reads see, all serial orders.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/database/rules/schedule.ts')).href);

let seed = 23;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
/** A schedule of 2 or 3 transactions; some of them commit or abort at any time. */
function some(ends = true) {
  const n = 2 + rnd(2);
  const programs = Array.from({ length: n }, (_, t) => {
    const p = Array.from({ length: 1 + rnd(n === 2 ? 4 : 3) }, () => `${'rw'[rnd(2)]}${t + 1}(${'XYZ'[rnd(3)]})`);
    if (ends && rnd(4)) p.push(`${rnd(4) ? 'c' : 'a'}${t + 1}`);
    return p;
  });
  const out = [];
  while (programs.some((p) => p.length)) {
    const p = programs[rnd(n)];
    if (p.length) out.push(p.shift());
  }
  return out.join(' ');
}
const digits = (order) => order.map((t) => t.slice(1)).join('');

test('conflicts, serial orders, views and classes are those of the definitions', async () => {
  const S = await load();
  const cases = Array.from({ length: 400 }, (_, i) => some(i % 2 === 0));
  const lib = path.join(root, 'content/gate-notes/_checks/dbms/_lib_schedule.py');
  const said = JSON.parse(execFileSync('python3', ['-B', lib, '--json'], { input: JSON.stringify(cases), encoding: 'utf8' }));
  cases.forEach((c, i) => {
    const s = S.parse(c);
    assert.deepEqual({
      write: S.write(s), conflicts: S.conflicts(s), orders: S.orders(s).map(digits).toSorted(), view: S.viewOrders(s).map(digits), ...S.classOf(s),
      fall: Object.fromEntries(S.transactions(s).map((t) => [t.slice(1), S.rollback(s, t).map((r) => r.t.slice(1)).toSorted()])),
    }, said[i], c);
    assert.equal(S.serializable(s), said[i].orders.length > 0, c);
  });
  // The random cases hold every kind of schedule, or the comparison says little.
  for (const kind of ['recoverable', 'cascadeless', 'strict']) assert.ok(said.some((x) => x[kind]) && said.some((x) => !x[kind]), kind);
  assert.ok(said.some((x) => x.view.length && !x.orders.length), 'view serializable only');
});

test('swaps lead to an equivalent schedule, and stop at a conflict otherwise', async () => {
  const S = await load();
  for (let i = 0; i < 300; i++) {
    const s = S.parse(some(false));
    const all = S.transactions(s);
    const goal = S.serial(s, rnd(2) ? all : all.toReversed());
    const walk = S.swaps(s, goal);
    const { same, against } = S.conflictEquivalent(s, goal);
    assert.equal(walk.every((w) => w.ok), same, S.write(s));
    assert.equal(!!against, !same);
    if (same) assert.equal(S.write(walk.at(-1)?.after ?? s), S.write(goal));
    else assert.ok(S.conflict(...walk.at(-1).pair));
    if (same) assert.ok(S.orders(s).some((o) => digits(o) === digits(S.transactions(s).toSorted((a, b) => goal.findIndex((x) => x.t === a) - goal.findIndex((x) => x.t === b)))));
  }
});

test('a schedule is read in every notation, and what is no schedule is refused', async () => {
  const S = await load();
  for (const t of ['r1(X) w2(X) c1 a2', 'R1(X); W2(X); C1; A2', 'r_1(X)\nw_2(X), commit1 abort2', 'r1[X] w2[X] c1 a2']) assert.equal(S.write(S.parse(t)), 'r1(X) w2(X) c1 a2', t);
  assert.deepEqual(S.parse('r1(X) r1(X)').map((s) => s.id), ['r1X', "r1X'"]);
  assert.equal(S.write(S.parse('s1(X) r1(X) u1(X)', 'rwcasxu')), 's1(X) r1(X) u1(X)');
  assert.throws(() => S.parse('s1(X)'), /not a step/);
  assert.throws(() => S.parse('r1(X) hello'), /hello/);
  assert.throws(() => S.parse(''), /at least one/);
  assert.throws(() => S.parse('r1(X) c1 w1(X)'), /ended already/);
  assert.equal(S.inColumn(S.parse('r1(X)')[0]), 'R(X)');
});

test('mixes are counted right, and a circle is a shortest one', async () => {
  const S = await load();
  for (const [a, b, c] of [[2, 2, 0], [4, 4, 0], [3, 2, 1], [2, 2, 2]]) {
    const p = [a, b, c].map((n, t) => S.parse(Array.from({ length: n || 1 }, (_, i) => `r${t + 1}(I${i})`).join(' ')).slice(0, n));
    const all = S.mixes(p);
    assert.equal(all.length, S.countMixes([a, b, c]));
    assert.equal(new Set(all.map(S.write)).size, all.length);
  }
  const g = (s) => s.split(' ').map((e) => ({ a: e[0], b: e[1] }));
  assert.equal(S.circle(g('AB BC CD')), null);
  assert.deepEqual(S.circle(g('AB BC CA CB')).toSorted(), ['B', 'C']);
});
