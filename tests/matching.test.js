'use strict';
// Nexora Motion matching: the "context-free or not" figures tell the truth for
// every value a student can set, and every picture is clean on a phone.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const dir = path.join(__dirname, '..', 'client', 'src', 'motion', 'matching');
const load = (f) => import(pathToFileURL(path.join(dir, f)).href);

function* strings(alphabet, max) {
  let layer = [''];
  for (let n = 0; n <= max; n++) { yield* layer; layer = layer.flatMap((w) => [...alphabet].map((c) => w + c)); }
}
const last = (xs) => xs[xs.length - 1];
const subsets = (xs) => xs.reduce((acc, x) => [...acc, ...acc.map((s) => [...s, x])], [[]]);
const count = (w, c) => [...w].filter((x) => x === c).length;
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];

test('the counter accepts exactly the strings its condition describes', async () => {
  const { countFrames } = await load('frames.ts');
  const holds = { '=': (x) => x === 0, '≠': (x) => x !== 0, '>': (x) => x > 0, '<': (x) => x < 0 };
  for (const weights of [[1, -1, 1], [2, -1, 0], [1, 1, -1], [-2, 1, 2], [0, 0, 0]]) for (const op of ['=', '≠', '>', '<']) for (const w of strings('abc', 6)) {
    const want = /^a*b*c*$/.test(w) && holds[op](count(w, 'a') * weights[0] + count(w, 'b') * weights[1] + count(w, 'c') * weights[2]);
    assert.equal(last(countFrames({ syms: ['a', 'b', 'c'], weights, op }, w)).stamp.ok, want, `${weights} ${op} ${w}`);
  }
});

test('nested, crossing and three-way blocks are told apart as a stack would', async () => {
  const { shapeOf, isContextFree } = await load('rules.ts');
  const { pairFrames } = await load('frames.ts');
  // The other way round: a language of equal blocks is accepted by one stack exactly when, going left
  // to right, each closing block finds its partner on top and no partner is needed twice.
  const byStack = (pairs) => {
    const group = [0, 1, 2, 3];
    for (let k = 0; k < 4; k++) for (const [a, b] of pairs) group[a] = group[b] = Math.min(group[a], group[b]);
    if (group.some((g) => group.filter((x) => x === g).length > 2)) return false;
    const stack = [];
    for (const g of group) {
      if (group.filter((x) => x === g).length < 2) continue;
      if (!stack.includes(g)) stack.push(g);
      else if (last(stack) === g) stack.pop();
      else return false;
    }
    return true;
  };
  for (const pairs of subsets(PAIRS)) {
    assert.equal(isContextFree(shapeOf(4, pairs)), byStack(pairs), JSON.stringify(pairs));
    assert.equal(last(pairFrames(['a', 'b', 'c', 'd'], pairs)).stamp.ok, byStack(pairs));
  }
});

test('one stack never checks three counts: every choice accepts a wrong string, and says so', async () => {
  const { threeFrames } = await load('frames.ts');
  for (const [check, rule] of [['ab', (a, b) => a === b], ['bc', (_, b, c) => b === c], ['ac', (a, _, c) => a === c]]) {
    let fooled = 0;
    for (const w of strings('abc', 7)) {
      const [a, b, c] = ['a', 'b', 'c'].map((x) => count(w, x));
      const ordered = /^a*b*c*$/.test(w);
      const said = last(threeFrames(check, w)).stamp;
      const machine = ordered && rule(a, b, c);
      const inL = ordered && a === b && b === c;
      assert.equal(said.text, machine ? (inL ? 'Accepted' : 'Accepted by mistake') : 'Rejected', `${check} ${w}`);
      if (machine && !inL) fooled++;
    }
    assert.ok(fooled > 0);
  }
});

test('reverse and "not a copy" are decided correctly for every string', async () => {
  const { mirrorFrames } = await load('frames.ts');
  for (const w of strings('ab', 10)) {
    const h = w.length / 2;
    const reverse = w.length % 2 === 0 && [...w.slice(0, h)].reverse().join('') === w.slice(h);
    const copy = w.length % 2 === 0 && w.slice(0, h) === w.slice(h);
    assert.equal(last(mirrorFrames('reverse', w)).stamp.ok, reverse, w);
    const differ = mirrorFrames('differ', w);
    assert.equal(last(differ).stamp.ok, !copy, w);
    // The two pieces are odd and the marked symbols are their centres.
    const parts = last(differ).pic.parts;
    if (!copy && w.length % 2 === 0) {
      assert.equal(parts[1].to, w.length - 1);
      const mid = parts.map((p) => w[(p.from + p.to) / 2]);
      assert.ok(parts.every((p) => (p.to - p.from) % 2 === 0) && mid[0] !== mid[1], w);
      assert.deepEqual(last(differ).pic.cells.flatMap((c, i) => (c.tone === 'ink' ? [i] : [])), parts.map((p) => (p.from + p.to) / 2));
    }
  }
});

test('no step ever works for primes, squares and powers; a step of 3 works for 2, 5, 8, …', async () => {
  const { brokenStep, inSet } = await load('rules.ts');
  const isPrime = (n) => n > 1 && !Array.from({ length: n - 2 }, (_, i) => i + 2).some((d) => n % d === 0);
  for (let n = 0; n <= 120; n++) {
    assert.equal(inSet('primes', n), isPrime(n), n);
    assert.equal(inSet('squares', n), [...Array(12).keys()].some((k) => k * k === n), n);
    assert.equal(inSet('powers', n), [1, 2, 4, 8, 16, 32, 64].includes(n), n);
    assert.equal(inSet('steps', n), n >= 2 && (n - 2) % 3 === 0, n);
  }
  for (const set of ['primes', 'squares', 'powers']) for (let step = 1; step <= 8; step++) for (const from of [0, 20, 60]) assert.notEqual(brokenStep(set, step, from), null, `${set} ${step} from ${from}`);
  for (let step = 1; step <= 8; step++) assert.equal(brokenStep('steps', step) === null, step % 3 === 0);
});

test('the pumping game: no split of a non-context-free string survives, and aⁿbⁿ has one', async () => {
  const { PUMP, allSplits, killer, pumped, cut } = await load('rules.ts');
  const { tour, tourFrames, splitFrames } = await load('frames.ts');
  for (const l of Object.values(PUMP)) {
    assert.ok(l.has(l.word) && l.word.length >= l.p);
    const all = [...allSplits(l)];
    assert.equal(all.some((s) => killer(l, s) === null), l.contextFree, l.id);
    for (const s of all) {
      const [u, v, x, y, z] = cut(l.word, s);
      assert.equal(u + v + x + y + z, l.word);
      assert.ok((v + x + y).length <= l.p && v + y);
      const f = splitFrames(l, s);
      const i = killer(l, s);
      assert.equal(f[1].pic.cells.map((c) => c.ch).join(''), pumped(l.word, s, i ?? 2));
      assert.equal(new Set(f[1].pic.cells.map((c) => c.id)).size, f[1].pic.cells.length);
    }
    // Every window shown on the tour is legal, and repeating twice does what its sentence says.
    for (const s of tour(l)) assert.ok(all.some((t) => JSON.stringify(t) === JSON.stringify(s)), `${l.id} ${JSON.stringify(s)}`);
    if (!l.contextFree) for (const s of tour(l)) assert.notEqual(killer(l, s), null, l.id);
    assert.equal(last(tourFrames(l)).stamp.ok, l.contextFree);
  }
});

test('the pasted tree spells u vⁱ x yⁱ z', async () => {
  const { treeFrames } = await load('frames.ts');
  for (let i = 0; i <= 4; i++) assert.equal(last(treeFrames(i)).pic.tree.yield.join(''), `p${'a'.repeat(i)}c${'b'.repeat(i)}q`);
  for (let i = 0; i <= 4; i++) assert.equal(last(treeFrames(i, '[(x)]')).pic.tree.yield.join(''), `[${'('.repeat(i)}x${')'.repeat(i)}]`);
});

test('a PDA and a DFA in step decide the intersection and the difference', async () => {
  const { stepFrames } = await load('frames.ts');
  for (const w of strings('ab', 9)) {
    const n = count(w, 'a');
    const inL = w === 'a'.repeat(n) + 'b'.repeat(n);
    assert.equal(last(stepFrames('∩', w)).stamp.ok, inL && n % 2 === 0, w);
    assert.equal(last(stepFrames('−', w)).stamp.ok, inL && n % 2 === 1, w);
  }
});

test('the overlap of two conditions gets the right name', async () => {
  const { RELS, SET_OPS, relHas, combine, verdictOf } = await load('rules.ts');
  const { overlapFrames } = await load('frames.ts');
  const kind = (l, r, op) => verdictOf((i, j) => combine(op, relHas(l, i, j), relHas(r, i, j))).kind;
  // Worked out by hand.
  for (const [l, op, r, want] of [
    ['i=j', '∩', 'i≠j', 'empty'], ['i=j', '∪', 'i≠j', 'regular'], ['i≤j', '∩', 'i≥j', 'cfl'], ['i≤j', '∪', 'i≥j', 'regular'], ['i=j', '∩', 'i=2j', 'finite'], ['i=2j', '∩', 'j=2i', 'finite'],
    ['i=j', '∩', 'j≤2', 'finite'], ['i≥j', '∩', 'j≤2', 'regular'], ['i≠j', '∩', 'j≤2', 'regular'], ['i=j', '∩', 'i even', 'cfl'], ['i≤j', '−', 'i≠j', 'cfl'], ['i even', '∩', 'j≤2', 'regular'],
    ['i≤j', '∩', 'j≤2', 'finite'], ['i=j', '−', 'i≤j', 'empty'], ['i=2j', '∩', 'i even', 'cfl'],
  ]) assert.equal(kind(l, r, op), want, `${l} ${op} ${r}`);
  // Regular means a DFA: the number of different rows stops growing. Checked again, further out.
  const rows = (has, n) => new Set(Array.from({ length: n }, (_, i) => Array.from({ length: 3 * n }, (_, j) => +has(i, j)).join(''))).size;
  for (const l of RELS) for (const r of RELS) for (const op of SET_OPS) {
    const has = (i, j) => combine(op, relHas(l, i, j), relHas(r, i, j));
    const v = verdictOf(has);
    const grows = rows(has, 40) > rows(has, 20);
    assert.equal(v.kind === 'cfl', grows, `${l} ${op} ${r}`);
    const far = Array.from({ length: 60 }, (_, i) => Array.from({ length: 60 }, (_, j) => i + j > 12 && has(i, j))).flat().some(Boolean);
    assert.equal(v.kind === 'finite' || v.kind === 'empty', !far, `${l} ${op} ${r}`);
    const said = overlapFrames(l, r, op);
    assert.equal(said.length, 3);
  }
});

test('a prefix is saved by the shortest ending, or by none', async () => {
  const { ending } = await load('rules.ts');
  const { prefixFrames } = await load('frames.ts');
  const inL = { equal: (w) => w !== '' && count(w, 'a') === count(w, 'b'), blocks: (w) => w !== '' && w === 'a'.repeat(count(w, 'a')) + 'b'.repeat(count(w, 'a')) };
  const ends = [...strings('ab', 6)];
  for (const lang of ['equal', 'blocks']) for (const u of strings('ab', 6)) {
    const best = ends.find((v) => inL[lang](u + v)) ?? null;
    const got = ending(lang, u);
    assert.equal(got === null, best === null, `${lang} ${u}`);
    if (got !== null) assert.ok(inL[lang](u + got) && got.length === best.length, `${lang} ${u} ${got}`);
    assert.equal(last(prefixFrames(lang, u)).stamp.ok, got !== null);
  }
});

test('build it yourself is exact: strings up to the length searched separate every two programs', async () => {
  const { stackAccepts, shortestBlocks, JOB_LOOK } = await load('rules.ts');
  const { jobFrames } = await load('frames.ts');
  const J = [-2, -1, 0, 1, 2];
  const answer = [2, 1, -1];
  const sign = (jobs) => { let s = ''; for (let a = 0; a <= 14; a++) for (let b = 0; b <= 14; b++) for (let c = 0; c <= 42; c++) s += +stackAccepts(jobs, [a, b, c]); return s; };
  const want = sign(answer);
  for (const x of J) for (const y of J) for (const z of J) {
    const jobs = [x, y, z];
    const w = shortestBlocks(['a', 'b', 'c'], (e) => stackAccepts(jobs, e) !== stackAccepts(answer, e), JOB_LOOK);
    assert.equal(w === null, sign(jobs) === want, jobs.join());
    if (w !== null) {
      const e = ['a', 'b', 'c'].map((c) => count(w, c));
      assert.equal(last(jobFrames(['a', 'b', 'c'], jobs, e)).stamp.ok, stackAccepts(jobs, e), `${jobs} on ${w}`);
      assert.notEqual(stackAccepts(jobs, e), stackAccepts(answer, e));
    }
  }
});

test('two languages for aⁿbⁿcⁿdⁿ: the check knows every right answer', async () => {
  const { shapeOf, isContextFree, equalOn, shortestBlocks, classes } = await load('rules.ts');
  let right = 0;
  for (const p of subsets(PAIRS)) for (const q of subsets(PAIRS)) {
    const both = [...p, ...q];
    const w = shortestBlocks(['a', 'b', 'c', 'd'], (e) => equalOn(e, both) !== (new Set(e).size === 1), 8);
    assert.equal(w === null, classes(4, both).length === 1);
    if (w === null && isContextFree(shapeOf(4, p)) && isContextFree(shapeOf(4, q))) right++;
  }
  assert.ok(right > 0);
});

test('a jump: straight sets have one that never leaves, curves have none', async () => {
  const { CURVE, CURVE_SETS, leavesAfter } = await load('rules.ts');
  const { curveFrames } = await load('frames.ts');
  for (const set of CURVE_SETS) {
    const { has, first, works } = CURVE[set];
    assert.ok(has(...first));
    // From every pair of the set, not only the first: does a jump of 0 to 4 a's and b's ever stay for 30 jumps?
    let stays = false;
    for (let di = 0; di <= 4; di++) for (let dj = 0; dj <= 4; dj++) if (di + dj) {
      for (let i = 0; i <= 12; i++) for (let j = 0; j <= 40; j++) if (has(i, j) && Array.from({ length: 30 }, (_, t) => has(i + (t + 1) * di, j + (t + 1) * dj)).every(Boolean)) stays = true;
      const said = last(curveFrames(set, [di, dj]));
      assert.equal(said.stamp.ok, !!works);
      assert.equal(/for ever/.test(said.title), leavesAfter(set, [di, dj]) === null, `${set} ${di} ${dj}`);
    }
    assert.equal(stays, !!works, set);
    if (works) assert.equal(leavesAfter(set, works), null);
  }
});

test('the language that passes the lemma: taking the first symbol as v works for every string', async () => {
  const { looseHas } = await load('rules.ts');
  const { looseFrames } = await load('frames.ts');
  let seen = 0;
  for (const w of strings('abcd', 7)) if (w && looseHas(w)) {
    seen++;
    for (const i of [0, 2, 3, 4]) assert.ok(looseHas(w[0].repeat(i) + w.slice(1)), `${w} ${i}`);
    assert.equal(looseFrames(w).length, 6);
  } else assert.equal(last(looseFrames(w)).stamp.text, 'Not a legal choice');
  assert.ok(seen > 100);
  // The filter ab*c*d* leaves exactly the strings with one a and three equal blocks.
  for (const w of strings('abcd', 7)) if (/^ab*c*d*$/.test(w)) assert.equal(looseHas(w), count(w, 'b') === count(w, 'c') && count(w, 'c') === count(w, 'd'), w);
});

test('renaming the letters of aⁿbⁿ: the class it names is right', async () => {
  const { IMAGES, renamedRegular } = await load('rules.ts');
  const { renameFrames } = await load('frames.ts');
  for (const x of IMAGES) for (const y of IMAGES) {
    const N = 14;
    const lang = new Set(Array.from({ length: 4 * N }, (_, n) => x.repeat(n) + y.repeat(n)));
    // Different futures after xᵏ: finitely many for a regular language, a new one for every k otherwise.
    const futures = (n) => new Set(Array.from({ length: n }, (_, k) => [...lang].filter((w) => w.startsWith(x.repeat(k)) && w.length <= 4 * N).map((w) => w.slice(x.length * k)).filter((t) => t.length <= N).sort().join())).size;
    assert.equal(futures(12) > futures(6), !renamedRegular(x, y), `${x} ${y}`);
    const f = last(renameFrames(x, y));
    assert.equal(f.pic.cells.map((c) => c.ch).join(''), x + x + y + y);
    assert.equal(f.stamp.text, renamedRegular(x, y) ? 'Regular' : 'Context-free');
  }
});

test('prefixes of w c wᴿ, a rule used again and again, a filter and a cut-off ending', async () => {
  const { ending } = await load('rules.ts');
  const { prefixFrames, growFrames, siftFrames, cutFrames } = await load('frames.ts');
  const back = (w) => [...w].reverse().join('');
  const inL = (s) => s.split('c').length === 2 && s.split('c')[1] === back(s.split('c')[0]);
  const starts = new Set([...strings('01', 5)].flatMap((w) => { const s = `${w}c${back(w)}`; return Array.from({ length: s.length + 1 }, (_, i) => s.slice(0, i)); }));
  for (const u of strings('01c', 5)) {
    const v = ending('marker', u);
    assert.equal(v !== null, starts.has(u), u);
    if (v !== null) assert.ok(inL(u + v), u + v);
    assert.equal(last(prefixFrames('marker', u)).stamp.ok, v !== null);
  }
  for (let n = 1; n <= 4; n++) assert.equal(last(growFrames('a', '', 'b', n)).pic.cells.map((c) => c.ch).join(''), `${'a'.repeat(n)}b`);
  assert.equal(last(growFrames('0', '11', '2', 3)).pic.cells.map((c) => c.ch).join(''), '0002111111');
  assert.match(last(siftFrames('L', ['abc', 'acb', 'aabbcc', 'cab'], 'a*b*c*', 'aⁿbⁿcⁿ')).text, /abc and aabbcc/);
  for (let n = 1; n <= 4; n++) for (const least of [0, 1]) {
    const said = last(cutFrames(n, least)).text;
    for (let k = 0; k <= n; k++) assert.equal(new RegExp(`(: |, | and )${'a'.repeat(n)}${'b'.repeat(k)}(,|\\.| and )`).test(said), k <= n - least, `${n} ${k} ${said}`);
  }
});

/** Every run a figure can show, for a spread of what a student can set. */
async function runs() {
  const f = await load('frames.ts');
  const { PUMP, RELS, SET_OPS, CURVE_SETS, IMAGES, allSplits } = await load('rules.ts');
  const out = [];
  const add = (name, frames) => out.push([name, frames]);
  const words = [...strings('ab', 4), 'abababababab', 'aaaaaaaaaaaa', 'aaaaaabbbbbb', 'bbbbbbaaaaaa', 'aaaaaabbbbbc', 'aabaabaabaab', 'aaabbbabbbab'];
  const abc = [...strings('abc', 3), 'aaaabbbbcccc', 'aaaaaaaaaaaa', 'cccccccccccc', 'aaaaaacccccc', 'aabbbbbbbbcc'];
  for (const w of abc) {
    for (const weights of [[1, -1, 1], [2, 2, 2], [-2, -2, -2], [2, -2, 2], [0, 0, 0]]) add(`count ${weights} ${w}`, f.countFrames({ syms: ['a', 'b', 'c'], weights, op: '=' }, w));
    for (const c of ['ab', 'bc', 'ac']) add(`three ${c} ${w}`, f.threeFrames(c, w));
  }
  for (const w of words) {
    for (const m of ['reverse', 'copy', 'differ']) add(`mirror ${m} ${w}`, f.mirrorFrames(m, w));
    for (const op of ['∩', '−']) add(`step ${op} ${w}`, f.stepFrames(op, w));
    for (const l of ['equal', 'blocks']) add(`prefix ${l} ${w}`, f.prefixFrames(l, w));
  }
  for (const p of subsets(PAIRS)) add(`pairs ${JSON.stringify(p)}`, f.pairFrames(['a', 'b', 'c', 'd'], p));
  for (const s of ['primes', 'squares', 'powers', 'steps']) for (let k = 1; k <= 8; k++) add(`lengths ${s} ${k}`, f.lengthFrames(s, k));
  for (const l of Object.values(PUMP)) {
    add(`tour ${l.id}`, f.tourFrames(l));
    for (const s of allSplits(l)) add(`split ${l.id} ${JSON.stringify(s)}`, f.splitFrames(l, s));
  }
  for (let i = 0; i <= 4; i++) for (const letters of ['pacbq', '[(x)]']) add(`tree ${letters} ${i}`, f.treeFrames(i, letters));
  for (const o of ['union', 'concat', 'star', 'meet', 'complement']) add(`closure ${o}`, f.closureFrames(o));
  for (const w of ['', '0', '01', 'c', '01c', '01c1', '01c10', '01c0', '01c100', 'c0', '0c0c', '011010110101']) add(`marker ${w}`, f.prefixFrames('marker', w));
  for (let n = 1; n <= 4; n++) { for (const [v, y, x] of [['a', '', 'b'], ['', 'b', 'a'], ['0', '11', '2'], ['ab', 'cd', 'ef']]) add(`grow ${v}${y}${n}`, f.growFrames(v, y, x, n)); for (const k of [0, 1]) if (n > 1) add(`cutoff ${n} ${k}`, f.cutFrames(n, k)); }
  add('sift', f.siftFrames('strings with equally many a’s, b’s and c’s', ['abc', 'acb', 'cab', 'aabbcc', 'abcabc', 'ccbbaa', '', 'bbccaa', 'aabcbc'], 'a*b*c*', 'aⁿbⁿcⁿ'));
  for (const s of CURVE_SETS) for (let di = 0; di <= 4; di++) for (let dj = 0; dj <= 4; dj++) if (di + dj) add(`curve ${s} ${di} ${dj}`, f.curveFrames(s, [di, dj]));
  for (const w of ['', 'a', 'd', 'abbccdd', 'aabcd', 'bbccccd', 'abcdd', 'ba', 'aaabbbcccddd', 'bbbbbbbbbbbb', 'aaaaaaaaaaaa']) add(`loose ${w}`, f.looseFrames(w));
  for (const o of ['swap', 'guess', 'union', 'reverse']) add(`deterministic ${o}`, f.deterministicFrames(o));
  for (const x of IMAGES) for (const y of IMAGES) add(`rename ${x} ${y}`, f.renameFrames(x, y));
  for (const l of RELS) for (const r of RELS) for (const o of SET_OPS) add(`overlap ${l} ${o} ${r}`, f.overlapFrames(l, r, o));
  for (const jobs of [[2, 1, -1], [0, 0, 0], [2, 2, 2], [-1, 0, 0], [1, -2, 1]]) for (const e of [[0, 0, 0], [1, 0, 2], [3, 3, 4], [0, 0, 10], [10, 0, 0]]) add(`jobs ${jobs} ${e}`, f.jobFrames(['a', 'b', 'c'], jobs, e));
  return out;
}

test('every picture is clean from 238 px (an example on a phone) to 640 px, and every sentence is short enough', async () => {
  const { layoutRun, layoutProblems } = await load('layout.ts');
  const bad = [];
  for (const [name, frames] of await runs()) {
    // The two pictures of the step figure stand side by side, so its stage is also drawn half as wide.
    for (const w of name.startsWith('step') ? [238, 254, 300] : [238, 254, 640]) bad.push(...layoutProblems(layoutRun(frames.map((f) => f.pic), w)).map((p) => `${name} at ${w}: ${p}`));
    for (const f of frames) if (f.title.length > 72 || (f.text ?? '').length > 260 || /—|undefined|NaN/.test(`${f.title}${f.text ?? ''}${f.result ?? ''}`)) bad.push(`${name}: “${f.title}” “${f.text}”`);
    if (!/^(split|step)/.test(name) && (frames.length < 2 || frames.length > 9)) bad.push(`${name}: ${frames.length} steps`);
  }
  assert.deepEqual(bad.filter((_, i) => i % Math.ceil(bad.length / 25) === 0), [], `${bad.length} problems`);
});

test('the spec check accepts every published figure and refuses a broken one', async () => {
  const { matchProblems } = await load('spec.ts');
  const at = path.join(__dirname, '..', 'content', 'gate-notes', 'toc', 'machines');
  const files = fs.readdirSync(at).filter((f) => f.startsWith('toc-08-'));
  assert.ok(files.length >= 17);
  for (const f of files) assert.deepEqual(matchProblems(JSON.parse(fs.readFileSync(path.join(at, f), 'utf8'))), [], f);
  const base = { kind: 'matching', title: 'T' };
  for (const [spec, said] of [
    [{ ...base, figure: 'nothing' }, 'figure must be'],
    [{ ...base, figure: 'tree' }, 'repeat is required'],
    [{ ...base, figure: 'tree', repeat: 9 }, 'repeat must be'],
    [{ ...base, figure: 'tree', repeat: 1, extra: 1 }, 'unknown field'],
    [{ ...base, figure: 'count', syms: ['a', 'b'], weights: [1], op: '=', tries: ['c'] }, 'one whole number'],
    [{ ...base, figure: 'pairs', syms: ['a', 'b'], pairs: [[1, 0]] }, 'smaller first'],
    [{ ...base, figure: 'three', check: 'ab', tries: [] }, 'at least one string'],
  ]) assert.ok(matchProblems(spec).join().includes(said), said);
});
