'use strict';
// Nexora Motion decide: the undecidability figures. The rules are compared with
// brute force, and every step of every case a student can pick is checked for
// length and for a tidy board at phone and desktop width.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const dir = path.join(__dirname, '..', 'client', 'src', 'motion', 'decide');
const load = (f) => import(pathToFileURL(path.join(dir, f)).href);
const machines = path.join(__dirname, '..', 'content', 'gate-notes', 'toc', 'machines');
const files = fs.readdirSync(machines).map((f) => [f, JSON.parse(fs.readFileSync(path.join(machines, f), 'utf8'))]).filter(([, s]) => s.kind === 'decide');
// 238 px is what a folded example leaves on a 360 px phone.
const WIDTHS = [238, 246, 254, 264, 292, 328, 400, 479, 480, 560, 640];

const subsets = (all) => Array.from({ length: 2 ** all.length - 1 }, (_, i) => all.filter((_, j) => ((i + 1) >> j) & 1));

/** Every scene with every value its controls can give. */
async function cases() {
  const S = await load('scenes.ts');
  const { FACTS } = await load('rules.ts');
  const out = [['diagonal', S.diagonalFrames()]];
  for (const e of [[4, 108, 8], [36, 0, 8], [5, 8, 0], [0, 0, 0], [0, 0, 4], [1, 0, 0], [4, 0, 0], [8, 9, 999], [997, 4, 4], [900, 0, 0], [180, 4, 4], [999, 999, 999], [512, 4, 1], [100, 100, 100], [54, 540, 108]]) out.push([`code ${e}`, S.codeFrames(e)]);
  for (let n = 0; n <= 999; n += 7) out.push([`code ${n}`, S.codeFrames([4, n, n])]);
  for (const a of ['halts', 'loops']) {
    for (const mode of ['copy', 'print']) out.push([`halt ${a} ${mode}`, S.haltFrames(a, mode)]);
    out.push([`halt ${a}`, S.haltFrames(a)], [`assemble ${a}`, S.assembleFrames(a)]);
    for (let n = 1; n <= 6; n++) out.push([`turns ${a} ${n}`, S.turnFrames(a, n)]);
  }
  for (const on of subsets(S.FEATURES.map((f) => f.id))) out.push([`features ${on}`, S.featureFrames(on)]);
  for (const f of FACTS) out.push([`reduce ${f}`, S.reduceFrames(f)]);
  for (const r of Object.keys(S.ENTER)) out.push([`enter ${r}`, S.enterFrames(r)]);
  for (let a = 0; a <= S.PAIR_MAX; a++) for (let b = 0; a + b <= S.PAIR_MAX; b++) out.push([`pairs ${a} ${b}`, S.pairFrames(a, b)]);
  for (const w of S.BLANK_WORDS) out.push([`blank ${w}`, S.blankFrames(w)]);
  for (const p of S.PROPERTIES) out.push([`sort ${p.id}`, S.sortFrames(p.id)]);
  for (const m of Object.keys(S.LIMITED)) for (let k = 1; k <= S.LIMIT_MAX; k++) out.push([`limit ${m} ${k}`, S.limitFrames(m, k)]);
  const { framesOf } = await load('spec.ts');
  for (const [f, s] of files) if (s.scene) for (let i = 0; i < (s.sets ?? s.orders ?? [0]).length; i++) out.push([`${f} ${i}`, framesOf(s, i)]);
  return out;
}

test('every step of every case is short enough and its board is tidy at every width', async () => {
  const { stepProblems } = await load('spec.ts');
  const { boardProblems } = await load('board.ts');
  const bad = new Map();
  const all = await cases();
  for (const [name, frames] of all) {
    const p = stepProblems(frames);
    for (const w of WIDTHS) for (const f of frames) for (const x of boardProblems(f.draw(w), w)) p.push(`${w} px, “${f.title}”: ${x}`);
    if (p.length) bad.set(name, [...new Set(p)].slice(0, 4));
  }
  assert.deepEqual([...bad].slice(0, 14), [], JSON.stringify([...bad], null, 1).slice(0, 5000));
  assert.ok(all.length > 300);
});

test('the figure files are accepted, and bad ones are refused', async () => {
  const { decideProblems } = await load('spec.ts');
  assert.ok(files.length >= 19);
  for (const [f, s] of files) assert.deepEqual(decideProblems(s), [], f);
  const ok = { kind: 'decide', title: 'T', scene: 'halt', says: 'halts' };
  assert.deepEqual(decideProblems(ok), []);
  for (const wrong of [
    null, { ...ok, title: '' }, { ...ok, says: 'maybe' }, { ...ok, extra: 1 }, { ...ok, scene: 'nope' }, { ...ok, make: 'judge' }, { kind: 'decide', title: 'T' },
    { kind: 'decide', title: 'T', make: 'judge' }, { kind: 'decide', title: 'T', ask: 'a', make: 'lay', tiles: [['a', 'b'], ['b', 'a']] },
    { kind: 'decide', title: 'T', scene: 'limit', m: 'one', k: 9 }, { kind: 'decide', title: 'T', scene: 'table', cols: ['a', 'b'], rows: [{ q: 'q', cells: [true], say: 's' }] },
  ]) assert.notDeepEqual(decideProblems(wrong), []);
});

test('shortlex and the diagonal', async () => {
  const { shortlex, diagonal } = await load('rules.ts');
  assert.deepEqual(shortlex(['a', 'b'], 7), ['', 'a', 'b', 'aa', 'ab', 'ba', 'bb']);
  for (let m = 0; m < 512; m++) {
    const rows = [0, 1, 2].map((i) => [0, 1, 2].map((j) => !!((m >> (3 * i + j)) & 1)));
    const d = diagonal(rows);
    for (const r of rows) assert.notDeepEqual(r, d);
  }
});

test('decoding a number undoes the code, and refuses every other number', async () => {
  const { decodeWord, PRIMES } = await load('rules.ts');
  const { CODE } = await load('scenes.ts');
  const codes = new Map();
  let layer = [''];
  for (let n = 1; n <= 4; n++) {
    layer = layer.flatMap((w) => Object.keys(CODE).map((c) => w + c));
    for (const w of layer) codes.set([...w].reduce((p, c, i) => p * PRIMES[i] ** CODE[c], 1), w);
  }
  for (let n = 0; n <= 999; n++) {
    const d = decodeWord(n, CODE);
    assert.equal(d.ok ? d.word : undefined, codes.get(n), String(n));
  }
});

test('a step limit: longer inputs behave like their first k symbols', async () => {
  const { lasts, runTM, shortlex } = await load('rules.ts');
  const { LIMITED } = await load('scenes.ts');
  for (const { machine } of Object.values(LIMITED))
    for (let k = 1; k <= 3; k++)
      for (const w of shortlex(['0', '1'], 127)) assert.equal(lasts(machine, w, k), lasts(machine, w.slice(0, k), k));
  assert.deepEqual(runTM(LIMITED.one.machine, '001', 9), { ...runTM(LIMITED.one.machine, '001', 9), halted: true });
  assert.equal(lasts(LIMITED.one.machine, '01', 1), true);
  assert.equal(lasts(LIMITED.one.machine, '01', 2), false);
});

// Finite worlds: a problem is "easy" or not; A ≤ B means B easy gives A easy.
test('a reduction gives exactly the conclusions that hold in every case', async () => {
  const { FACTS, conclude } = await load('rules.ts');
  const kinds = ['decidable', 'RE', 'not RE']; // of growing difficulty, for the purpose of ≤
  const is = (k, words) => ({ decidable: k === 'decidable', undecidable: k !== 'decidable', RE: k !== 'not RE', 'not RE': k === 'not RE' })[words];
  const worlds = kinds.flatMap((a, i) => kinds.filter((_, j) => j >= i).map((b) => ({ A: a, B: b })));
  for (const f of FACTS) {
    const side = f[0], words = f.slice(2), other = side === 'A' ? 'B' : 'A';
    const left = worlds.filter((w) => is(w[side], words));
    const sure = ['decidable', 'undecidable', 'RE', 'not RE'].filter((x) => left.every((w) => is(w[other], x)));
    const { gives } = conclude(f);
    if (gives) assert.ok(sure.includes(gives.slice(2)), f);
    else assert.deepEqual(sure, [], f);
  }
});

test('the parts of N: the check accepts exactly the right orders', async () => {
  const { wrongCase, PARTS } = await load('rules.ts');
  const p = Object.keys(PARTS);
  const orders = [1, 2, 3].flatMap((n) => Array.from({ length: p.length ** n }, (_, i) => Array.from({ length: n }, (_, j) => p[Math.floor(i / p.length ** j) % p.length])));
  // Right: M is run on w before the first accept, nothing before it rejects or runs M on x.
  const right = (o) => {
    const at = o.indexOf('accept');
    return at >= 0 && o.slice(0, at).includes('runw') && !o.slice(0, at).some((x) => x === 'reject' || x === 'runx');
  };
  for (const o of orders) assert.equal(wrongCase(o) === null, right(o), o.join());
});

test('dominoes: the search agrees with trying every order, and the stories are true', async () => {
  const { findMatch, rowsOf, agrees } = await load('rules.ts');
  const all = (n, k) => Array.from({ length: n ** k }, (_, i) => Array.from({ length: k }, (_, j) => Math.floor(i / n ** j) % n));
  const sets = files.flatMap(([, s]) => (s.sets ? s.sets.map((t) => t.tiles) : s.tiles ? [s.tiles] : []));
  sets.push([['a', 'b'], ['b', 'a']], [['aa', 'a'], ['b', 'ab']], [['a', 'ab'], ['ba', 'a'], ['b', 'bb']]);
  for (const t of sets) {
    const m = findMatch(t, 6);
    let first = null;
    for (let k = 1; k <= 6 && !first; k++) first = all(t.length, k).find((q) => { const [a, b] = rowsOf(t, q); return a === b; }) ?? null;
    assert.equal(m?.length, first?.length, JSON.stringify(t));
    if (m) assert.equal(...rowsOf(t, m));
  }
  const { sets: shown } = files.find(([f]) => f === 'toc-10-dominoes.json')[1];
  assert.ok(agrees(rowsOf(shown[0].tiles, shown[0].seq)) && agrees(rowsOf(shown[1].tiles, shown[1].seq)));
  assert.ok(shown[1].tiles.every(([a, b]) => a.length > b.length), 'the reason given in the figure');
  const lay = files.find(([f]) => f === 'toc-10-try-dominoes.json')[1];
  assert.equal(lay.tiles.filter((_, i) => agrees(rowsOf(lay.tiles, [i]))).length, 1, 'only one tile can come first');
});

test('pairs: the number of a pair is its place in the list by sum', async () => {
  const { pairNumber } = await load('rules.ts');
  let k = 0;
  for (let d = 0; d < 40; d++) for (let a = 0; a <= d; a++) assert.equal(pairNumber(a, d - a), k++);
});
