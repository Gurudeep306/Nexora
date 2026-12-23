'use strict';
// Nexora Motion automata: every family of DFA problems is complete, correct and
// as small as possible, and every step of its build says something true.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const dir = path.join(__dirname, '..', 'client', 'src', 'motion', 'automata');
const load = (f) => import(pathToFileURL(path.join(dir, f)).href);

const count = (w, c) => [...w].filter((x) => x === c).length;
const cmp = { exactly: (x, n) => x === n, 'at-least': (x, n) => x >= n, 'at-most': (x, n) => x <= n, mod: (x, n, r = 0) => x % n === r };

const holds = (when, x, y) => (when === 'both' ? x && y : when === 'either' ? x || y : x && !y);

/** The language of a family written straight from its words, never from the machine. */
function rule(f) {
  switch (f.kind) {
    case 'starts': return (s) => s.startsWith(f.w);
    case 'contains': return (s) => s.includes(f.w);
    case 'ends': return (s) => s.endsWith(f.w);
    case 'avoids': return (s) => !s.includes(f.w);
    case 'count': return (s) => cmp[f.op](f.of ? count(s, f.of) : s.length, f.n, f.r);
    case 'grid': return (s) => { const x = count(s, f.alphabet[0]) % f.m === 0, y = count(s, f.alphabet[1]) % f.n === 0; return holds(f.when, x, y); };
    case 'one-count': return (s) => { const t = count(s, f.of); return holds(f.when, t % f.m === 0, t % f.n === 0); };
    case 'product': return (s) => [...s].reduce((p, c) => p * +c, 1) % f.n === f.goal;
    case 'divisible': return (s) => (s ? parseInt(s, 2) : 0) % f.n === (f.r ?? 0);
    case 'from-end': return (s) => s.length >= f.k && s[s.length - f.k] === f.sym;
    case 'from-start': return (s) => s[f.k - 1] === f.sym && s.length - f.k >= (f.after ?? 0);
    case 'unary': return (s) => { const t = s.length, [a, b = a] = f.blocks; for (let i = 0; i * a <= t; i++) if ((t - i * a) % b === 0) return true; return false; };
    case 'first-last': return (s) => s.length > 0 && (s[0] === s[s.length - 1]) === f.same;
  }
}
function* strings(alphabet, max) {
  let layer = [''];
  for (let n = 0; n <= max; n++) { yield* layer; layer = layer.flatMap((w) => alphabet.map((c) => w + c)); }
}
const words = (n) => [...strings(['0', '1'], n)].filter((w) => w);

function families() {
  const A = ['0', '1'], out = [];
  for (const kind of ['starts', 'contains', 'ends', 'avoids']) for (const w of words(5)) out.push({ kind, w, alphabet: A });
  for (const of of [undefined, 'a']) for (const op of ['exactly', 'at-least', 'at-most']) for (let n = 1; n <= 6; n++) out.push({ kind: 'count', of, op, n, alphabet: ['a', 'b'] });
  for (const of of [undefined, 'a']) for (let n = 2; n <= 6; n++) for (let r = 0; r < n; r++) out.push({ kind: 'count', of, op: 'mod', n, r, alphabet: ['a', 'b'] });
  for (let m = 2; m <= 4; m++) for (let n = 2; n <= 4; n++) for (const when of ['both', 'either', 'not']) if (m * n <= 12) out.push({ kind: 'grid', m, n, when, alphabet: ['a', 'b'] });
  for (const when of ['both', 'either', 'not']) out.push({ kind: 'one-count', of: 'a', m: 2, n: 3, when, alphabet: ['a', 'b'] });
  for (const n of [5, 7]) for (let goal = 1; goal < n; goal++) out.push({ kind: 'product', n, goal, alphabet: ['2', '3'] });
  for (let n = 2; n <= 7; n++) for (let r = 0; r < n; r++) out.push({ kind: 'divisible', n, r });
  for (let k = 1; k <= 3; k++) out.push({ kind: 'from-end', k, sym: '1', alphabet: A }, { kind: 'from-end', k, sym: 'a', alphabet: ['a', 'b'] });
  for (let k = 1; k <= 5; k++) for (let after = 0; after <= 3 && k + after <= 6; after++) out.push({ kind: 'from-start', k, after, sym: 'a', alphabet: ['a', 'b'] });
  for (let a = 2; a <= 5; a++) for (let b = a; b <= 5; b++) out.push({ kind: 'unary', blocks: a === b ? [a] : [a, b] });
  for (const same of [true, false]) out.push({ kind: 'first-last', same, alphabet: ['a', 'b'] });
  return out;
}

test('every family gives a complete DFA for exactly its language, with the fewest states', async () => {
  const { dfaProblems, accepts, minimalSize } = await load('machine.ts');
  const { make } = await load('families.ts');
  for (const f of families()) {
    const { machine } = make(f);
    const name = JSON.stringify(f);
    assert.deepEqual(dfaProblems(machine), [], name);
    const ok = rule(f);
    for (const w of strings(machine.alphabet, machine.alphabet.length === 1 ? 40 : 9)) assert.equal(accepts(machine, w), ok(w), `${name} on "${w}"`);
    assert.equal(minimalSize(machine), machine.states.length, `${name} can be made smaller`);
  }
});

test('a build ends with the whole machine, adds every piece once, and counts its states truly', async () => {
  const { arcsOf } = await load('machine.ts');
  const { make } = await load('families.ts');
  for (const f of families()) {
    const { machine, steps } = make(f);
    const name = JSON.stringify(f);
    const states = steps.flatMap((s) => s.states ?? []);
    const arcs = steps.flatMap((s) => s.arcs ?? []).map((a) => a.join('|'));
    assert.deepEqual([...states].sort(), machine.states.map((s) => s.id).sort(), name);
    assert.deepEqual([...arcs].sort(), arcsOf(machine).map((a) => `${a.from}|${a.sym}`).sort(), name);
    assert.deepEqual([...new Set(steps.flatMap((s) => s.accept ?? []))].sort(), [...machine.accept].sort(), name);
    const said = steps.map((s) => /(\d+) states\.$/.exec(s.text)).filter(Boolean).map((m) => +m[1]);
    for (const n of said) assert.equal(n, machine.states.length, name);
    for (const s of steps) assert.ok(s.text.length <= 260 && !/[—]/.test(s.text), `${name}: ${s.title} is too long`);
    // An arrow never appears before both of its ends.
    const seen = new Set();
    for (const s of steps) {
      for (const q of s.states ?? []) seen.add(q);
      for (const [q, c] of s.arcs ?? []) assert.ok(seen.has(q) && seen.has(machine.delta[q][c]), `${name}: ${s.title} draws ${q} on ${c} too early`);
    }
  }
});

test('the shortest disagreement between two machines is found, and none when they agree', async () => {
  const { difference, accepts } = await load('machine.ts');
  const { make } = await load('families.ts');
  const A = ['0', '1'];
  const a = make({ kind: 'ends', w: '01', alphabet: A }).machine;
  const b = make({ kind: 'contains', w: '01', alphabet: A }).machine;
  assert.equal(difference(a, a), null);
  const w = difference(a, b);
  assert.equal(w.length, 3);
  assert.notEqual(accepts(a, w), accepts(b, w));
});

test('every picture is clean on a phone and on a desktop: no arrow over a state, no label on anything', async () => {
  const { layoutMachine, layoutProblems } = await load('layout.ts');
  const { make } = await load('families.ts');
  const bad = [];
  for (const f of families()) for (const w of [292, 640]) bad.push(...layoutProblems(layoutMachine(make(f).machine, w), w).map((p) => `${JSON.stringify(f)} at ${w}: ${p}`));
  assert.deepEqual(bad, []);
});

test('an NFA with ε moves runs as a set of states, and the spec check accepts it', async () => {
  const { accepts, trace } = await load('machine.ts');
  const { runFrames } = await load('frames.ts');
  const { machineSpecProblems } = await load('spec.ts');
  const { layoutMachine, layoutProblems } = await load('layout.ts');
  // a* followed by b*, joined by an ε move; and a guess on the last b.
  const machine = { alphabet: ['a', 'b'], start: 'p', accept: ['r'], states: [{ id: 'p', at: [0, 0] }, { id: 'q', at: [1.2, 0] }, { id: 'r', at: [2.4, 0] }], delta: { p: { a: 'p', ε: 'q' }, q: { b: ['q', 'r'] }, r: {} } };
  for (const w of strings(['a', 'b'], 7)) assert.equal(accepts(machine, w), /^a*b+$/.test(w), w);
  assert.deepEqual(trace(machine, 'ab'), [['p', 'q'], ['p', 'q'], ['q', 'r']]);
  assert.match(runFrames(machine, 'ba').map((f) => f.title).join(), /nowhere/);
  assert.deepEqual(machineSpecProblems({ title: 'NFA', tabs: ['run'], tries: ['ab'], machine }), []);
  for (const w of [292, 640]) assert.deepEqual(layoutProblems(layoutMachine(machine, w), w), []);
});

test('two machines read a string together and the last step names the answer', async () => {
  const { make } = await load('families.ts');
  const { compareFrames } = await load('frames.ts');
  const A = ['0', '1'];
  const a = { name: 'Ends with 01', machine: make({ kind: 'ends', w: '01', alphabet: A }).machine };
  const b = { name: 'Contains 01', machine: make({ kind: 'contains', w: '01', alphabet: A }).machine };
  assert.equal(compareFrames(a, b, '010').both.pop().text, 'Ends with 01 rejects, Contains 01 accepts.');
  assert.equal(compareFrames(a, b, '01').both.pop().title, 'Same answer');
});
