'use strict';
// Nexora Motion grammars: the engine agrees with languages written straight from
// their words, and every figure stays true and fits a phone for every string,
// number and grammar a reader can put into it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'grammars', f)).href);

const count = (w, c) => [...w].filter((x) => x === c).length;
function strings(letters, max) {
  const out = [''];
  for (let i = 0, from = 0; i < max; i++) {
    const to = out.length;
    for (; from < to; from++) for (const c of letters) out.push(out[from] + c);
  }
  return out;
}
/** aⁱbʲcᵏ with a condition; null when the letters are out of order. */
const blocks = (w) => { const m = /^(a*)(b*)(c*)$/.exec(w); return m && m.slice(1).map((x) => x.length); };
const balanced = (w) => { let h = 0; for (const c of w) { h += c === 'a' ? 1 : -1; if (h < 0) return false; } return h === 0; };

/** Grammar, letters, its language in words. */
const KNOWN = [
  [['S → aSb | ε'], 'ab', (w) => { const b = blocks(w); return b && b[0] === b[1]; }],
  [['S → aSc | T', 'T → bTc | ε'], 'abc', (w) => { const b = blocks(w); return b && b[0] + b[1] === b[2]; }],
  [['S → aSbS | bSaS | ε'], 'ab', (w) => count(w, 'a') === count(w, 'b')],
  [['S → SS | aSb | ab'], 'ab', (w) => w !== '' && balanced(w)],
  [['S → aSbS | ε'], 'ab', balanced],
  [['S → aSa | bSb | a | b | ε'], 'ab', (w) => w === [...w].reverse().join('')],
  [['S → aSb | A | B', 'A → aA | a', 'B → bB | b'], 'ab', (w) => { const b = blocks(w); return b && b[0] !== b[1]; }],
  [['S → 0S0 | 00'], '0', (w) => w !== '' && w.length % 2 === 0],
];

test('the engine agrees with languages written from their words', async () => {
  const G = await load('grammar.ts');
  for (const [rules, letters, rule] of KNOWN) {
    const g = G.parseGrammar(rules), max = letters.length > 2 ? 6 : 8;
    const made = G.language(g, max), cnf = G.toCnf(g);
    assert.equal(G.cnfProblem(cnf), null, rules.join('; '));
    const small = [G.dropUseless(g), G.dropEpsilon(g), G.dropUnits(G.dropEpsilon(g)), cnf].map((x) => G.language(x, max));
    for (const w of strings([...letters], max)) {
      const want = !!rule(w), at = `${rules.join('; ')} on “${w}”`;
      assert.equal(made.has(w), want, at);
      if (w.length <= 6) assert.equal(G.parses(g, [...w], 1).length > 0, want, `parses: ${at}`);
      assert.equal(small[0].has(w), want, `useless: ${at}`);
      if (!w) continue;
      for (const l of small.slice(1)) assert.equal(l.has(w), want, `cleaned: ${at}`);
      if (w.length <= 6) {
        const cells = G.cyk(cnf, [...w]);
        assert.equal(cells[cells.length - 1].vars.includes(cnf.start), want, `cyk: ${at}`);
      }
    }
  }
});

test('trees: counted right, spell the string, and give the leftmost and rightmost order', async () => {
  const G = await load('grammar.ts');
  const { catalan } = await load('views.ts');
  const e = G.parseGrammar(['E → E+E | id'], ['id', '+']);
  for (let n = 0; n <= 5; n++) {
    const word = Array(n).fill(['id', '+']).flat().concat('id');
    const trees = G.parses(e, word, 200);
    assert.equal(trees.length, catalan(n));
    assert.equal(new Set(trees.map((t) => JSON.stringify(t))).size, trees.length);
    for (const t of trees) assert.deepEqual(G.leaves(t).map((x) => x.sym), word);
  }
  // the shortest ambiguous strings, and none for the grammars with one tree
  const first = (rules, n = 8) => { const w = G.ambiguous(G.parseGrammar(rules), n); return w && w.join(''); };
  assert.equal(first(['S → iS | iSeS | x']), 'iixex');
  assert.equal(first(['S → SS | aSb | ab']), 'ababab');
  assert.equal(first(['S → aSbS | ε']), null);
  assert.equal(first(['S → aSb | A | B', 'A → aA | a', 'B → bB | b']), null);
  assert.equal(G.cycle(G.parseGrammar(['S → SS | aSb | ε'])), 'S');
  assert.equal(G.cycle(G.parseGrammar(['S → A | a', 'A → S'])), 'S');
  assert.equal(G.cycle(G.parseGrammar(['S → aSbS | ε'])), null);
});

const specs = () => {
  const out = [];
  for (const s of fs.readdirSync(path.join(root, 'content', 'gate-notes'))) {
    const dir = path.join(root, 'content', 'gate-notes', s, 'machines');
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      const spec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (spec.kind === 'grammar') out.push([f, spec]);
    }
  }
  return out;
};
const range = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

test('every figure holds for every string and number a reader can set', async () => {
  const S = await load('spec.ts');
  const { language } = await load('grammar.ts');
  const { BLOCKS } = await load('views.ts');
  const { LIMITS } = S;
  assert.ok(specs().length >= 20);
  for (const [name, spec] of specs()) {
    if (spec.view === 'write' || spec.view === 'fill') continue;
    const base = S.inputOf(spec);
    const inputs = [];
    if (spec.view === 'order') {
      const signs = S.lettersOf(spec).filter((c) => !/\d/.test(c));
      const rows = ['7', ...signs.map((a) => `2${a}3`), ...signs.flatMap((a) => signs.map((b) => `9${a}4${b}2`)), ...signs.flatMap((a) => signs.map((b) => `8${a}3${b}1${a}2`)), '3+', '42', ''];
      for (const g of spec.grammars) for (const word of [...spec.tries, ...rows]) inputs.push({ ...base, rules: g.rules, word });
    } else if (spec.tries) {
      const letters = S.lettersOf(spec), max = S.maxWord(spec);
      // every short string; of the longest, all that the grammar makes and every ninth of the rest
      const made = language(spec.view === 'blocks' ? BLOCKS : S.grammarOf(spec), max);
      const all = strings(letters, max).filter((w, k) => w.length <= 5 || made.has(w) || k % 9 === 0);
      for (const word of all) for (const flag of spec.orders ? [false, true] : [base.flag]) inputs.push({ ...base, word, flag });
    } else if (spec.view === 'tally') {
      for (const a of range([0, LIMITS.uses])) for (const b of range([0, LIMITS.uses])) inputs.push({ ...base, counts: [a, b] });
    } else if (spec.view === 'nests') {
      for (const g of spec.grammars) for (const a of range([0, LIMITS.uses])) for (const b of range([0, LIMITS.uses])) inputs.push({ ...base, rules: g.rules, counts: [a, b] });
    } else if (spec.view === 'loops') {
      for (const g of spec.grammars) inputs.push({ ...base, rules: g.rules });
    } else if (spec.view === 'overlap') {
      for (const i of range([0, LIMITS.each])) for (const j of range([0, LIMITS.each])) for (const k of range([0, LIMITS.each])) inputs.push({ ...base, counts: [i, j, k] });
    } else if (spec.view === 'simplify') {
      for (const g of spec.grammars) inputs.push({ ...base, rules: g.rules });
    } else {
      const span = { pairs: LIMITS.pairs, splits: LIMITS.splits, 'cnf-tree': LIMITS.leaves, height: LIMITS.height }[spec.view];
      for (const n of range(span)) for (const flag of [false, true]) inputs.push({ ...base, n, flag });
    }
    for (const i of inputs) {
      const frames = S.framesOf(spec, i), at = `${name} ${JSON.stringify(i)}`;
      assert.ok(frames.length > 0, at);
      assert.deepEqual(S.frameProblems(frames, inputs.length > 200 ? [254] : [254, 640]), [], at);
      if (['derive', 'search', 'cyk'].includes(spec.view)) {
        const good = S.makes(S.grammarOf(spec), [...i.word]);
        const end = frames[frames.length - 1].verdict;
        if (end) assert.equal(end === 'accept', good, at);
      }
    }
  }
});

test('a grammar of the reader’s own is cleaned without changing its language, or refused in plain words', async () => {
  const G = await load('grammar.ts');
  const { simplifyFrames } = await load('views.ts');
  const { small, frameProblems } = await load('spec.ts');
  // small random grammars, the same ones on every run
  let seed = 7;
  const pick = (n) => (seed = (seed * 48271) % 2147483647) % n;
  let ran = 0;
  for (let k = 0; k < 150; k++) {
    const lines = ['S', 'A', 'B'].map((v) => `${v} -> ${Array.from({ length: 1 + pick(3) }, () => Array.from({ length: pick(4) }, () => 'aabbSAB'[pick(7)]).join('') || 'eps').join(' | ')}`);
    const g = small(G.parseGrammar(lines));
    const before = G.language(g, 5);
    before.delete('');
    for (const stages of [['epsilon', 'unit'], ['useless'], ['cnf']]) {
      let frames;
      try { frames = simplifyFrames(g, stages); } catch (e) { assert.match(e.message, /^[A-Z].*\.$/); continue; }
      assert.deepEqual(frameProblems(frames), [], `${lines.join('; ')} ${stages}`);
      ran++;
    }
    const after = G.language(G.dropUnits(G.dropEpsilon(g)), 5);
    after.delete('');
    assert.deepEqual([...after].sort(), [...before].sort(), lines.join('; '));
  }
  assert.ok(ran > 300, `${ran} runs drawn`);
  for (const bad of [[''], ['S aSb'], ['S -> aSb', 'x -> a'], ['S -> aX']]) {
    let message = '';
    try { small(G.parseGrammar(bad)); } catch (e) { message = e.message; }
    if (message) assert.doesNotMatch(message, /undefined|not a function|not iterable/, bad.join('; '));
  }
  assert.throws(() => small(G.parseGrammar(['S -> A', 'A -> B', 'B -> C', 'C -> D', 'D -> E', 'E -> F', 'F -> a'])), /variables/);
});

test('a written grammar is judged on its language, its form and its trees', async () => {
  const { checkGrammar } = await load('check.ts');
  const spec = (name) => JSON.parse(fs.readFileSync(path.join(root, 'content', 'gate-notes', 'toc', 'machines', `toc-06-${name}.json`), 'utf8'));
  const judge = (name, text) => checkGrammar(spec(name), text).verdict;
  for (const [name, s] of specs()) if (s.view === 'write') assert.equal(checkGrammar(s, s.rules.join('\n')).verdict.kind, 'right', name);
  assert.deepEqual(judge('try-more-b', 'S -> aSb | b'), { kind: 'wrong', word: 'bb', makes: false });
  assert.equal(judge('try-more-b', 'S -> aSb | bS | b').makes, true);
  assert.equal(judge('try-more-b', 'S -> aSb | Sb | b').kind, 'right');
  assert.equal(judge('try-more-b', 'S -> aSb | c').kind, 'unread');
  assert.equal(judge('try-one-tree', 'S -> SS | aSb | eps').kind, 'cycle');
  assert.equal(judge('try-one-tree', 'S -> T | eps\nT -> TT | aTb | ab').kind, 'trees');
  assert.equal(judge('try-cnf', 'S -> abS | ab').kind, 'form');
});

test('finite or infinite: the picture agrees with the strings themselves', async () => {
  const G = await load('grammar.ts');
  const { loopFrames } = await load('more.ts');
  const { small, frameProblems } = await load('spec.ts');
  let seed = 11;
  const pick = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const seen = { empty: 0, finite: 0, infinite: 0 };
  for (let k = 0; k < 200; k++) {
    const lines = ['S', 'A', 'B'].map((v) => `${v} -> ${Array.from({ length: 1 + pick(2) }, () => Array.from({ length: 1 + pick(2) }, () => 'aabSAB'[pick(6)]).join('')).join(' | ')}`);
    const g = small(G.parseGrammar(lines));
    const frames = loopFrames(g);
    assert.deepEqual(frameProblems(frames), [], lines.join('; '));
    // Three variables and right sides of two symbols: a tree without a repeat on a path makes at most 8 symbols,
    // so the language is infinite exactly when it has a string of length 9 to 16.
    const words = [...G.language(g, 16)];
    const kind = !words.length ? 'empty' : words.some((w) => w.length > 8) ? 'infinite' : 'finite';
    assert.match(frames[frames.length - 1].result, new RegExp(`language is ${kind}`), lines.join('; '));
    seen[kind]++;
  }
  assert.ok(Math.min(...Object.values(seen)) > 10, JSON.stringify(seen));
});

test('operators: the tree gives the value that the brackets give', async () => {
  const { parseGrammar } = await load('grammar.ts');
  const { orderFrames } = await load('more.ts');
  const last = (rules, word) => orderFrames(parseGrammar(rules), [...word]).at(-1).result;
  const usual = ['E → E-T | T', 'T → T*F | F', 'F → d'], right = ['E → T-E | T', 'T → T*F | F', 'F → d'];
  assert.match(last(usual, '8-3-2'), /= 3$/);
  assert.match(last(right, '8-3-2'), /= 7$/);
  assert.match(last(usual, '8-2*3-1'), /= 1$/);
  assert.match(last(right, '8-2*3-1'), /= 3$/);
});
