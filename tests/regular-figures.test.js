/* "Regular or not?" figures (client/src/motion/regular): the rules against brute force, and
   every scene at every setting a reader can reach. Guide: docs/ui/regular-figures.md. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const motion = path.join(__dirname, '..', 'client', 'src', 'motion');
const load = (f) => import(pathToFileURL(path.join(motion, f)).href);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** The pumping lemma straight from its words, for lengths first, first + loop, …. */
const pumps = (first, loop, n, p) => {
  const inL = (k) => k >= first && (k - first) % loop === 0;
  return range(1, Math.min(p, n)).some((y) => [0, 2, 3, 4].every((i) => inL(n + (i - 1) * y)));
};

test('cuts, pumping and pumping lengths follow the lemma', async () => {
  const { cuts, pump, breaksAt, failsAt, smallestLength, languageOf, pick } = await load('regular/rules.ts');
  for (const p of range(1, 8)) assert.equal(cuts('a'.repeat(12), p).length, (p * (p + 1)) / 2);
  assert.equal(cuts('ab', 5).length, 3);
  assert.equal(pump('abcd', { x: 1, y: 2 }, 0), 'ad');
  assert.equal(pump('abcd', { x: 1, y: 2 }, 3), 'abcbcbcd');
  for (const id of ['anbn', 'palindromes', 'squares', 'even-length'])
    for (const p of [2, 3, 4, 5]) {
      const s = pick(id, p);
      const { test: inL } = languageOf(id);
      assert.ok(inL(s) && s.length >= p, `${id}: ${s}`);
      const all = cuts(s, p).map((c) => breaksAt(inL, s, c));
      assert.equal(all.every((i) => i !== null), id !== 'even-length', `${id}, p = ${p}`);
    }
  for (const first of range(1, 8))
    for (const loop of range(1, 8)) {
      assert.equal(smallestLength(first, loop), Math.max(first + 1, loop), `${first} + ${loop}k`);
      for (const p of range(1, 12)) {
        const stuck = range(0, 30).map((k) => first + k * loop).find((n) => n >= p && !pumps(first, loop, n, p));
        assert.equal(failsAt(first, loop, p), stuck ?? null, `${first} + ${loop}k, p = ${p}`);
      }
    }
});

test('separating endings, borders and finite languages agree with brute force', async () => {
  const { words, languageOf, separator, fits, widths, statesOfFinite, reverse } = await load('regular/rules.ts');
  for (const id of ['even-a', 'ends-ab', 'length-3']) {
    const { test: inL, alphabet } = languageOf(id);
    for (const u of words(alphabet, 3))
      for (const v of words(alphabet, 3)) {
        const z = separator(inL, alphabet, u, v);
        const all = words(alphabet, 6).filter((e) => inL(u + e) !== inL(v + e));
        assert.equal(z, all[0] ?? null);
      }
  }
  for (const s of words(['a', 'b'], 9)) {
    const by = { wxwR: (w, x) => w + x + reverse(w), wxw: (w, x) => w + x + w, xwwR: (w, x) => x + w + reverse(w) };
    for (const form of Object.keys(by))
      for (const k of range(1, 4)) {
        const n = s.length;
        const w = form === 'xwwR' ? s.slice(Math.max(0, n - 2 * k), n - k) : s.slice(0, k);
        const x = form === 'xwwR' ? s.slice(0, Math.max(0, n - 2 * k)) : s.slice(k, n - k);
        const says = n >= 2 * k + 1 && by[form](w, x) === s;
        assert.equal(fits(form, s, k), says, `${form} ${s} ${k}`);
        assert.equal(widths(form, s).includes(k), says);
      }
    // the rule on the last step of the figure
    assert.equal(widths('wxwR', s).length > 0, s.length >= 3 && s[0] === s[s.length - 1], s);
  }
  for (const n of range(1, 4)) assert.equal(statesOfFinite(range(1, n).map((k) => 'a'.repeat(k) + 'b'.repeat(k))), 2 * n + 2);
});

test('edited machines accept exactly the prefixes, suffixes, reversals and halves', async () => {
  const { SOURCES, edited, editFrames, finishIn, limitMachine } = await load('regular/frames.ts');
  const { accepts } = await load('automata/machine.ts');
  const { words, reverse } = await load('regular/rules.ts');
  const { layoutMachine, layoutProblems } = await load('automata/layout.ts');
  const short = words(['a', 'b'], 6);
  for (const [id, { machine, name }] of Object.entries(SOURCES)) {
    const re = new RegExp(`^(${name})$`);
    for (const w of short) assert.equal(accepts(machine, w), re.test(w), `${name}: ${w}`);
    const L = short.filter((w) => re.test(w));
    const suffix = edited(machine, 'suffix');
    const reversal = edited(machine, 'reversal');
    const last = editFrames(id, 'prefix', '').at(-1).panels[0];
    const prefix = { ...machine, accept: last.frame.accept };
    for (const w of words(['a', 'b'], 4)) {
      assert.equal(accepts(prefix, w), L.some((v) => v.startsWith(w)), `prefix ${name}: ${w}`);
      assert.equal(accepts(suffix, w), L.some((v) => v.endsWith(w)), `suffix ${name}: ${w}`);
      assert.equal(accepts(reversal, w), re.test(reverse(w)), `reversal ${name}: ${w}`);
    }
    for (const u of words(['a', 'b'], 3)) {
      const ends = editFrames(id, 'half', u).at(-1);
      assert.equal(/is in half/.test(ends.result), L.some((v) => v.length === 2 * u.length && v.startsWith(u)), `half ${name}: ${u}`);
    }
    assert.deepEqual([...finishIn(machine, 0)].sort(), [...machine.accept].sort());
    for (const m of [machine, suffix, reversal]) for (const w of [292, 640]) assert.deepEqual(layoutProblems(layoutMachine(m, w), w), [], `${name} at ${w}`);
  }
  for (const most of [1, 2, 3]) {
    const { machine } = limitMachine(most);
    for (const w of words(['a', 'b'], 8)) assert.equal(accepts(machine, w), range(1, most).some((n) => w === 'a'.repeat(n) + 'b'.repeat(n)), w);
    assert.equal(machine.states.length + 1, 2 * most + 2);
    for (const w of [292, 640]) assert.deepEqual(layoutProblems(layoutMachine(machine, w), w), []);
  }
});

test('every setting of every scene gives steps that can be read', async () => {
  const { framesOf, frameProblems, symbolsOf, GAME, BINS, GRID, mostP } = await load('regular/spec.ts');
  const { MIXES, TILES, LETTERS } = await load('regular/spec.ts');
  const { ROWS, SETS, EXPRS } = await load('regular/rules.ts');
  const { SIEVES, ENDLESS } = await load('regular/frames.ts');
  const { SOURCES, METERS, FORMS } = await load('regular/frames.ts');
  const { words } = await load('regular/rules.ts');
  const scenes = [
    ...['anbn', 'an'].map((pieces) => ({ scene: 'pile', pieces })),
    ...['union', 'intersection'].map((op) => ({ scene: 'plate', op })),
    ...Object.keys(SOURCES).flatMap((source) => ['prefix', 'suffix', 'reversal', 'half', 'repeat'].map((op) => ({ scene: 'edit', source, op }))),
    { scene: 'regions' },
    ...[1, 2, 3].map((most) => ({ scene: 'limit', most })),
    ...Object.keys(METERS).flatMap((meter) => range(2, 6).map((room) => ({ scene: 'meter', meter, room }))),
    { scene: 'band' },
    ...Object.keys(FORMS).map((form) => ({ scene: 'swallow', form })),
    ...['110,011', '10,01', '000,111'].map((pair) => ({ scene: 'pair', pair })),
    ...['powers', 'threes'].map((numbers) => ({ scene: 'numbers', numbers })),
    ...GAME.flatMap((language) => range(2, mostP(language)).map((p) => ({ scene: 'game', language, p }))),
    ...range(1, 8).flatMap((first) => range(1, 8).flatMap((loop) => range(1, 10).map((p) => ({ scene: 'lengths', loops: [{ letter: 'a', first: 1, loop: 2 }, { letter: 'b', first, loop }], p })))),
    { scene: 'survive' },
    ...BINS.map((language) => ({ scene: 'bins', language })),
    ...GRID.map((language) => ({ scene: 'grid', language })),
    ...Object.keys(SIEVES).map((hard) => ({ scene: 'sieve', hard })),
    ...MIXES.map((op) => ({ scene: 'mix', op })),
    ...TILES.map((lengths) => ({ scene: 'tiles', lengths })),
    ...LETTERS.map((op) => ({ scene: 'letters', op })),
    ...Object.keys(ENDLESS).map((loop) => ({ scene: 'endless', loop })),
    ...Object.keys(ROWS).map((rows) => ({ scene: 'rows', rows })),
    ...Object.keys(SETS).map((set) => ({ scene: 'line', set })),
    ...Object.keys(EXPRS).flatMap((g) => Object.keys(EXPRS).flatMap((want) => ['none', 'apart', 'inside'].flatMap((link) => [{ scene: 'follows', given: [g], want, link }, { scene: 'follows', given: ['A', g], want, link }]))),
  ];
  for (const s of scenes) {
    const symbols = symbolsOf(s);
    const strings = symbols.length ? [...words(symbols, 4), symbols[0].repeat(10), symbols.join('').repeat(5).slice(0, 10)] : [''];
    for (const w of strings) {
      const fs = framesOf(s, w);
      const at = `${JSON.stringify(s)} on "${w}"`;
      assert.ok(fs.length > 0, at);
      assert.deepEqual(frameProblems(fs), [], at);
      for (const f of fs) {
        assert.ok(f.panels.length, `${at}: an empty stage`);
        assert.doesNotMatch(`${f.title} ${f.text} ${f.result ?? ''}`, /undefined|null|NaN|\b1 (a’s|b’s|states|cuts|symbols)\b/, at);
        for (const p of f.panels) if (p.kind === 'string') for (const sp of p.spans ?? []) assert.ok(sp.from >= 0 && sp.to > sp.from && sp.to <= p.cells.length, `${at}: span ${sp.label}`);
      }
    }
  }
});

test('verdicts in the figures are true', async () => {
  const { framesOf } = await load('regular/spec.ts');
  const { words, found, languageOf, pump } = await load('regular/rules.ts');
  const { savingCut } = await load('regular/frames.ts');
  const states = { 'even-a': 2, 'ends-ab': 3, 'length-3': 3, 'a-star-b-star': 3, 'has-ab': 3 };
  for (const [language, n] of Object.entries(states)) assert.equal(framesOf({ scene: 'bins', language }, '').at(-1).result, `The smallest DFA has ${n} states.`);
  for (const w of words(['0', '1'], 10)) for (const [f, g] of [['110', '011'], ['10', '01']]) assert.ok(Math.abs(found(w, f) - found(w, g)) <= 1, w);
  const { test: tricky } = languageOf('tricky');
  for (const w of words(['a', 'b', 'c'], 7).filter((x) => x.length >= 2 && tricky(x))) for (const i of [0, 1, 2, 3, 4]) assert.ok(tricky(pump(w, savingCut(w), i)), `${w}, i = ${i}`);
  for (const w of words(['0', '1'], 7)) {
    const facts = framesOf({ scene: 'band' }, w).at(-1).panels.find((p) => p.kind === 'facts').items;
    const diff = (s) => Math.abs(found(s, '0') - found(s, '1'));
    assert.equal(facts[0].verdict, range(0, w.length).every((i) => diff(w.slice(0, i)) <= 2) ? 'yes' : 'no', w);
    assert.equal(facts[1].verdict, diff(w) <= 2 ? 'yes' : 'no', w);
  }
});

test('the shortcut figures say what brute force says', async () => {
  const { starLengths, starLoop, words, reverse, languageOf } = await load('regular/rules.ts');
  const { SIEVES, IMAGE, PREIMAGE, QUOTIENT, ENDLESS, mixFrames, tileFrames, endlessFrames, NON_SQUARES, PRIMES } = await load('regular/frames.ts');
  const { TILES } = await load('regular/spec.ts');
  const { accepts } = await load('automata/machine.ts');
  const { layoutMachine, layoutProblems } = await load('automata/layout.ts');
  const { test: anbn } = languageOf('anbn');
  const short = words(['a', 'b'], 9);
  // the sieves leave exactly the shape that is named
  const { test: more } = languageOf('fewer-a');
  const flip = (w) => [...reverse(w)].map((c) => (c === 'a' ? 'b' : 'a')).join('');
  const shape = { palindromes: (w) => /^(a*)b\1$/.test(w), more: (w) => more(flip(w)), equal: anbn, unequal: anbn, double: (w) => /^(a*)b\1b$/.test(w) };
  for (const [id, s] of Object.entries(SIEVES)) for (const w of short) assert.equal((s.flip ? !s.test(w) : s.test(w)) && s.keep(w), shape[id](w), `${id}: ${w}`);
  // sums of lengths, and the states of the smallest DFA by counting different futures
  for (const id of TILES) {
    const parts = id.split(',').map(Number);
    const sums = new Set([0]);
    for (let n = 1; n <= 300; n++) if (parts.some((k) => sums.has(n - k))) sums.add(n);
    assert.deepEqual(starLengths(parts, 300), [...sums].sort((a, b) => a - b));
    const futures = new Set(range(0, 149).map((n) => range(0, 149).map((k) => (sums.has(n + k) ? 1 : 0)).join('')));
    assert.equal(starLoop(parts).states, futures.size, id);
    assert.match(tileFrames(id).at(-1).result, new RegExp(`${futures.size} states`));
  }
  assert.deepEqual(PRIMES, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  assert.equal(NON_SQUARES.length, 31 - 6);
  assert.deepEqual(mixFrames('product').at(-1).panels[1].lit, range(4, 30));
  assert.deepEqual(mixFrames('star').at(-1).panels[1].lit, [0, ...range(2, 30)]);
  assert.equal(mixFrames('union').at(-1).panels[2].on.length, 19);
  assert.deepEqual(mixFrames('intersection').at(-1).panels[2].on, ['']);
  assert.ok(short.every((w) => !(anbn(w) && anbn(reverse(w))) || w === ''));
  // replaced letters and cut endings
  const swap = (h, w) => [...w].map((c) => h[c]).join('');
  const images = new Set(words(['a', 'b'], 8).filter((w) => accepts(IMAGE.from, w)).map((w) => swap(IMAGE.h, w)));
  for (const w of words(['0', '1'], 8)) assert.equal(accepts(IMAGE.to, w), images.has(w), w);
  for (const w of words(['a', 'b'], 7)) {
    assert.equal(accepts(PREIMAGE.to, w), accepts(PREIMAGE.from, swap(PREIMAGE.h, w)), w);
    assert.equal(accepts({ ...QUOTIENT.from, accept: QUOTIENT.accept }, w), range(0, 5).some((k) => accepts(QUOTIENT.from, w + 'a'.repeat(k))), w);
  }
  // finite or infinite, and the windows of lengths
  for (const [id, e] of Object.entries(ENDLESS)) {
    const n = e.machine.states.length;
    const lengths = new Set(words(['a', 'b'], 2 * n - 1).filter((w) => accepts(e.machine, w)).map((w) => w.length));
    assert.equal(range(n, 2 * n - 1).some((k) => lengths.has(k)), e.infinite, id);
    assert.match(endlessFrames(id).at(-1).result, e.infinite ? /^Infinite/ : /^Finite/);
  }
  for (const m of [IMAGE.from, IMAGE.to, PREIMAGE.from, PREIMAGE.to, QUOTIENT.from, ...Object.values(ENDLESS).map((e) => e.machine)])
    for (const w of [254, 292, 640]) assert.deepEqual(layoutProblems(layoutMachine(m, w), w), []);
});

test('the example figures say what brute force says', async () => {
  const { ROWS, SETS, EXPRS, languageOf, words, pick, cuts, breaksAt } = await load('regular/rules.ts');
  const { follows } = await load('regular/frames.ts');
  // rows: the ending of the earlier start completes it and none of the later ones
  for (const [id, r] of Object.entries(ROWS))
    for (const i of range(0, 9)) for (const j of range(i + 1, 10)) {
      const separated = range(0, 10).some((k) => r.test(r.start(i) + r.end(k)) !== r.test(r.start(j) + r.end(k)));
      assert.ok(separated, `${id}: ${r.start(i)} and ${r.start(j)}`);
    }
  // lengths: a fixed step from the start, or no start and step that fit
  for (const [id, s] of Object.entries(SETS)) {
    if (s.step) for (const n of range(0, 300)) assert.equal(s.has(n), s.has(n + s.step), `${id} at ${n}`);
    else for (const from of range(0, 40)) for (const step of range(1, 40)) assert.ok(!range(0, 200).every((k) => s.has(from + k * step)), `${id}: ${from} + ${step}k`);
  }
  // the new languages of the pumping game break at every cut
  for (const id of ['ww', 'fewer-a', 'powers']) for (const p of range(1, 7)) {
    const { test: inL } = languageOf(id);
    const s = pick(id, p);
    assert.ok(inL(s) && s.length >= p);
    assert.ok(cuts(s, p).every((c) => breaksAt(inL, s, c) !== null), `${id}, p = ${p}`);
  }
  // follows: against every pair of sets of four points. Forced means: equal givens, equal wanted
  const sets = range(0, 15).map((m) => range(0, 3).map((i) => ((m >> i) & 1) === 1));
  const ok = { none: () => true, apart: (a, b) => !a.some((x, i) => x && b[i]), inside: (a, b) => b.every((x, i) => !x || a[i]) };
  for (const g of Object.keys(EXPRS)) for (const want of Object.keys(EXPRS)) for (const link of Object.keys(ok)) for (const given of [[g], ['A', g]]) {
    let forced = true;
    for (const a of sets) for (const b of sets) if (ok[link](a, b)) {
      const seen = new Map();
      a.forEach((x, i) => { const k = given.map((e) => EXPRS[e](x, b[i])).join(); const v = EXPRS[want](x, b[i]); if (seen.has(k) && seen.get(k) !== v) forced = false; seen.set(k, v); });
    }
    assert.equal(follows(given, want, link).clash === null, forced, `${given} → ${want}, ${link}`);
  }
  assert.ok(words(['a', 'b'], 8).every((w) => ROWS.copy.test(w) === languageOf('ww').test(w)));
});

test('the figure files of the course are sound, and bad ones are refused', async () => {
  const { patternSpecProblems } = await load('regular/spec.ts');
  const dir = path.join(__dirname, '..', 'content', 'gate-notes', 'toc', 'patterns');
  for (const f of fs.readdirSync(dir)) assert.deepEqual(patternSpecProblems(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))), [], f);
  const bad = [
    null,
    { title: 'x' },
    { title: 'x', scene: 'nothing' },
    { title: 'x', scene: 'limit', most: 9 },
    { title: 'x', scene: 'band' },
    { title: 'x', scene: 'band', tries: ['ab'] },
    { title: 'x', scene: 'band', tries: ['01'], colour: 'red' },
    { title: 'x', task: 'cut', p: 9 },
    { title: 'x', task: 'sort', items: [] },
    { title: 'x', task: 'separate', rounds: [{ language: 'even-a', u: 'a', v: 'a' }] },
    { scene: 'grid', language: 'anbn' },
    { title: 'x', scene: 'tiles', lengths: '2,9' },
    { title: 'x', scene: 'mix', op: 'reversal' },
  ];
  for (const b of bad) assert.ok(patternSpecProblems(b).length, JSON.stringify(b));
});
