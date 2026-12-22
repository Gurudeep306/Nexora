'use strict';
// Nexora Motion, Turing machines and language classes: the rules against brute
// force, and every step a reader can reach says something true and short enough.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', f)).href);
const dir = path.join(root, 'content', 'gate-notes', 'toc', 'machines');
const specs = fs.readdirSync(dir).filter((f) => f.startsWith('toc-09-')).map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]);
const machine = (name) => specs.find(([f]) => f === `toc-09-${name}.json`)[1].machine;

function strings(alphabet, max) {
  const out = [];
  let layer = [''];
  for (let n = 0; n <= max; n++) { out.push(...layer); layer = layer.flatMap((w) => [...alphabet].map((c) => w + c)); }
  return out;
}
const said = (frames, name) => {
  assert.ok(frames.length > 0, `${name}: no steps`);
  for (const f of frames) {
    assert.ok(f.title && f.title.length <= 90, `${name}: the title “${f.title}”`);
    assert.ok(`${f.text ?? ''} ${f.result ?? ''}`.length <= 260, `${name}: “${f.title}” says too much`);
    assert.ok(!/—|undefined|null|NaN/.test(`${f.title} ${f.text ?? ''} ${f.result ?? ''}`), `${name}: “${f.title}” ${f.text}`);
  }
};

test('every figure of the chapter passes its check, and a broken one is refused', async () => {
  const { turingSpecProblems } = await load('turing/spec.ts');
  assert.ok(specs.length >= 23);
  for (const [f, s] of specs) assert.deepEqual(turingSpecProblems(s), [], f);
  const bad = structuredClone(specs.find(([f]) => f === 'toc-09-abc.json')[1]);
  bad.machine.rules.mark.a[0] = 'nowhere';
  assert.match(turingSpecProblems(bad).join(), /nowhere/);
  assert.match(turingSpecProblems({ kind: 'turing', show: 'gates', title: 'x', tries: ['ab -> c'] }).join(), /capital letter/);
});

test('the machines do what the lesson says, on every short string', async () => {
  const { runTm, output } = await load('turing/tm.ts');
  const end = (name, w) => runTm(machine(name), w).end;
  const tape = (name, w) => { const r = runTm(machine(name), w); assert.equal(r.end, 'accept', `${name} on ${w}`); return output(r.confs.at(-1)); };
  for (const w of strings('abc', 7)) { const n = w.length / 3; assert.equal(end('abc', w) === 'accept', Number.isInteger(n) && w === 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n), w); }
  for (const w of strings('ab', 9)) {
    assert.equal(end('palindrome', w) === 'accept', w === [...w].reverse().join(''), w);
    assert.equal(end('try-read-only', w), w.endsWith('a') ? 'accept' : 'reject', w);
  }
  for (const w of strings('01', 8)) {
    assert.equal(end('trace', w), w.includes('10') ? 'loop' : 'accept', w);
    assert.equal(end('try-decider', w), [...w].filter((c) => c === '1').length % 2 ? 'reject' : 'accept', w);
    if (!w) continue;
    const pad = (x, n) => x.toString(2).padStart(n, '0');
    assert.equal(tape('add-one', w), pad(parseInt(w, 2) + 1, w.length));
    assert.equal(tape('try-minus', w), pad((parseInt(w, 2) - 1 + 2 ** w.length) % 2 ** w.length, w.length));
    assert.equal(tape('try-flip', w), [...w].map((c) => (c === '0' ? '1' : '0')).join(''));
  }
  for (let n = 0; n < 9; n++) assert.equal(tape('copy', `${'1'.repeat(n)}0`), `${'1'.repeat(n)}0${'1'.repeat(n)}`);
});

test('every input a reader can type gives steps that end with the true answer', async () => {
  const { runTm } = await load('turing/tm.ts');
  const { moveFrames, changeFrames, trioFrames } = await load('turing/frames.ts');
  for (const [f, s] of specs) {
    if (s.show === 'run') for (const w of strings(s.machine.input, s.machine.input.length > 2 ? 5 : 7)) {
      const { end } = runTm(s.machine, w, 60);
      for (const frames of [moveFrames(s.machine, w, s), changeFrames(s.machine, w, s)]) {
        said(frames, `${f} on ${w}`);
        assert.equal(frames.at(-1).end, end, `${f} on ${w}`);
      }
    }
    if (s.show === 'trio') for (const w of strings('01', 6)) {
      const frames = trioFrames(s.machines, w);
      said(frames, `${f} on ${w}`);
      const yes = w.includes('1');
      assert.deepEqual(frames.at(-1).each.map((e) => e.end), [yes ? 'accept' : 'reject', yes ? 'accept' : 'open', yes ? 'accept' : 'loop'], w);
    }
  }
});

test('tracks, tree, snapshots, printers, graph and certificates agree with brute force', async () => {
  const F = await load('turing/frames.ts');
  const { accepts } = await load('automata/machine.ts');
  const { layoutMachine, layoutProblems } = await load('automata/layout.ts');
  for (const w of strings('ab', 6)) for (let k = 1; k <= w.length; k++) {
    const frames = F.tracksFrames(w, k);
    said(frames, `tracks ${w} ${k}`);
    assert.equal(frames.at(-1).tapes[1].cells.join('').replaceAll('⊔', ''), w.slice(0, k));
    assert.deepEqual(frames.at(-1).tapes.map((t) => t.head), [k, k]);
  }
  for (const w of strings('ab', 4)) {
    const levels = F.treeFrames(w, 'levels');
    said(levels, `tree ${w}`);
    said(F.treeFrames(w, 'deep'), `deep ${w}`);
    assert.equal(levels.at(-1).verdict, w.includes('aa') ? 'accept' : 'open', w);
  }
  for (const k of [1, 2, 3]) {
    const m = F.snapMachine(k);
    for (const width of [292, 640]) assert.deepEqual(layoutProblems(layoutMachine(m, width), width), [], `${k} cells at ${width}`);
    for (const w of strings('ab', 9)) {
      const frames = F.snapFrames(k, w);
      if (w.length < 5) said(frames, `snapshots ${k} ${w}`);
      const ok = [...w].filter((c) => c === 'a').length % 2 ** k === 0;
      assert.equal(frames.at(-1).verdict, ok ? 'accept' : 'reject');
      assert.equal(accepts(m, w), ok);
    }
  }
  for (const w of strings('ab', 3)) {
    const frames = F.printerFrames(w);
    said(frames, `printers ${w}`);
    const [ordered, any] = frames.at(-1).cols;
    const inside = F.isPalindrome(w);
    assert.equal(ordered.verdict, inside ? 'yes' : 'no', w);
    assert.equal(any.verdict, inside ? 'yes' : 'wait', w);
  }
  for (const x of strings('01', 3)) {
    const fx = [...x].map((c) => (c === '0' ? '1' : '0')).join('');
    const back = F.graphFrames('compute', x, '');
    said(back, `graph ${x}`);
    assert.equal(back.at(-1).cols[0].rows.at(-1).text, `${x || 'ε'}#${fx || 'ε'}`);
    for (const y of strings('01', 3)) assert.equal(F.graphFrames('test', x, y).at(-1).cols[0].verdict, y === fx ? 'yes' : 'no');
  }
  const sums = new Set([0, 3, 5, 6, 8, 9, 11, 14]);
  for (let goal = 0; goal <= 14; goal++) {
    const frames = F.subsetFrames(goal);
    said(frames, `certificates ${goal}`);
    assert.equal(frames.at(-1).cols[0].verdict, sums.has(goal) ? 'yes' : 'no', `sum ${goal}`);
  }
});

test('two stacks always spell the tape, and halt where the machine does', async () => {
  const { stacksFrames } = await load('turing/frames.ts');
  const { runTm, symbolAt } = await load('turing/tm.ts');
  for (const [f, s] of specs) if (s.show === 'stacks') for (const w of strings(s.machine.input, 6)) {
    const frames = stacksFrames(s.machine, w);
    said(frames, `${f} on ${w}`);
    assert.equal(frames.at(-1).end, runTm(s.machine, w).end);
    for (const { conf, left, right } of frames) {
      left.forEach((c, i) => assert.equal(c, symbolAt(conf, conf.head - left.length + i)));
      right.forEach((c, i) => assert.equal(c, symbolAt(conf, conf.head + right.length - 1 - i)));
      const inside = Object.keys(conf.tape).map(Number);
      assert.ok(inside.every((i) => i >= conf.head - left.length && i < conf.head + right.length), `${f} on ${w}: a symbol fell off`);
    }
  }
});

test('a derivation uses one rule at a time and ends in the string, or the search ends', async () => {
  const { deriveFrames } = await load('turing/frames.ts');
  const { parseGrammar } = await load('turing/grammar.ts');
  const { grammar, says } = specs.find(([f]) => f === 'toc-09-derive-abc.json')[1];
  const rules = parseGrammar(grammar);
  for (const w of [...strings('abc', 6), 'aaabbbccc', 'aaabbbbcc', 'abcabcabc']) if (w) {
    const frames = deriveFrames(rules, says, w);
    said(frames, w);
    const n = w.length / 3;
    const inside = Number.isInteger(n) && w === 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n);
    assert.equal(frames.at(-1).verdict, inside ? 'yes' : 'no', w);
    if (inside) assert.equal(frames.at(-1).steps, 2 * n - 1 + (n * (n - 1)) / 2);
    frames.slice(1).forEach((g, k) => {
      const [at, len] = frames[k].next;
      assert.equal(frames[k].form.slice(0, at) + rules[g.rule].right + frames[k].form.slice(at + len), g.form, w);
      assert.equal(frames[k].form.slice(at, at + len), rules[g.rule].left, w);
    });
  }
});

test('the wired boxes light the lamp that is true, and stay dark where nothing can be known', async () => {
  const { boxFrames, switchFrames } = await load('turing/frames.ts');
  for (const cls of ['REC', 'RE']) for (const a of [true, false]) for (const b of [true, false]) {
    const last = (op) => { const f = boxFrames(op, cls, a, b); said(f, `${op} ${cls} ${a} ${b}`); return f.at(-1).outer.lamp; };
    const lamp = (yes) => (yes ? 'yes' : cls === 'REC' ? 'no' : undefined);
    assert.equal(last('union'), lamp(a || b));
    assert.equal(last('intersection'), lamp(a && b));
    assert.equal(last('complement'), a ? 'no' : cls === 'REC' ? 'yes' : undefined);
    assert.equal(last('decide'), a ? 'yes' : 'no');
  }
  for (const f of ['true', 'false', 'unknown']) said(switchFrames(f), f);
});

test('every climb ends in the class the closure table gives, and the table is the one the answer keys use', async () => {
  const { CLASSES, closed, combine, complement, rankOf } = await load('turing/classes.ts');
  const { climbFrames } = await load('turing/frames.ts');
  for (const op of ['union', 'intersection', 'difference', 'concatenation']) for (const a of CLASSES) for (const b of CLASSES) {
    const { to } = combine(op, a, b);
    // The result can never be promised in a class smaller than an operand allows: A op Σ*, ∅ or {ε} gives A back.
    if (to) assert.ok(rankOf(to) >= rankOf(a), `${a} ${op} ${b}`);
    if (a === b && closed(a, op)) assert.equal(to, a, `${a} ${op} ${b}`);
    for (const notA of [false, true]) for (const notB of [false, true]) {
      const frames = climbFrames({ op, a, b, notA, notB });
      said(frames, `${notA ? 'not ' : ''}${a} ${op} ${notB ? 'not ' : ''}${b}`);
      const [x, y] = [notA ? complement(a).to : a, notB ? complement(b).to : b];
      const want = x && y ? combine(op, x, y).to : null;
      if (want) assert.equal(frames.at(-1).lit, want);
      else assert.equal(frames.at(-1).title, 'Not even RE is certain');
    }
  }
  assert.equal(complement('CFL').to, 'CSL');
  assert.equal(complement('RE').to, null);
  const py = spawnSync('python3', ['-c', 'import _closure, sys; sys.stdout.write(_closure.as_typescript())'], { cwd: path.join(root, 'content', 'gate-notes', '_checks', 'toc'), encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' } });
  assert.equal(py.status, 0, py.stderr);
  assert.equal(fs.readFileSync(path.join(root, 'client', 'src', 'motion', 'turing', 'closureTable.ts'), 'utf8'), py.stdout, 'run _closure.py --write');
});

test('a grammar gets the largest type whose rules it keeps', async () => {
  const { parseGrammar, classify } = await load('turing/grammar.ts');
  const { gateFrames } = await load('turing/frames.ts');
  const cases = {
    'S -> aS | bA, A -> b': 3, 'S -> Sa | b': 3, 'S -> aS | ε': 3, 'S -> aSb | ε': 2, 'S -> aA | ε, A -> Sb': 2, 'S -> SS | a': 2,
    'S -> aSBc | abc, cB -> Bc, bB -> bb': 1, 'S -> ε | A, A -> aAB | ab, bB -> Bb': 1, 'S -> aSB | ε, aB -> Ba': 0, 'S -> aAb, aA -> a': 0,
  };
  for (const [g, type] of Object.entries(cases)) {
    const rules = parseGrammar(g);
    assert.equal(classify(rules).type, type, g);
    said(gateFrames(rules), g);
    assert.match(gateFrames(rules).at(-1).title, new RegExp(`type ${type}$`), g);
  }
});

test('the rings hold every language once, and each quiz answer matches the picture', async () => {
  const { dropFrames } = await load('turing/frames.ts');
  for (const [f, s] of specs) if (s.show === 'rings') {
    said(dropFrames(s.drops), f);
    const ring = Object.fromEntries(s.drops.flatMap((d) => d.items).map((i) => [i.label, i.ring]));
    assert.equal(Object.keys(ring).length, s.drops.flatMap((d) => d.items).length, `${f}: a language is there twice`);
    for (const q of s.quiz ?? []) if (ring[q.label]) assert.equal(q.ring, ring[q.label], q.label);
  }
});
