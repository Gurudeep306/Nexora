'use strict';
// Discrete Mathematics, chapter 7: the figures' own algebra agrees with the check scripts' Python twin,
// what a reader types is read or refused with a plain sentence, and the tasks take right answers only.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', f)).href);
const python = (code, input) => {
  const r = spawnSync('python3', ['-B', '-c', `import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/dm")\nfrom _lib07 import *\ngiven = json.load(sys.stdin)\n${code}`], { cwd: root, input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};
const sizes = (xs) => xs.map((x) => x.length).sort((a, b) => a - b);

test('the first broken rule of 600 tables is the one the check scripts find', async () => {
  const A = await load('discrete/groups/algebra.ts');
  let seed = 11;
  const next = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const tables = Array.from({ length: 600 }, (_, k) => {
    const n = 2 + (k % 3);
    const e = k % 2 ? 0 : -1; // every second table has an identity, so later rules are reached too
    return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === e ? j : j === e ? i : next(n + (k % 7 === 0)))));
  });
  // Rules that are groups, or break only one gate.
  for (let n = 2; n <= 7; n++) for (const f of [(a, b) => (a + b) % n, (a, b) => (a * b) % n, (a, b) => Math.max(a, b), (a) => a, (a, b) => (a - b + n) % n]) tables.push(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => f(i, j))));
  const want = python('print(json.dumps([Op(range(len(t)), lambda a, b, t=t: t[a][b]).name() for t in given]))', tables);
  const gate = { 'not closed': 'closed', structure: 'associative', semigroup: 'identity', monoid: 'inverses', group: null };
  tables.forEach((t, i) => {
    const got = A.firstFault({ names: t.map((_, k) => `${k}`), cells: t.map((r) => r.map(String)), sign: '∘', title: '' });
    assert.equal(got.gate, gate[want[i]], JSON.stringify(t));
  });
  assert.equal(new Set(want).size, 5);
});

test('orders, classes, subgroups, cosets and isomorphisms agree for named groups', async () => {
  const A = await load('discrete/groups/algebra.ts');
  const groups = { Z6: 'Z(6)', Z8: 'Z(8)', Z12: 'Z(12)', Z2xZ2: 'Z(2, 2)', Z2xZ4: 'Z(2, 4)', Z2xZ3: 'Z(2, 3)', Z2xZ2xZ2: 'Z(2, 2, 2)', U8: 'U(8)', U9: 'U(9)', U15: 'U(15)', U16: 'U(16)', S3: 'S3', D4: 'D4', Q8: 'Q8' };
  const names = Object.keys(groups);
  const want = python(`
gs = [eval(g) for g in given]
print(json.dumps([[g.orders(), sorted(map(len, g.classes())), len(g.own()), sorted({len(g.span([a])) for a in g.els}), g.commutative(), [g.isomorphic(h) for h in gs]] for g in gs]))`, Object.values(groups));
  const tables = names.map((n) => A.named(n));
  tables.forEach((t, i) => {
    const got = [
      t.names.map((a) => A.order(t, a)).sort((a, b) => a - b),
      sizes(A.classes(t)),
      t.names.filter((a) => A.inverse(t, a) === a).length,
      [...new Set(t.names.map((a) => A.generated(t, [a]).length))].sort((a, b) => a - b),
      A.swapped(t) === null,
      tables.map((s) => A.isomorphism(t, s) !== null),
    ];
    assert.deepEqual(got, want[i], names[i]);
    for (const a of t.names) for (const side of ['left', 'right']) {
      const h = A.generated(t, [a]);
      const c = A.cosets(t, h, side);
      assert.equal(c.length * h.length, t.names.length);
      assert.equal(new Set(c.flat()).size, t.names.length);
    }
    for (const s of tables) {
      const m = A.isomorphism(t, s);
      if (m) for (const [a, b] of A.pairsOf(t)) assert.equal(m.get(A.of(t, a, b)), A.of(s, m.get(a), m.get(b)));
    }
  });
});

test('powers, prime powers and partitions are right', async () => {
  const A = await load('discrete/groups/algebra.ts');
  const cases = [];
  for (let n = 2; n <= 30; n++) for (let a = 1; a < n; a++) cases.push([a, 37 + a * n, n]);
  const want = python('print(json.dumps([[pow(a, k, n), smallest_power(a, n)] for a, k, n in given]))', cases);
  cases.forEach(([a, k, n], i) => {
    assert.equal(A.power(a, k, n), want[i][0]);
    const w = A.walk(a, n);
    assert.equal(w.back === 0 && w.vals.at(-1) === 1 ? w.vals.length : null, want[i][1], `${a} mod ${n}`);
  });
  const counts = python('print(json.dumps([abelian_count(n) for n in given]))', Array.from({ length: 99 }, (_, i) => i + 2));
  counts.forEach((c, i) => assert.equal(A.primePowers(i + 2).reduce((p, [, k]) => p * A.partitions(k).length, 1), c));
});

test("a reader's rule, set and table are read, or refused with a plain sentence", async () => {
  const A = await load('discrete/groups/algebra.ts');
  for (const [text, x, y, v] of [['x + 2y', 1, 3, 7], ['x^2 + y^2', 2, 3, 13], ['(x + y)/2', 1, 2, 1.5], ['x + y - xy', 3, 4, -5], ['max(x, y)', 2, 5, 5], ['lcm(x, y)', 4, 6, 12], ['2x - 3(y - 1)', 5, 2, 7]]) assert.equal(A.readFormula(text)(x, y), v, text);
  for (const bad of ['', 'x +', '(x', 'x $ y', 'z', 'alert(1)']) assert.throws(() => A.readFormula(bad), Error, bad);
  const t = A.readStructure('xy mod 8 on 1 3 5 7');
  assert.equal(A.of(t, '3', '5'), '7');
  for (const [text, say] of [['nonsense', /Write a rule and a set/], ['xy mod 1 on 1 2', /modulus must be at least 2/], ['xy on 1 2 3 4 5 6 7 8 9', /1 to 7 elements/], ['x + y on 1.5', /whole numbers/], ['Z25', /at most 24/]]) assert.throws(() => A.readStructure(text), say, text);
  assert.equal(A.firstFault(A.readTable('* a b\na a b\nb b a')).gate, null);
  for (const [text, say] of [['* a b\na a b', /one row for each/], ['* a b\nb a b\na b a', /must start with a/], ['* a b\na a\nb b a', /needs 2 results/]]) assert.throws(() => A.readTable(text), say);
});

test('the tasks take the right answer and say what is wrong with others', async () => {
  const S = await load('discrete/spec.ts');
  const task = (name) => {
    const spec = JSON.parse(fs.readFileSync(path.join(root, `content/gate-notes/dm/machines/dm-07-${name}.json`), 'utf8'));
    return S.viewOf(spec.view).task(spec.data);
  };
  const said = (name, given, ok, about) => {
    const r = task(name).check(given);
    assert.equal(r.ok, ok, `${name}: ${r.say}`);
    assert.match(r.say, about, name);
  };
  for (const n of ['climb', 'finish', 'generators', 'smallest', 'reduce']) {
    const t = task(n);
    assert.equal(t.check(t.answer).ok, true, n);
    assert.equal(t.check({}).ok, false, n);
  }
  assert.deepEqual(task('generators').answer, { g: '1,3,7,9' });
  said('generators', { g: '1,3,7' }, false, /1 is missing/);
  said('generators', { g: '1,4' }, false, /4 does not reach/);
  assert.deepEqual(task('smallest').answer.h.split(',').map(Number).sort((a, b) => a - b), [0, 3, 6, 9]);
  said('smallest', { h: '0,9' }, false, /9 \+ 9 = 6 is not chosen/);
  said('smallest', { h: '0,1,2,3,4,5,6,7,8,9,10,11' }, false, /smaller one/);
  said('reduce', { L: '24', r: '16', v: '3' }, false, /smaller power/);
  said('reduce', { L: '12', r: '4', v: '3' }, true, /= 3 mod 13/);
  const finish = task('finish').answer;
  said('finish', { ...finish, [Object.keys(finish)[0]]: 'q' }, false, /twice/);
});
