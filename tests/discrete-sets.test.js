'use strict';
// Discrete Mathematics chapter 3: what the figures of sets, proofs and countable sets say is worked out again
// here by listing, and in Python with real sets, for everything a reader can set.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', f)).href);
const show = async (name, data, input) => (await load('discrete/spec.ts')).viewOf(`sets/${name}`).make(data, input).frames.map((f) => f.note);
const last = (notes) => notes[notes.length - 1];
const python = (code, input) => {
  const r = spawnSync('python3', ['-B', '-c', code], { cwd: root, input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};

test('element and subset agree with real sets in Python on 400 nested sets', async () => {
  const { readThing, isIn, isPart, write } = await load('discrete/sets/nested.ts');
  let seed = 11;
  const next = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const thing = (deep) => (deep === 0 || next(3) === 0 ? ['1', '2', '∅'][next(3)] : `{${Array.from({ length: next(4) }, () => thing(deep - 1)).join(', ')}}`);
  const cases = Array.from({ length: 400 }, () => [`{${Array.from({ length: 1 + next(3) }, () => thing(2)).join(', ')}}`, thing(2)]);
  const want = python(
    `
import json, sys
def read(t):
    v = eval(t.replace("{", "S(").replace("}", ")").replace("∅", "S()"), {"S": lambda *x: frozenset(x)})
    return v
out = []
for s, x in json.load(sys.stdin):
    s, x = read(s), read(x)
    out.append([x in s, isinstance(x, frozenset) and x <= s])
print(json.dumps(out))`,
    cases,
  );
  cases.forEach(([s, x], i) => assert.deepEqual([isIn(readThing(x), readThing(s)), isPart(readThing(x), readThing(s))], want[i], `${x} against ${s}`));
  assert.equal(write(readThing('{1,{2,∅}}')), '{1, {2, ∅}}');
  for (const bad of ['{1', '1}', '{1,,2}', '']) assert.throws(() => readThing(bad), bad);
});

test('the pairs of subsets: the last step is the listed count for every condition', async () => {
  const conditions = { sub: (a, b) => !(a & ~b), proper: (a, b) => !(a & ~b) && a !== b, apart: (a, b) => !(a & b), cover: (a, b, all) => (a | b) === all, meet: (a, b) => [1, 2, 4, 8, 16].includes(a & b), any: () => true };
  for (const [rule, ok] of Object.entries(conditions))
    for (let n = 1; n <= 5; n++) {
      let count = 0;
      for (let a = 0; a < 1 << n; a++) for (let b = 0; b < 1 << n; b++) count += ok(a, b, (1 << n) - 1) ? 1 : 0;
      const notes = await show('pairs', { rules: Object.keys(conditions), n: 3 }, { rule, n: `${n}` });
      assert.match(last(notes).title, new RegExp(`= ${count}$`), `${rule}, ${n}`);
    }
});

test('the power set doubles, and half of the subsets have even size', async () => {
  for (const [s, n] of [['', 0], ['a', 1], ['a b', 2], ['a b c', 3], ['a b c d', 4]]) assert.match(last(await show('power', { tries: [s] }, { s })).title, new RegExp(`= ${2 ** n} subset`));
  for (let n = 1; n <= 4; n++) assert.match(last(await show('toggle', { n }, { n: `${n}` })).title, new RegExp(`^${2 ** (n - 1)} of even size, ${2 ** (n - 1)} of odd size`));
});

test('X = Y, X ⊆ Y or neither: the verdict agrees with all fillings of the regions', async () => {
  const js = (e) => e.replace(/([ABC])'/g, '(U & ~$1)').replace(/−/g, '&~').replace(/∪/g, '|').replace(/∩/g, '&').replace(/⊕/g, '^');
  const run = (e, [A, B, C, U]) => new Function('A', 'B', 'C', 'U', `return ${js(e)}`)(A, B, C, U);
  const one = [0, 1, 2, 3, 4, 5, 6, 7].map((r) => [r & 1 ? 1 : 0, r & 2 ? 1 : 0, r & 4 ? 1 : 0, 1]);
  for (const [l, r] of [['(A − B) − C', 'A − (B − C)'], ['A ∩ (B ⊕ C)', '(A ∩ B) ⊕ (A ∩ C)'], ['(A ∪ B) − C', 'A ∪ (B − C)'], ['A − B', 'B − A'], ['A ∪ (B ⊕ C)', '(A ∪ B) ⊕ (A ∪ C)'], ['A − (B ∪ C)', '(A − B) ∩ (A − C)'], ['(A ∪ C) − B', '(A − B) ∪ (C − B)'], ['A ∩ (B ∪ C)', '(A ∩ B) ∪ C']]) {
    const end = last(await show('equal', { tries: [] }, { e: `${l} = ${r}` }));
    const onlyX = one.some((w) => run(l, w) && !run(r, w));
    const onlyY = one.some((w) => run(r, w) && !run(l, w));
    if (!onlyX && !onlyY) assert.match(end.title, /X = Y$/, l);
    else assert.match(end.text, onlyX && onlyY ? /neither side contains the other/ : onlyX ? /Here Y ⊆ X holds/ : /Here X ⊆ Y holds/, l);
  }
});

test('claims about all subsets are decided as by listing all pairs', async () => {
  const { readClaim, holds } = await load('discrete/sets/regions.ts');
  const size = (x) => [0, 1, 2].filter((i) => (x >> i) & 1).length;
  const claims = {
    "|X| = |X'|": (x) => size(x) === size(7 & ~x),
    'X − Y = Y − X': (x, y) => (x & ~y) === (y & ~x),
    'X ⊆ X ∪ Y': () => true,
    '|X ∪ Y| = |X| + |Y|': (x, y) => size(x | y) === size(x) + size(y),
    '|X − Y| = |X| − |Y|': (x, y) => size(x & ~y) === size(x) - size(y),
    '|X ⊕ Y| ≤ |X ∪ Y|': (x, y) => size(x ^ y) <= size(x | y),
  };
  for (const [text, ok] of Object.entries(claims)) {
    const c = readClaim(text);
    let all = true;
    let some = false;
    for (let x = 0; x < 8; x++)
      for (let y = 0; y < 8; y++) {
        assert.equal(holds(c, x, y, 3), ok(x, y), `${text}: ${x}, ${y}`);
        if (ok(x, y)) some = true;
        else all = false;
      }
    assert.equal(/breaks it/.test(last(await show('claims', { tries: [], ways: ['all', 'some'] }, { c: text, way: 'all' })).title), !all, text);
    assert.equal(/works/.test(last(await show('claims', { tries: [], ways: ['all', 'some'] }, { c: text, way: 'some' })).title), some, text);
  }
  assert.throws(() => readClaim('|X| ⊆ |Y|'));
  assert.throws(() => readClaim('X = |Y|'));
});

test('rows of bits, gcd and lcm, and the number of a finite set', async () => {
  for (const [a, b] of [['110010', '011011'], ['1111', '0101'], ['1011', '0000']])
    for (const [op, f] of [['⊕', (x, y) => x !== y], ['∩', (x, y) => x && y], ['∪', (x, y) => x || y], ['−', (x, y) => x && !y]]) {
      const kept = [...a].flatMap((_, i) => (f(a[i] === '1', b[i] === '1') ? [i] : []));
      const end = last(await show('bits', { tries: [], ops: [op] }, { w: `${a} ${b}`, op })).title;
      assert.ok(end.endsWith(kept.length ? `= {${kept.join(', ')}}` : '= ∅'), `${a} ${op} ${b}: ${end}`);
    }
  const { primes } = await load('discrete/sets/proofs.ts');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  for (let k = 2; k < 400; k++) {
    const ps = primes(k);
    assert.equal(ps.reduce((a, b) => a * b, 1), k);
    assert.ok(ps.every((p) => ![2, 3, 5, 7, 11, 13, 17, 19].some((q) => q < p && p % q === 0)));
  }
  for (const [a, b] of [[12, 18], [8, 12], [20, 50], [9, 10], [4, 24], [36, 60]]) assert.equal(last(await show('towers', { tries: [] }, { w: `${a} ${b}` })).title, `gcd = ${gcd(a, b)}, lcm = ${(a * b) / gcd(a, b)}`);
  for (const s of [[], [0], [1, 4], [0, 2, 3], [0, 1, 2, 3, 4]]) assert.ok(last(await show('code', { tries: [] }, { s: s.join(' ') })).title.endsWith(` ${s.reduce((t, x) => t + 2 ** x, 0)}`));
});

test('the walk numbers every pair once, and the changed diagonal is in no row', async () => {
  const { walkOrder } = await load('discrete/sets/countable.ts');
  const order = walkOrder(12).flat();
  assert.equal(new Set(order.map(String)).size, order.length);
  order.forEach(([i, j], k) => assert.equal(k, ((i + j) * (i + j + 1)) / 2 + j));
  for (const w of ['0110 1010 1110 0001', '111 000 101', '00000 11111 01010 10101 00111']) {
    const rows = w.split(' ');
    const row = last(await show('flip', { tries: [] }, { w })).title.slice(0, rows.length);
    rows.forEach((r, i) => assert.notEqual(row[i], r[i]));
  }
});

test('an endless supply: some set never gets full exactly when one is infinite', async () => {
  for (const w of ['3 ∞ 2', '2 3 1', '∞ 0 ∞', '0 0 1', '4 4 4']) {
    const end = last(await show('pour', { tries: [] }, { w })).title;
    if (w.includes('∞')) assert.match(end, /never gets? full/);
    else assert.match(end, new RegExp(`^${w.split(' ').reduce((a, b) => a + Number(b), 0)} places? in all`));
  }
});
