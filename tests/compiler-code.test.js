'use strict';
// Compiler Design, intermediate code: the figures' engine agrees with the lessons' Python tools on many
// expressions and blocks, and the code it writes for a program does what the program does.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const engine = import(pathToFileURL(path.join(root, 'client/src/motion/compiler/icg/lang.ts')).href);

// The same numbers in every run.
let seed = 8;
const below = (n) => (seed = (seed * 48271) % 2147483647) % n;
const pick = (a) => a[below(a.length)];

function python(body, input) {
  const code = `import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/cd")\nfrom _lib08 import *\nQ = json.load(sys.stdin)\n${body}`;
  const r = spawnSync('python3', ['-B', '-c', code], { cwd: root, input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

/** An expression as a student may type it: with and without brackets. */
function expression(n) {
  if (n === 0) return (below(6) === 0 ? '-' : '') + pick(['a', 'b', 'c', 'd', '2']);
  const k = below(n);
  const e = `${expression(k)} ${pick(['+', '-', '*', '/', '^'])} ${expression(n - 1 - k)}`;
  return below(3) === 0 ? `(${e})` : e;
}

test('expressions: tree, postfix, prefix, code, triples and DAG agree with the Python tools', async () => {
  const L = await engine;
  const all = Array.from({ length: 250 }, (_, i) => expression(i % 8));
  const py = python(`print(json.dumps([{"post": post(tree(e)), "pre": pre(tree(e)), "code": [show(l) for l in code(tree(e), "x")], "triples": triples(tree(e), "x"), "dag": len(parts(tree(e)))} for e in Q]))`, all);
  all.forEach((e, i) => {
    const n = L.parse(e);
    assert.deepEqual(L.postfix(n), py[i].post, e);
    assert.deepEqual(L.prefix(n), py[i].pre, e);
    assert.deepEqual(L.shunt(e).at(-1).out, py[i].post, `one stack: ${e}`);
    assert.deepEqual(L.fromPostfix(py[i].post), n, e);
    assert.deepEqual(L.parse(L.infix(n)), n, `written again: ${e}`);
    const set = L.parse(`x = ${e}`);
    assert.deepEqual(L.tac(set).lines.map((l) => l.text), py[i].code, e);
    assert.deepEqual(L.triples(set).map((t) => t.filter(Boolean).join(' ')), py[i].triples, e);
    assert.equal(L.dag(n).nodes.length, py[i].dag, e);
  });
});

test('temporaries used again: the value stays right, and a chain needs one', async () => {
  const L = await engine;
  for (let i = 0; i < 100; i++) {
    const n = L.parse(expression(1 + (i % 6)).replace(/[/^]/g, '-'));
    const run = (o) => {
      const { lines, place } = L.tac(n, o);
      const env = { a: 3, b: 5, c: 7, d: 11 };
      for (const l of lines) L.doLine(l, env);
      return env[place] ?? Number(place);
    };
    assert.equal(run({ reuse: true }), run({}), L.infix(n));
  }
  assert.equal(L.tac(L.parse('a + b + c + d'), { reuse: true }).temps, 1);
});

const compare = () => `${pick('abc')} ${pick(['<', '>', '<=', '>=', '==', '!='])} ${pick('abc')}`;
const condition = (n) => (n === 0 ? compare() : below(5) === 0 ? `not (${condition(n - 1)})` : `(${condition(below(n))}) ${pick(['and', 'or'])} (${condition(0)})`);

test('backpatching: the same lists as the Python tools, and each list holds the blanks that are left', async () => {
  const L = await engine;
  const all = Array.from({ length: 120 }, (_, i) => condition(i % 5));
  const py = python('print(json.dumps([[[l[1] for l in b[0]], b[1], b[2]] for b in (backpatch(tree(e)) for e in Q)]))', all);
  all.forEach((e, i) => {
    const end = L.backpatch(L.parse(e)).at(-1);
    assert.deepEqual([end.code.map((c) => c.target), end.lists[0].t, end.lists[0].f], py[i], e);
  });
});

/** Does what the program says, without any code in between. */
function direct(L, prog, env) {
  const REL = { '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b };
  const v = (n) => (L.isLeaf(n) ? (/^\d/.test(n.name) ? Number(n.name) : env[n.name]) : n.op === '+' ? v(n.kids[0]) + v(n.kids[1]) : v(n.kids[0]) - v(n.kids[1]));
  const t = (n) => (n.op === 'not' ? !t(n.kids[0]) : n.op === 'and' ? t(n.kids[0]) && t(n.kids[1]) : n.op === 'or' ? t(n.kids[0]) || t(n.kids[1]) : REL[n.op](v(n.kids[0]), v(n.kids[1])));
  const all = (l) => l.forEach((s) => {
    if (s.kind === 'set') env[s.e.kids[0].name] = v(s.e.kids[1]);
    else if (s.kind === 'if') all(t(s.test) ? s.then : (s.else ?? []));
    else if (s.kind === 'while') while (t(s.test)) all(s.body);
    else do all(s.body); while (t(s.test) !== s.until);
  });
  all(prog);
  return env;
}

test('statements: the labelled code ends with the same values as the program', async () => {
  const L = await engine;
  const inner = (d) => {
    const k = d === 0 ? 0 : below(3);
    if (k === 0) return `${pick('abc')} = ${pick('abc')} ${pick('+-')} ${pick(['a', 'b', '1'])};`;
    return k === 1 ? `if (${condition(1)}) { ${inner(d - 1)} }` : `if (${condition(2)}) { ${inner(d - 1)} } else { ${inner(d - 1)} }`;
  };
  const shapes = [
    () => inner(2),
    () => `i = 0; while (i < 3) { ${inner(1)} i = i + 1; }`,
    () => `for (i = 0; i < 3; i = i + 1) { ${inner(1)} }`,
    () => `i = 0; do { ${inner(1)} i = i + 1; } while (i < 3 and ${compare()});`,
    () => `i = 0; repeat ${inner(1)} i = i + 1; until (i > 2 or ${compare()});`,
  ];
  for (let i = 0; i < 300; i++) {
    const text = shapes[i % shapes.length]();
    const prog = L.program(text);
    const start = { a: below(4), b: below(4), c: below(4) };
    const want = direct(L, prog, { ...start });
    const got = L.runCode(L.statements(prog), start).at(-1).env;
    for (const x of Object.keys(want)) assert.equal(got[x], want[x], `${x} after ${text}`);
  }
});

test('single assignment: the same names as the Python tools, and one φ too few or too many is noticed', async () => {
  const L = await engine;
  const all = Array.from({ length: 200 }, (_, i) => Array.from({ length: 1 + (i % 7) }, () => `${pick('abcd')} = ${pick('abcd')} ${pick('+-*')} ${pick('abcd')}`));
  const py = python('print(json.dumps([{"ssa": [show(l) for l in rename([read(x) for x in b])], "n": total([read(x) for x in b])} for b in Q]))', all);
  all.forEach((b, i) => {
    const code = L.assigns(b.join('\n'));
    assert.deepEqual(L.ssa(code).map((r) => r.text), py[i].ssa);
    const { made, came } = L.names(code);
    assert.equal(made.length + came.length, py[i].n, b.join('; '));
  });
  const phis = (text) => L.ssaProgram(L.program(text)).filter((r) => r.phi).map((r) => r.text);
  assert.deepEqual(phis('x = 1; y = 2; if (a > b) x = x + 1; z = x + y;'), ['x3 = φ(x2, x1)']);
  assert.deepEqual(phis('i = 0; s = 0; while (i < n) { s = s + i; i = i + 1; } r = s;').map((t) => t.replace(/^(\w)\d.*/, '$1')).sort(), ['i', 's']);
  assert.deepEqual(phis('x = 1; if (a > b) { if (a > c) x = 2; } z = x;').length, 2, 'a φ is a write, so the outer meeting point needs one too');
});

test('arrays: the multipliers are the distances in memory, by rows and by columns', async () => {
  const L = await engine;
  for (const sizes of [[4, 5], [3, 4, 5], [2, 3, 2, 4]])
    for (const byRow of [true, false]) {
      const cells = sizes.reduce((l, s) => l.flatMap((x) => Array.from({ length: s }, (_, i) => [...x, i])), [[]]);
      const key = (c) => (byRow ? c : [...c].reverse());
      cells.sort((x, y) => { const a = key(x), b = key(y), i = a.findIndex((v, j) => v !== b[j]); return i < 0 ? 0 : a[i] - b[i]; });
      const step = L.strides(sizes, 4, byRow);
      cells.forEach((c, at) => assert.equal(c.reduce((s, v, i) => s + v * step[i], 0), at * 4));
    }
});
