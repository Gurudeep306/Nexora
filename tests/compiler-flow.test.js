'use strict';
// Compiler Design, data flow and registers: what the figures draw is what the lessons' check scripts work out.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'compiler', f)).href);
// Written, and checked for being current, by content/gate-notes/_checks/cd/ch12_lessons.py.
const CASES = require('./fixtures/compiler-flow.json');
const python = (code, input) => {
  const r = spawnSync('python3', ['-c', code], { cwd: path.join(root, 'content', 'gate-notes', '_checks', 'cd'), input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};

test('the four analyses and the constants agree on random programs with loops', async () => {
  const { readGraph, solve, constants, tight, reused } = await load('flow/analyses.ts');
  assert.ok(CASES.length >= 60);
  for (const c of CASES) {
    const g = readGraph(c.rows);
    for (const kind of ['live', 'avail', 'reach', 'busy']) {
      const s = solve(g, kind);
      for (const b of g) assert.deepEqual([s.IN[b.name], s.OUT[b.name]].map((x) => x.map(tight).sort()), c[kind][b.name], `${kind} ${b.name}: ${c.rows.join(' | ')}`);
    }
    const v = constants(g);
    const plain = (e) => Object.fromEntries(Object.entries(e).map(([k, x]) => [k, x === undefined ? null : x === 'x' ? 'NAC' : x]));
    for (const b of g) assert.deepEqual([v.IN[b.name], v.OUT[b.name]].map(plain), c.constants[b.name], c.rows.join(' | '));
    for (const r of reused(g)) assert.ok(r.expr);
  }
});

test('walking forward from a place gives the same answer as the live sets', async () => {
  const { readGraph, walkFrom, universe } = await load('flow/analyses.ts');
  for (const c of CASES) {
    const g = readGraph(c.rows);
    for (const b of g)
      for (const x of universe(g, 'live')) {
        assert.equal(walkFrom(g, x, { block: b.name, line: 0 }).live, c.live[b.name][0].includes(x));
        assert.equal(walkFrom(g, x, { block: b.name, line: b.lines.length }).live, c.live[b.name][1].includes(x));
      }
  }
});

test('a graph that cannot be drawn is refused with a plain sentence', async () => {
  const { readGraph } = await load('flow/analyses.ts');
  for (const [rows, say] of [[[], /at least one block/], [['B1: x = 1 -> B9'], /no such block/], [['B1: x = 1', 'B1: y = 2'], /Two blocks/], [['x = 1'], /Write a block as/]]) assert.throws(() => readGraph(rows), say);
});

test('labels of expression trees are the fewest registers, on all three machines', async () => {
  const { readExpr, need } = await load('registers/expr.ts');
  const T = ['a - b', 'a * b + c', 'a - b * c', '(a + b) * (c - d)', '(a - 1) * (b + 2)', 'a * (b - (c + d))', '(a - b) + (e - (c + d))', '((a - b) - (c - d)) - (e - f)', 'a * 3 + b * c'];
  const want = python("import json, sys\nfrom _lib13 import fewest\nprint(json.dumps([[fewest(t, m) for m in ('load', 'right', 'left')] for t in json.load(sys.stdin)]))", T);
  T.forEach((t, i) => assert.deepEqual(['load', 'right', 'left'].map((m) => need(readExpr(t), m)), want[i], t));
});

test('bars, packing and colouring agree on random straight code', async () => {
  const { readProgram } = await load('flow/program.ts');
  const { ranges, held, pack, interference, fewest } = await load('registers/ranges.ts');
  let seed = 7;
  const pick = (s) => s[(seed = (seed * 48271) % 2147483647) % s.length];
  const programs = Array.from({ length: 150 }, () => [...Array.from({ length: 5 }, () => `${pick('abcd')} = ${pick('abcd')} + ${pick('abcd')}`), `return ${pick('abcd')}`]);
  const want = python("import json, sys\nfrom _lib13 import colours, edges, held, registers\nprint(json.dumps([[[len(x) for x in held(p)], registers(p), sorted(''.join(sorted(e)) for e in edges(p)), colours(edges(p)) if edges(p) else 1] for p in json.load(sys.stdin)]))", programs);
  programs.forEach((lines, i) => {
    const p = readProgram(lines);
    const rs = ranges(p);
    assert.deepEqual(held(rs, p.length), want[i][0], lines.join(' · '));
    assert.equal(new Set(pack(rs)).size, want[i][1], lines.join(' · '));
    const es = interference(p);
    assert.deepEqual(es.map((e) => [...e].sort().join('')).sort(), want[i][2], lines.join(' · '));
    assert.equal(fewest('abcd'.split(''), es), want[i][3], lines.join(' · '));
  });
});
