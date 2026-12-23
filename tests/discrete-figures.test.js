'use strict';
// Discrete Mathematics figures: the shared tools agree with the lessons' Python tools, every figure is sound
// for everything it offers, and what the recorder draws moves cleanly at phone and page width.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { midframes, rest } = require('./helpers/motion-check');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', f)).href);

test('degrees, components and complements agree with the check scripts on 200 graphs', async () => {
  const G = await load('discrete/graph.ts');
  let seed = 7;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const graphs = Array.from({ length: 200 }, (_, k) => {
    const names = [...'abcdefgh'].slice(0, 1 + (k % 8));
    const p = next();
    return { names, edges: names.flatMap((a, i) => names.slice(i + 1).filter(() => next() < p).map((b) => [a, b])) };
  });
  const py = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/dm")
from graphlib import Graph
out = []
for g in json.load(sys.stdin):
    x = Graph(g["names"], [tuple(e) for e in g["edges"]])
    out.append([[x.degree(v) for v in g["names"]], sorted(sorted(c) for c in x.components()), sorted(sorted([u, v]) for _, u, v in x.complement().edges)])
print(json.dumps(out))`;
  const r = spawnSync('python3', ['-B', '-c', py], { cwd: root, input: JSON.stringify(graphs), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((want, i) => {
    const g = graphs[i];
    assert.deepEqual([g.names.map((v) => G.degree(g, v)), G.components(g).sort(), G.complement(g).edges.map((e) => [...e].sort()).sort()], want, JSON.stringify(g));
  });
});

test("a reader's graph is read, and refused with a plain sentence", async () => {
  const { readGraph } = await load('discrete/graph.ts');
  assert.deepEqual(readGraph('cb a-b, d'), { names: ['a', 'b', 'c', 'd'], edges: [['c', 'b'], ['a', 'b']] });
  assert.deepEqual(readGraph('v1-v2').names, ['v1', 'v2']);
  assert.equal(readGraph('aa ab ab', { loops: true, multi: true }).edges.length, 3);
  for (const [text, say] of [['', /at least one/], ['abc', /not an edge/], ['aa', /no loops/], ['ab ba', /twice/], ['ab cd ef gh ij', /at most 8/]]) assert.throws(() => readGraph(text), say);
});

test('set expressions are read with their brackets and worked out region by region', async () => {
  const { readSets, inside, setText } = await load('discrete/setexpr.ts');
  const { regions } = await load('discrete/venn/venn.ts');
  const all = regions(['A', 'B', 'C']);
  assert.equal(new Set(all).size, 8);
  const same = (x, y) => assert.deepEqual(all.map((r) => inside(readSets(x), r)), all.map((r) => inside(readSets(y), r)), `${x} = ${y}`);
  same("(A ∪ B)'", "A' ∩ B'");
  same('A - (B | C)', '(A - B) & (A - C)');
  same('A ⊕ B', '(A ∪ B) − (A ∩ B)');
  same('A ∩ B ∪ C', '(A ∩ B) ∪ C');
  assert.deepEqual(all.filter((r) => inside(readSets('A − B − C'), r)), ['A']);
  assert.equal(setText(readSets("(A∪B)'∩C")), "(A ∪ B)' ∩ C");
  for (const bad of ['', 'A ∪', '(A', 'A B', 'D']) assert.throws(() => readSets(bad));
});

test('the usual drawings are clean: no edge through a dot, no crossing where there need be none', async () => {
  const [G, N, L] = await Promise.all(['discrete/graph.ts', 'discrete/net/net.ts', 'discrete/net/layout.ts'].map(load));
  const { motion } = await load('record.ts');
  const net = (at, edges) => new N.Net(motion({ id: 'x', eyebrow: '', title: '' }), at, edges).picture();
  const loop = (v) => v.map((a, i) => [a, v[(i + 1) % v.length]]);
  const [o, n] = [[...'abcde'], [...'fghij']];
  const cube = net(G.cube([...'abcd'], [...'efgh']), [...loop([...'abcd']), ...loop([...'efgh']), ...[0, 1, 2, 3].map((i) => ['abcd'[i], 'efgh'[i]])]);
  const petersen = net(G.petersen(o, n), [...loop(o), ...o.map((v, i) => [v, n[i]]), ...n.map((v, i) => [v, n[(i + 2) % 5]])]);
  const wheel = net(G.wheel('o', o), [...loop(o), ...o.map((v) => ['o', v])]);
  for (const p of [cube, petersen, wheel]) {
    assert.deepEqual(L.netProblems([p]), []);
    assert.ok(L.frameNets([p], 238).need <= 238);
  }
  assert.deepEqual([cube, wheel].map((p) => L.crossings(p).length), [0, 0]);
  assert.ok(L.crossings(petersen).length >= 2);
  // Every order of divisors up to 60 stands upwards and has no edge through a number.
  for (let k = 2; k <= 60; k++) {
    const d = Array.from({ length: k }, (_, i) => i + 1).filter((x) => k % x === 0);
    const covers = d.flatMap((a) => d.filter((b) => a < b && b % a === 0 && !d.some((c) => c > a && c < b && c % a === 0 && b % c === 0)).map((b) => [`${a}`, `${b}`]));
    const at = G.levels(d.map(String), covers);
    for (const [a, b] of covers) assert.ok(at[a][1] > at[b][1]);
    assert.deepEqual(L.netProblems([net(at, covers)]), [], `divisors of ${k}`);
  }
});

/** Every discrete figure of the notes. */
const files = () =>
  fs.readdirSync(path.join(root, 'content/gate-notes')).flatMap((s) => {
    const dir = path.join(root, 'content/gate-notes', s, 'machines');
    return fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => [`${s}/${f}`, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]) : [];
  }).filter(([, v]) => v.kind === 'discrete');

test('every figure is sound for everything it offers and moves cleanly', async () => {
  const [S, V, L, C, R] = await Promise.all(['discrete/spec.ts', 'compiler/view.ts', 'layout.ts', 'choreo.ts', 'route.ts'].map(load));
  const mods = { L, C, R };
  assert.ok(files().length > 0);
  for (const [name, spec] of files()) {
    assert.deepEqual(S.discreteProblems(spec), [], name);
    const view = S.viewOf(spec.view), data = spec.data ?? {};
    if (!view.make) continue;
    for (const input of V.offered(view.controls?.(data) ?? [])) {
      const l = view.make(data, input);
      for (const own of [l.nets, l.venns]) if (own) assert.equal(own.length, l.frames.length, name);
      if (!l.frames.some((f) => f.structures.length)) continue;
      for (const w of [238, 640]) {
        const bad = [...rest(mods, l.frames, w, name, { foresight: true }), ...midframes(mods, l.frames, w, name, { foresight: true, ink: true })];
        assert.deepEqual(bad.slice(0, 5), [], `${name} with ${JSON.stringify(input)}`);
      }
    }
  }
});

test('a figure below the bar is refused', async () => {
  const [{ discreteProblems, ownStage }, { Net }, { Venn }, { motion }, { circle }] = await Promise.all(['discrete/spec.ts', 'discrete/net/net.ts', 'discrete/venn/venn.ts', 'record.ts', 'discrete/graph.ts'].map(load));
  const run = { kind: 'discrete', view: 'graphs/degrees', title: 'T', data: { tries: ['ab bc'] } };
  assert.deepEqual(discreteProblems(run), []);
  const said = (patch) => discreteProblems({ ...run, ...patch }).join('\n');
  assert.match(said({ view: 'graphs/none' }), /does not exist/);
  assert.match(said({ data: { tries: ['abc'] } }), /not an edge/);
  const paint = { kind: 'discrete', view: 'colouring/paint', title: 'T', data: { graph: 'ab bc ca', colours: 3, answer: 'a=1,b=2,c=3' } };
  assert.deepEqual(discreteProblems(paint), []);
  assert.match(discreteProblems({ ...paint, data: { ...paint.data, answer: 'a=1,b=1,c=3' } }).join(), /refuses its own answer/);
  const m = () => motion({ id: 'x', eyebrow: '', title: '' });
  const bad = (n) => ownStage(n.step('a', 'b').done(), 238).bad.join('\n');
  assert.match(bad(new Net(m(), { a: [0, 0], b: [1, 0], c: [2, 0] }, [['a', 'c']])), /runs through b/);
  assert.match(bad(new Net(m(), circle(['a', 'b', 'c', 'd']), [['a', 'c', '12'], ['b', 'd', '15']])), /“12” touches “15”/);
  assert.match(bad(new Venn(m(), { A: 'A', B: 'B' }).text('AC', '3')), /no region “AC”/);
  assert.match(bad(new Venn(m(), { A: 'A', B: 'B', C: 'C' }).text('AB', '1, 2, 3')), /does not fit/);
});
