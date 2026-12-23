'use strict';
// Discrete Mathematics, chapter 4: the relation figures work out properties, compositions, closures, classes and
// counts themselves. They must agree with the lessons' Python tools, on relations nobody chose by hand.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'discrete', f)).href);
const python = (code, input) => {
  const r = spawnSync('python3', ['-B', '-c', `import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/dm")\n${code}`], { cwd: root, input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};

test('properties, witnesses, closures and classes agree with the check scripts on 300 relations', async () => {
  const L = await load('relations/rel.ts');
  let seed = 11;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const some = Array.from({ length: 300 }, (_, k) => {
    const names = [...'abcde'].slice(0, 1 + (k % 5));
    const p = next();
    return [0, 1].map(() => names.flatMap((a) => names.filter(() => next() < p).map((b) => a + b))).concat([names]);
  });
  const want = python(`
from _lib04 import circular, euclidean
from rellib import *
out = []
for r, s, A in json.load(sys.stdin):
    R, S = (frozenset((p[0], p[1]) for p in x) for x in (r, s))
    E = equivalence_closure(R, A)
    text = lambda X: sorted(a + b for a, b in X)
    out.append([[*[bool(f(R, A)) for f in PROPS.values()], circular(R), euclidean(R)], text(compose(R, S)), text(transitive_closure(R, A)[0]), text(E), classes(E, A)])
print(json.dumps(out))`, some);
  const text = (r) => L.pairsOf(r).map((p) => p.join('')).sort();
  some.forEach(([a, b, names], i) => {
    const [r, s] = [a, b].map((x) => L.fromPairs(names, x.map((p) => [...p])));
    const e = L.transitive(L.symmetric(L.reflexive(r)));
    assert.deepEqual([L.PROPS.map((p) => L.holds(r, p)), text(L.compose(r, s)), text(L.transitive(r)), text(e), L.classes(e)], want[i], JSON.stringify(some[i]));
    for (const p of L.PROPS) {
      const w = L.broken(r, p);
      for (const [x, y] of w?.have ?? []) assert.ok(L.has(r, x, y), `${p}: the witness names a pair that is there`);
      if (w?.missing) assert.ok(!L.has(r, ...w.missing), `${p}: the missing pair is missing`);
    }
  });
});

test('counts, partitions and Bell numbers agree with listing every relation', async () => {
  const L = await load('relations/rel.ts');
  const want = python(`
from rellib import *
k = ["all", "reflexive", "irreflexive", "symmetric", "antisymmetric", "asymmetric", "reflexive+symmetric", "reflexive+antisymmetric", "symmetric+antisymmetric"]
print(json.dumps([[[count_brute(n)[x] for x in k] for n in (1, 2, 3)], [bell(n) for n in range(1, 7)], [[stirling2(n, j) for j in range(1, n + 1)] for n in range(1, 7)]]))`, null);
  assert.deepEqual([1, 2, 3].map((n) => L.KINDS.map((k) => L.countOf(k, n))), want[0]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => L.partitions([...'abcdef'].slice(0, n)).length), want[1]);
  assert.deepEqual(L.bellRows(6).map((row) => row.at(-1)), want[1]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => Array.from({ length: n }, (_, j) => L.stirling(n, j + 1))), want[2]);
});

test('a rule in plain signs is read as written, and refused with a plain sentence', async () => {
  const { ruleOn, readSet } = await load('relations/rule.ts');
  const set = readSet('-3 -2 -1 0 1 2 3', 7);
  const mod = (a, n) => ((a % n) + n) % n;
  const rules = {
    'x + y is even': (x, y) => mod(x + y, 2) === 0,
    'x - y is a multiple of 3': (x, y) => mod(x - y, 3) === 0,
    '|x - y| <= 2': (x, y) => Math.abs(x - y) <= 2,
    'x * y >= 0 and x != y': (x, y) => x * y >= 0 && x !== y,
    'x = y or x + y is odd': (x, y) => x === y || mod(x + y, 2) === 1,
    'x + 2 * y is a multiple of 3': (x, y) => mod(x + 2 * y, 3) === 0,
  };
  for (const [text, want] of Object.entries(rules)) {
    const f = ruleOn(text, set);
    for (const a of set) for (const b of set) assert.equal(f(a, b), want(+a, +b), `${text}: ${a}, ${b}`);
  }
  for (const bad of ['', 'x +', 'x ~ y', 'x + y', 'z = 1']) assert.throws(() => ruleOn(bad, set)('1', '2'), (e) => e instanceof Error && e.message.length > 10 && !/undefined|NaN/.test(e.message), bad);
});

test('a relation of the reader is read, and refused with a plain sentence', async () => {
  const L = await load('relations/rel.ts');
  assert.deepEqual(L.readRel('ab ba c').names, ['a', 'b', 'c']);
  for (const bad of ['', 'abc', 'ab ab', 'ab cd ef gh']) assert.throws(() => L.readRel(bad), (e) => /[a-z]/.test(e.message), bad);
  assert.throws(() => L.readBlocks('ab|bc'));
});
