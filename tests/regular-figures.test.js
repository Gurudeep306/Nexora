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
  const states = { 'even-a': 2, 'ends-ab': 3, 'length-3': 3 };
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
  ];
  for (const b of bad) assert.ok(patternSpecProblems(b).length, JSON.stringify(b));
});
