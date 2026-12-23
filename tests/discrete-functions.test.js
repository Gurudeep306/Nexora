'use strict';
// Discrete Mathematics chapter 5: one-one, onto, composition, images and every count, worked out again here
// by listing all functions, for everything a reader can set.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', f)).href);
const show = async (name, data, input) => (await load('discrete/spec.ts')).viewOf(`functions/${name}`).make(data, input).frames.map((f) => f.note);
const last = (notes) => notes[notes.length - 1];
/** All functions from m inputs to n targets, as rows of values 1 … n. */
const all = (m, n) => (m === 0 ? [[]] : all(m - 1, n).flatMap((w) => Array.from({ length: n }, (_, i) => [...w, i + 1])));
const oneOne = (w) => new Set(w).size === w.length;
const onto = (w, n) => new Set(w).size === n;
const text = (w, from, to) => `${w.map((y, x) => `${from[x]}${to[y - 1]}`).join(' ')} | ${to.join(' ')}`;

test('where the arrows land: one-one and onto for every function between small sets', async () => {
  for (const m of [1, 2, 3])
    for (const n of [1, 2, 3])
      for (const w of all(m, n)) {
        const f = text(w, 'abc', ['1', '2', '3'].slice(0, n));
        const end = last(await show('land', { tries: [f] }, { f })).title;
        const want = oneOne(w) ? (onto(w, n) ? /^Both: a bijection/ : /^One-one, not onto/) : onto(w, n) ? /^Onto, not one-one/ : /^Neither/;
        assert.match(end, want, f);
        const turned = last(await show('turn', { tries: [f] }, { f }));
        assert.equal(/Every target has one arrow/.test(turned.title), oneOne(w) && onto(w, n), f);
      }
});

test('two arrows in a row: the three verdicts for every f and g', async () => {
  for (const [a, b, c] of [[2, 3, 2], [2, 2, 2], [3, 2, 2], [2, 3, 3]])
    for (const f of all(a, b))
      for (const g of all(b, c)) {
        const w = `${f.map((y, i) => `${'abc'[i]}${y}`).join(' ')} | ${g.map((z, i) => `${i + 1}${'xyz'[z - 1]}`).join(' ')} | ${[...'xyz'].slice(0, c).join(' ')}`;
        const notes = await show('two', { tries: [w] }, { w });
        const say = (v, n) => `${oneOne(v) ? 'one-one' : 'not one-one'}, ${onto(v, n) ? 'onto' : 'not onto'}`;
        const trip = f.map((y) => g[y - 1]);
        for (const line of [`first function: ${say(f, b)}`, `second function: ${say(g, c)}`, `g ∘ f: ${say(trip, c)}`]) assert.ok(notes.some((x) => x.title.includes(line)), `${w}: ${line}`);
      }
});

test('images and preimages of two sets, forward and back', async () => {
  const f = { a: '1', b: '2', c: '2', d: '3' };
  const data = { f: 'a1 b2 c2 d3 | 1 2 3 4', sets: [] };
  const write = (xs) => (xs.length ? `{${[...new Set(xs)].sort().join(', ')}}` : '∅');
  const img = (E) => E.map((x) => f[x]);
  const pre = (D) => Object.keys(f).filter((x) => D.includes(f[x]));
  for (const [way, go, names, sets] of [['image', img, 'f', [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d'], ['a', 'c', 'd']]], ['preimage', pre, 'f⁻¹', [['1', '2'], ['2', '3'], ['3', '4'], ['4'], ['1', '4']]]])
    for (const E of sets)
      for (const F of sets) {
        const titles = (await show('images', { ...data, way }, { s: `${E.join(' ')} | ${F.join(' ')}` })).map((x) => x.title);
        assert.ok(titles.includes(`${names}(E) = ${write(go(E))}`), titles.join('; '));
        assert.ok(titles.includes(`${names}(E ∩ F) = ${write(go(E.filter((x) => F.includes(x))))}`), titles.join('; '));
        const both = go(E).filter((y) => go(F).includes(y));
        assert.equal(/: larger$/.test(titles.at(-1)), write(both) !== write(go(E.filter((x) => F.includes(x)))));
      }
});

test('steps on a clock are a bijection exactly when gcd(a, n) = 1', async () => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  for (let n = 2; n <= 7; n++)
    for (let a = 1; a <= 6; a++)
      for (let b = 0; b <= 6; b++) {
        const w = Array.from({ length: n }, (_, x) => ((a * x + b) % n) + 1);
        const end = last(await show('mod', { n: 6, a: 5, b: 2 }, { n: `${n}`, a: `${a}`, b: `${b}` })).title;
        assert.equal(/a bijection$/.test(end), oneOne(w) && onto(w, n), `${a}x + ${b} mod ${n}`);
        assert.equal(gcd(a, n) === 1, oneOne(w));
      }
});

test('the inverse of a pair of equations gives the old pair back', async () => {
  for (const w of ['2 1 1 1', '1 0 3 1', '3 1 1 -1', '3 2 1 1', '0 1 1 0', '2 3 1 1', '1 2 2 4', '2 2 1 1']) {
    const [a, b, c, d] = w.split(' ').map(Number);
    const end = last(await show('solve', { tries: [] }, { w }));
    const n = (x) => `${x}`.replace('-', '−');
    if (a * d === b * c) assert.match(end.text, /no inverse/);
    else assert.equal(end.title, `Check: (3, 1) → (${n(3 * a + b)}, ${n(3 * c + d)}) → (3, 1)`);
  }
});

test('tied numbers: the groups agree with joining every pair the rules tie', async () => {
  const { tiedGroups } = await load('discrete/functions/single.ts');
  for (const k of [1, 3, 5, 7, 9, 11, 13, 15]) {
    const up = Array.from({ length: 60 * k }, (_, i) => i);
    const root = (x) => (up[x] === x ? x : root(up[x]));
    for (let n = 1; n < 59 * k; n++) up[root(n)] = root(n % 2 ? n + k : n / 2);
    const groups = new Set(Array.from({ length: 3 * k }, (_, i) => root(i + 1)));
    assert.equal(tiedGroups(k).length, groups.size, `k = ${k}`);
    for (const g of tiedGroups(k)) assert.equal(new Set(g.map(root)).size, 1);
  }
  for (const [n, a, b] of [[23, 1, 3], [7, 0, 3], [12, 6, 0], [39, 2, 3]]) assert.equal(last(await show('split', { tries: [] }, { n: `${n}` })).title, `h(${a}, ${b}) = ${2 * a + 1} · ${2 ** b} − 1 = ${n}`);
});

test('every count is the number of listed functions', async () => {
  const { KINDS, ontoCount } = await load('discrete/functions/count.ts');
  const ok = { all: () => true, one: oneOne, onto, up: (w) => w.every((x, i) => !i || w[i - 1] < x), level: (w) => w.every((x, i) => !i || w[i - 1] <= x), uses: (w) => w.includes(1) };
  assert.deepEqual(Object.keys(KINDS).sort(), Object.keys(ok).sort());
  for (let m = 1; m <= 5; m++)
    for (let n = 1; n <= 4; n++) for (const k of Object.keys(ok)) assert.equal(KINDS[k].count(m, n), all(m, n).filter((w) => ok[k](w, n)).length, `${k}: ${m} to ${n}`);
  for (let m = 1; m <= 8; m++)
    for (let n = 2; n <= 4; n++) {
      const count = all(m, n).filter((w) => onto(w, n)).length;
      assert.equal(ontoCount(m, n), count);
      assert.equal(last(await show('miss', { m, n }, { m: `${m}`, n: `${n}` })).title, `Onto: ${count}`);
    }
});

test('sizes from the inside out', async () => {
  const { readSizes, sizeText } = await load('discrete/functions/count.ts');
  const size = (t) => sizeText(readSizes(t).at(-1).size);
  for (const [t, want] of [['(2 x 2 -> 2) -> 2', 65536], ['P(2 x 3)', 64], ['2 -> P(3)', 64], ['P(4) -> 4', '2^32'], ['3 -> (2 -> 2)', 64], ['3 -> 2 -> 2', 64], ['(3 x 2) -> 2', 64], ['P(P(3))', 256], ['P(P(2 x 2))', 65536], ['P(3) -> 3', 6561], ['5 x 4 x 3', 60], ['3 -> 5', 125], ['1 -> 7', 7], ['7 -> 1', 1]]) assert.equal(size(t), `${want}`, t);
  for (const bad of ['', '2 ->', '(2 x 3', '2 y 3', '5', '0 -> 2']) assert.throws(() => readSizes(bad), bad);
});
