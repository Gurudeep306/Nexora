'use strict';
// Nexora Motion strings: for every value a student can set, what the figure says is
// checked against brute force written straight from the definition.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const dir = path.join(__dirname, '..', 'client', 'src', 'motion', 'strings');
const load = (f) => import(pathToFileURL(path.join(dir, f)).href);

function words(alphabet, max) {
  const out = [''];
  for (let layer = [''], n = 0; n < max; n++) out.push(...(layer = layer.flatMap((w) => alphabet.map((c) => w + c))));
  return out;
}
/** L* up to a length, by joining until nothing is new. */
function star(pieces, max) {
  const all = new Set(['']);
  for (let next = ['']; next.length; ) {
    next = next.flatMap((w) => pieces.map((p) => w + p)).filter((w) => w.length <= max && !all.has(w));
    next.forEach((w) => all.add(w));
  }
  return all;
}
const pieceSets = () => {
  const p = words(['a', 'b'], 3).slice(1);
  const out = p.map((x) => [x]);
  p.forEach((x, i) => p.slice(i + 1).forEach((y, j) => { out.push([x, y]); p.slice(i + j + 2).forEach((z) => out.push([x, y, z])); }));
  return out;
};
const sayable = (frames) => {
  for (const f of frames) {
    assert.ok(f.title.length <= 60, f.title);
    assert.ok((f.text ?? '').length <= 260 && !/—|undefined|NaN/.test(f.title + f.text), f.text);
  }
};

test('substrings, prefixes and suffixes: every string of up to 6 symbols', async () => {
  const { partsFrames } = await load('frames.ts');
  for (const w of [...words(['a', 'b'], 6).slice(1), 'gate', 'abcdef', 'abcabc']) {
    const real = { substrings: new Set(['']), prefixes: new Set(['']), suffixes: new Set(['']) };
    for (let i = 0; i <= w.length; i++) for (let j = i; j <= w.length; j++) real.substrings.add(w.slice(i, j));
    for (let i = 0; i <= w.length; i++) { real.prefixes.add(w.slice(0, i)); real.suffixes.add(w.slice(i)); }
    for (const part of Object.keys(real)) {
      const frames = partsFrames(w, part);
      sayable(frames);
      const last = frames.at(-1);
      const kept = last.pic.rows.flatMap((r) => r.chips).filter((c) => !c.again).map((c) => c.s);
      assert.deepEqual([...kept, ''].sort(), [...real[part]].sort(), `${part} of ${w}`);
      assert.match(last.title, new RegExp(`: ${real[part].size} different`));
      assert.ok(frames.length <= 9);
    }
  }
});

test('a product keeps every string once, and says ∅ when a side is empty', async () => {
  const { joinFrames } = await load('frames.ts');
  const sets = [[], [''], ['a'], ['', 'a'], ['a', 'ab'], ['', 'b'], ['', 'a', 'aa', 'aaa'], ['a', 'b', 'ab', 'ba']];
  for (const a of sets) for (const b of sets) {
    const real = new Set();
    for (const x of a) for (const y of b) real.add(x + y);
    const frames = joinFrames(a, b);
    sayable(frames);
    assert.deepEqual([...frames.at(-1).pic.result].sort(), [...real].sort());
    if (real.size) assert.match(frames.at(-1).title, new RegExp(`^${real.size} string`));
    else assert.equal(frames.at(-1).result, 'The product is ∅.');
  }
});

test('cutting: the verdict is right for every set of up to 3 pieces, and every step is a real cut', async () => {
  const { cut, inStar } = await load('rules.ts');
  const { cutFrames } = await load('frames.ts');
  const inputs = words(['a', 'b'], 7).slice(1);
  for (const pieces of pieceSets()) {
    const real = star(pieces, 7);
    for (const w of inputs) {
      const { ok, moves, laid } = cut(w, pieces);
      assert.equal(ok, real.has(w), `${w} with ${pieces}`);
      assert.equal(inStar(w, pieces), real.has(w));
      if (ok) assert.equal(laid.join(''), w);
      const stuck = moves.filter((m) => m.kind === 'stuck').map((m) => m.at);
      assert.equal(new Set(stuck).size, stuck.length, 'a dead place is tried once');
      for (const m of moves) assert.ok(w.startsWith(m.laid.join('')));
    }
  }
  for (const pieces of [['a', 'ab', 'ba'], ['aa', 'ab', 'baa'], ['a', 'aa', 'aaa', 'aaaa']]) for (const w of inputs) sayable(cutFrames(w, pieces));
});

test('powers: the order said is the real one for every language a student can set', async () => {
  const { orderOf, powerRows } = await load('rules.ts');
  const { powersFrames, LINE } = await load('frames.ts');
  for (const eps of [true, false]) for (const first of [1, 2]) for (const every of [0, 1, 2, 3, 4]) {
    const l = { eps, first, every };
    const max = 60;
    const L = [...Array(max + 1).keys()].filter((n) => (eps && n === 0) || (every ? n >= first && (n - first) % every === 0 : n === first));
    const rows = [new Set([0])];
    for (let k = 1; k <= 12; k++) rows.push(new Set([...rows[k - 1]].flatMap((x) => L.map((y) => x + y)).filter((n) => n <= max)));
    const same = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
    const k = rows.findIndex((r, i) => i < 12 && same(r, rows[i + 1]));
    assert.equal(orderOf(l), k < 0 ? null : k, JSON.stringify(l));
    powerRows(l, LINE, 6).forEach((row, i) => row.forEach((on, n) => assert.equal(on, rows[i].has(n))));
    const frames = powersFrames(l);
    sayable(frames);
    // What makes a new power different must be visible on the line that is drawn.
    const drawn = frames.at(-1).pic.rows;
    drawn.slice(1).forEach((r, i) => assert.equal(r.on.join() === drawn[i].on.join(), k === i, `${JSON.stringify(l)} L^${i + 1}`));
    assert.ok(frames.length <= 9);
  }
});

test('the languages to read keep exactly the strings their words say', async () => {
  const { READINGS, layer } = await load('rules.ts');
  const { languageFrames } = await load('frames.ts');
  const n = (w, c) => w.split(c).length - 1;
  const real = {
    equal: (w) => w === 'a'.repeat(w.length / 2) + 'b'.repeat(w.length / 2) && w.length % 2 === 0,
    free: (w) => !w.includes('ba'),
    same: (w) => n(w, 'a') === n(w, 'b'),
    twice: (w) => words(['a', 'b'], 4).some((x) => x + x === w),
    mirror: (w) => [...w].every((c, i) => c === w[w.length - 1 - i]),
  };
  assert.deepEqual(Object.keys(READINGS), Object.keys(real));
  for (const k of Object.keys(real)) {
    for (const w of words(['a', 'b'], 8)) assert.equal(READINGS[k].has(w), real[k](w), `${k}: ${w}`);
    const kept = words(['a', 'b'], 4).filter(real[k]).length;
    assert.match(languageFrames(k).at(-1).text, new RegExp(`it keeps ${kept}\\.`));
    sayable(languageFrames(k));
  }
  assert.equal(layer(4).length, 16);
});

test('make it yourself: a wrong set is answered with the shortest string it gets wrong', async () => {
  const { starDifference, spare } = await load('rules.ts');
  const want = ['a', 'ab'];
  const target = star(want, 8);
  for (const mine of pieceSets()) {
    const got = star(mine, 8);
    const wrong = words(['a', 'b'], 8).filter((w) => got.has(w) !== target.has(w));
    const said = starDifference(mine, want);
    if (!said) assert.deepEqual(wrong, [], `${mine}`);
    else {
      assert.equal(said.word.length, wrong[0].length, `${mine}`);
      assert.equal(got.has(said.word), said.mine);
      assert.notEqual(got.has(said.word), target.has(said.word));
    }
    for (const p of spare(mine)) assert.ok(star(mine.filter((x) => x !== p), 3).has(p));
  }
});

test('what a student types is read as a set, and a bad figure is refused', async () => {
  const { readSet } = await load('rules.ts');
  const { stringsSpecProblems } = await load('spec.ts');
  assert.deepEqual(readSet('{ab, a, ε, a}', 4, 3, true), ['', 'a', 'ab']);
  assert.deepEqual(readSet('∅', 4, 3, true), []);
  for (const [t, special] of [['', false], ['a, ε', false], ['a, b, c, d, e', true], ['aaaa', true], ['a+b', true]]) assert.equal(typeof readSet(t, 4, 3, special), 'string', t);
  const folder = path.join(__dirname, '..', 'content', 'gate-notes', 'toc', 'strings');
  for (const f of fs.readdirSync(folder)) assert.deepEqual(stringsSpecProblems(JSON.parse(fs.readFileSync(path.join(folder, f), 'utf8'))), [], f);
  const bad = [{ kind: 'x' }, { kind: 'parts', title: 'T', word: 'toolong' }, { kind: 'cut', title: 'T', pieces: [''], tries: ['a'] }, { kind: 'powers', title: 'T', lengths: { first: 5, every: 1, eps: true } }, { kind: 'make', title: 'T', ask: 'Q', want: ['a', 'aa'] }, { kind: 'dials', title: 'T', i: 9, j: 0 }, { kind: 'join', title: 'T', a: ['a', 'a'], b: [] }, { kind: 'language', title: 'T', reading: 'nope' }, { kind: 'parts', word: 'ab' }, { kind: 'parts', title: 'T', word: 'ab', extra: 1 }];
  for (const s of bad) assert.ok(stringsSpecProblems(s).length, JSON.stringify(s));
});
