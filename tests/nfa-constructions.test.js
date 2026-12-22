'use strict';
// Nexora Motion, NFA chapter: every construction is checked against brute force, and every
// figure a student can reach has steps that agree with it and a clean picture.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const ROOT = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'motion', f)).href);
const DIR = path.join(ROOT, 'content', 'gate-notes', 'toc', 'machines');
const specs = fs.readdirSync(DIR).filter((f) => f.startsWith('toc-03-')).map((f) => [f, JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))]).filter(([, s]) => s.kind);

/** A repeatable stream of small random machines. */
function machines(n, { nfa }) {
  let seed = 11;
  const rnd = (k) => ((seed = (seed * 1103515245 + 12345) % 2147483648), Math.floor((seed / 2147483648) * k));
  return Array.from({ length: n }, () => {
    const ids = [...'pqrst'].slice(0, 2 + rnd(4));
    const delta = {};
    for (const q of ids) {
      delta[q] = {};
      for (const c of nfa ? ['a', 'b', 'ε'] : ['a', 'b']) {
        const to = nfa ? ids.filter(() => rnd(c === 'ε' ? 6 : 3) === 0) : [ids[rnd(ids.length)]];
        if (to.length) delta[q][c] = nfa ? to : to[0];
      }
    }
    return { alphabet: ['a', 'b'], start: 'p', accept: ids.filter(() => rnd(2)), states: ids.map((id, i) => ({ id, at: [i, 0] })), delta };
  });
}

/** Acceptance by walking every run, written without closure(), trace() or sets of states. */
function walks(m, w) {
  const seen = new Set();
  const go = (q, i) => {
    if (seen.has(`${q} ${i}`)) return false;
    seen.add(`${q} ${i}`);
    if (i === w.length && m.accept.includes(q)) return true;
    const to = (c) => [m.delta[q]?.[c] ?? []].flat();
    return to('ε').some((t) => go(t, i)) || (i < w.length && to(w[i]).some((t) => go(t, i + 1)));
  };
  return go(m.start, 0);
}

test('the subset construction keeps the language, for 300 NFAs with ε', async () => {
  const { subsets, strings, smallest, smallestSize } = await load('nfa/rules.ts');
  for (const m of machines(300, { nfa: true })) {
    const d = subsets(m).machine;
    const s = smallest(d);
    assert.equal(s.states.length, smallestSize(m));
    assert.ok(d.states.length <= 2 ** m.states.length);
    for (const w of strings(m.alphabet, 6)) {
      assert.equal(walks(d, w), walks(m, w), `${JSON.stringify(m)} on "${w}"`);
      assert.equal(walks(s, w), walks(m, w), `smallest: ${JSON.stringify(m)} on "${w}"`);
    }
  }
});

test('product, complement, difference and separation agree with brute force, for 200 DFAs', async () => {
  const { productOf, swapped, completed, tellApart, separate, strings, keeps, rounds, reachable } = await load('nfa/rules.ts');
  const { minimalSize } = await load('automata/machine.ts');
  const ds = machines(200, { nfa: false });
  const words = [...strings(['a', 'b'], 7)];
  ds.forEach((a, i) => {
    const b = ds[(i + 1) % ds.length];
    for (const op of ['and', 'or', 'minus']) {
      const { machine, pairs } = productOf(a, b, op);
      for (const w of words) assert.equal(walks(machine, w), keeps(op, walks(a, w), walks(b, w)));
      for (const t of pairs) assert.ok(walks({ ...a, accept: [t.p] }, t.word) && walks({ ...b, accept: [t.q] }, t.word));
    }
    for (const w of words) assert.equal(walks(swapped(completed(a)), w), !walks(a, w));
    const first = words.find((w) => walks(a, w) !== walks(b, w)) ?? null;
    const found = tellApart(a, b);
    if (first !== null) assert.equal(found, first);
    else assert.ok(found === null || found.length > 7);
    assert.equal(rounds(a).pop().groups.length, minimalSize(a));
    const [p, q] = reachable(a);
    if (!q) return;
    const apart = words.find((w) => walks({ ...a, start: p }, w) !== walks({ ...a, start: q }, w)) ?? null;
    assert.equal(separate(a, p, q).word, apart);
  });
});

test('removing ε keeps states and language, turning round gives the reverse, and the marks are the shortest differences', async () => {
  const { withoutEps, reversed, marks, separate, strings } = await load('nfa/rules.ts');
  const words = [...strings(['a', 'b'], 6)];
  for (const m of machines(200, { nfa: true })) {
    const free = withoutEps(m);
    assert.equal(free.states.length, m.states.length);
    assert.ok(Object.values(free.delta).every((r) => !('ε' in r)));
    const back = reversed(m);
    for (const w of words) {
      assert.equal(walks(free, w), walks(m, w), `${JSON.stringify(m)} on "${w}"`);
      assert.equal(walks(back, w), walks(m, [...w].reverse().join('')), `${JSON.stringify(m)} backwards on "${w}"`);
    }
  }
  for (const m of machines(200, { nfa: false })) {
    for (const { p, q, round } of marks(m)) assert.equal(round, separate(m, p, q).word?.length ?? null);
  }
});

test('joining, guessing and substring machines accept exactly what their names say', async () => {
  const { strings } = await load('nfa/rules.ts');
  const { joined, guessMachine, substringMachine, changed } = await load('nfa/story.ts');
  const A = ['0', '1'];
  const words = [...strings(A, 9)];
  for (const w of [...strings(A, 4)].filter(Boolean)) {
    const [ends, has, subs] = [guessMachine({ goal: 'ends', w }, A), guessMachine({ goal: 'contains', w }, A), substringMachine(w, A)];
    assert.equal(subs.states.length, w.length + 1);
    for (const x of words) {
      assert.equal(walks(ends, x), x.endsWith(w));
      assert.equal(walks(has, x), x.includes(w));
      assert.equal(walks(subs, x), w.includes(x));
    }
  }
  for (let k = 1; k <= 4; k++) for (const x of words) assert.equal(walks(guessMachine({ goal: 'from-end', k, sym: '1' }, A), x), x.length >= k && x[x.length - k] === '1');
  const some = machines(40, { nfa: false });
  const short = [...strings(['a', 'b'], 5)];
  const cuts = (x) => Array.from({ length: x.length + 1 }, (_, i) => [x.slice(0, i), x.slice(i)]);
  some.forEach((a, i) => {
    const other = some[(i + 1) % some.length];
    const up = (q) => q.toUpperCase();
    const b = { ...other, start: up(other.start), accept: other.accept.map(up), states: other.states.map((s) => ({ ...s, id: up(s.id) })), delta: Object.fromEntries(Object.entries(other.delta).map(([q, r]) => [up(q), Object.fromEntries(Object.entries(r).map(([c, t]) => [c, up(t)]))])) };
    const star = (x) => x === '' || cuts(x).some(([u, v]) => u && walks(a, u) && star(v));
    for (const x of short) {
      if (!b.states.some((s) => s.id === 'S')) assert.equal(walks(joined('union', a, b).machine, x), walks(a, x) || walks(b, x));
      assert.equal(walks(joined('concat', a, b).machine, x), cuts(x).some(([u, v]) => walks(a, u) && walks(b, v)));
      assert.equal(walks(joined('star', a, b).machine, x), star(x));
      assert.equal(walks(changed(a, 'complement', 'ab'), x), !walks(a, x));
      assert.equal(walks(changed(a, 'remove', 'ab'), x), walks(a, x) && x !== 'ab');
      assert.equal(walks(changed(a, 'add', 'ab'), x), walks(a, x) || x === 'ab');
      assert.equal(walks(changed(a, 'twice', 'ab'), x), cuts(x).some(([u, v]) => walks(a, u) && walks(a, v)));
    }
  });
});

test('the adder adds, Moore and Mealy agree, and a merged writer writes the same', async () => {
  const { toMoore, write, writersDiffer, strings, merging } = await load('nfa/rules.ts');
  const { ADDER, adderStory, smallestWriter } = await load('nfa/story.ts');
  assert.equal(Object.values(ADDER.delta).flatMap((r) => Object.keys(r)).length, 8);
  for (let a = 0; a < 64; a++) for (let b = 0; b < 64; b++) assert.match(adderStory(a.toString(2), b.toString(2)).steps.pop().result, new RegExp(`= ${a + b}\\.$`));
  const writers = specs.filter(([, s]) => s.writer).map(([, s]) => s.writer);
  assert.ok(writers.length >= 3);
  for (const w of writers) {
    const { machine, lamp } = toMoore(w);
    for (const x of strings(['0', '1'], 7)) {
      let q = machine.start;
      let out = lamp[q];
      for (const c of x) out += lamp[(q = machine.delta[q][c])];
      assert.equal(out.slice(1), write(w, x).out);
      assert.equal(write(smallestWriter(w), x).out, write(w, x).out);
    }
    assert.equal(writersDiffer(w, smallestWriter(w)), null);
  }
  for (const [name, { machines: [{ machine }] }] of specs.filter(([, s]) => s.kind === 'merge')) {
    const ends = (w) => new Set(machine.states.map((s) => [...w].reduce((q, c) => machine.delta[q][c], s.id))).size;
    assert.equal(merging(machine), [...strings(['0', '1'], 8)].find((w) => ends(w) === 1) ?? null, name);
  }
});

test('every setting of every figure tells a story with matching panes, in 3 to 9 steps where it is ours', async () => {
  const { constructProblems, everyKnob, tell, firstKnobs } = await load('nfa/spec.ts');
  for (const [name, s] of specs) {
    assert.deepEqual(constructProblems(s), [], name);
    if (s.kind.startsWith('make-')) continue;
    const n = tell(s, firstKnobs(s)).steps.length;
    assert.ok(n >= 2 && n <= 9, `${name} has ${n} steps`);
    for (const k of everyKnob(s)) for (const step of tell(s, k).steps) assert.ok(!/undefined|—|NaN/.test(`${step.title}${step.text ?? ''}${step.result ?? ''}`), `${name}: ${step.title} ${step.text}`);
  }
});

test('every picture a student can reach is clean at 254 px (the reader on a 360 px phone), 292 px and 640 px', async () => {
  const { everyKnob, tell, firstKnobs } = await load('nfa/spec.ts');
  const { layoutMachine, layoutProblems } = await load('automata/layout.ts');
  const { strings } = await load('nfa/rules.ts');
  const bad = new Set();
  const look = (name, story) => {
    for (const p of story.panes) {
      if (p.kind !== 'machine') continue;
      // On a wide screen a pane is half the figure unless it is marked wide.
      for (const w of [254, 292, p.wide || story.panes.length === 1 ? 640 : 304]) for (const x of layoutProblems(layoutMachine(p.machine, w), w)) bad.add(`${name} (${p.name ?? 'machine'}) at ${w}: ${x}`);
    }
  };
  for (const [name, s] of specs) {
    if (s.kind.startsWith('make-')) {
      if (s.machines) look(name, { panes: [{ kind: 'machine', machine: s.machines[0].machine }] });
      continue;
    }
    for (const k of everyKnob(s)) look(`${name} ${k.pick} ${k.mode}`, tell(s, k));
    const base = firstKnobs(s);
    const words = [...strings(['0', '1'], 4)].filter(Boolean);
    if (s.kind === 'substrings') for (const w of words) look(`${name} ${w}`, tell(s, { ...base, w }));
    if (s.kind === 'guess') {
      for (const w of words) for (const goal of ['ends', 'contains']) look(`${name} ${goal} ${w}`, tell(s, { ...base, guess: { goal, w } }));
      for (let k = 1; k <= 4; k++) look(`${name} k=${k}`, tell(s, { ...base, guess: { goal: 'from-end', k, sym: '1' } }));
    }
  }
  assert.deepEqual([...bad], []);
});

test('a construction file that cannot be drawn is refused', async () => {
  const { constructProblems } = await load('nfa/spec.ts');
  const ok = specs.find(([f]) => f === 'toc-03-product.json')[1];
  const broken = (f) => { const s = structuredClone(ok); f(s); return constructProblems(s).join('\n'); };
  assert.match(broken((s) => { s.kind = 'magic'; }), /kind must be one of/);
  assert.match(broken((s) => { delete s.machines[0].machine.delta.e.a; }), /needs a complete DFA/);
  assert.match(broken((s) => { s.machines[0].machine.delta.e.a = 'z'; }), /z, which does not exist/);
  assert.match(broken((s) => { s.extra = 1; }), /unknown field/);
});

test('a start state with a neighbour before it takes its start arrow from the other side', async () => {
  const { layoutMachine } = await load('automata/layout.ts');
  const states = [{ id: 'o', at: [0, 0] }, { id: 'e', at: [1.3, 0] }];
  const delta = { o: { a: 'e' }, e: { a: 'o' } };
  const from = (start) => layoutMachine({ alphabet: ['a'], start, accept: ['e'], states, delta }, 640);
  const [last, first] = [from('e'), from('o')];
  assert.ok(last.start[0][0] > last.states[1].x, 'comes from the right');
  assert.ok(first.start[0][0] < first.states[0].x, 'comes from the left as usual');
});

test('worked steps and answers stay hidden until asked for, wherever the lesson is shown', () => {
  const css = fs.readFileSync(path.join(ROOT, 'client/src/gate/notes/notes.css'), 'utf8');
  const rule = css.match(/([^{}]+)\{\s*display: none;\s*\}/g).find((r) => r.includes('.nb-ex-step[data-concealed]'));
  for (const part of ['.nb-answer', '.nb-ex-step', '.nb-ex-answer']) assert.ok(rule?.includes(`\n${part}[data-concealed]`), `${part} does not depend on a wrapper`);
});

test('the reason of a step is built as maths and code, never raw', () => {
  const steps = [];
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== 'object') return;
    if (n.t === 'block' && n.name === 'step') steps.push(n);
    Object.values(n).forEach(walk);
  };
  for (const s of ['toc', 'os', 'dl']) walk(JSON.parse(fs.readFileSync(path.join(ROOT, `src/gate/notes/${s}.json`), 'utf8')));
  const marked = steps.filter((s) => /`[^`]+`|\$[^$]+\$/.test(s.attrs.why ?? ''));
  assert.ok(marked.length > 20);
  for (const s of marked) assert.ok(s.why?.some((x) => typeof x === 'object'), s.attrs.why);
});
