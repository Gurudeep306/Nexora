'use strict';
// Chapter 11, graphs and degrees: what the figures work out in the browser is what the lessons' Python tools work out,
// and the figures hold for every value a reader can set.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'discrete', f)).href);

const python = (body, input) => {
  const head = 'import itertools, json, sys\nsys.path.insert(0, "content/gate-notes/_checks/dm")\nfrom graphlib import Graph\nfrom _lib11 import *\ndata = json.load(sys.stdin)\n';
  const r = spawnSync('python3', ['-B', '-c', `${head}${body}\nprint(json.dumps(out))`], { cwd: root, input: JSON.stringify(input), encoding: 'utf8', maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};
/** The same small random graphs in every run. */
function graphs(count, most) {
  let seed = 11;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: count }, (_, k) => {
    const names = [...'abcdefgh'].slice(0, 2 + (k % (most - 1)));
    const p = 0.2 + 0.6 * next();
    return { names, edges: names.flatMap((a, i) => names.slice(i + 1).filter(() => next() < p).map((b) => [a, b])) };
  });
}

test('a degree sequence is laid off with the right verdict, for every list of up to 6 degrees', async () => {
  const { layOff } = await load('graphs/facts.ts');
  const all = [];
  const go = (seq, n) => {
    if (seq.length === n) return void all.push(seq);
    for (let d = seq.length ? seq[seq.length - 1] : n; d >= 0; d--) go([...seq, d], n);
  };
  for (let n = 1; n <= 6; n++) go([], n);
  assert.ok(all.length > 1000);
  const want = python('out = [Graph.is_graphic(s) for s in data]', all);
  all.forEach((s, i) => {
    const { graphic, rounds } = layOff(s);
    assert.equal(graphic, want[i], s.join(' '));
    // Each round gives one edge to every partner, so the edges drawn have the degrees asked for.
    if (graphic) assert.deepEqual(s.map((_, v) => rounds.reduce((t, r) => t + (r.who === v ? r.to.length : r.to.includes(v) ? 1 : 0), 0)), s);
  });
});

test('cycles, walks, matrices and line graphs agree with the check scripts', async () => {
  const F = await load('graphs/facts.ts');
  const all = graphs(60, 6);
  const want = python(`
out = []
for g in data:
    x = Graph(g["names"], [tuple(e) for e in g["edges"]])
    a = x.adjacency_matrix()
    l = x.line_graph()
    out.append([a, [cycles(x, k) for k in (3, 4, 5) if k <= x.n()], [power(a, k) for k in (1, 2, 3)], [l.n(), l.m(), l.degree_sequence()]])`, all);
  all.forEach((g, i) => {
    const a = F.adjacency(g), l = F.lineGraph(g);
    const powers = [a, F.times(a, a), F.times(F.times(a, a), a)];
    assert.deepEqual([a, [3, 4, 5].filter((k) => k <= g.names.length).map((k) => F.cycles(g, k).length), powers, [l.names.length, l.edges.length, F.degreesOf(l)]], want[i], JSON.stringify(g));
    for (const k of [1, 2, 3]) assert.deepEqual(g.names.map((p) => g.names.map((q) => F.walks(g, k, p, q).length)), powers[k - 1]);
  });
});

test('two graphs are matched exactly when they are the same graph', async () => {
  const F = await load('graphs/facts.ts');
  const some = graphs(400, 5).filter((g) => g.names.length === 5);
  const pairs = some.flatMap((g, i) => some.slice(i + 1, i + 25).map((h) => [g, h]));
  const want = python('out = [same(*(Graph(g["names"], [tuple(e) for e in g["edges"]]) for g in p)) for p in data]', pairs);
  assert.ok(want.includes(true) && want.includes(false));
  pairs.forEach(([g, h], i) => {
    const map = F.sameShape(g, h);
    assert.equal(map !== null, want[i], JSON.stringify([g, h]));
    if (!map) return;
    assert.equal(F.difference(g, h), null);
    const near = F.joined(h);
    assert.ok(new Set(Object.values(map)).size === 5 && g.edges.every(([a, b]) => near(map[a], map[b])));
  });
  // Without names: 1, 2, 4 and 11 shapes, and every named drawing belongs to one of them.
  assert.deepEqual([1, 2, 3, 4].map((n) => F.shapes(F.LETTERS.slice(0, n)).length), [1, 2, 4, 11]);
  assert.equal(F.shapes([...'abcd']).reduce((t, s) => t + s.times, 0), 64);
});

test('the neighbours of a subset are counted as in the lesson', async () => {
  const { choose, linked, subsets } = await load('graphs/facts.ts');
  for (const n of [1, 2, 3, 4, 5, 6]) {
    const all = subsets([...'abcdef'].slice(0, n));
    assert.equal(new Set(all).size, 2 ** n);
    for (const x of all)
      for (const r of [0, 1, 2, 3]) {
        const count = (rule) => all.filter((y) => linked(rule, x, y)).length;
        assert.equal(count({ share: r }), choose(x.length, r) * 2 ** (n - x.length) - (x.length === r ? 1 : 0));
        if (r) assert.equal(count({ differ: r }), choose(n, r));
      }
  }
});

test('the figures with numbers end with a graph that has the degrees they claim', async () => {
  const { viewOf } = await load('spec.ts');
  const { motion } = await import(pathToFileURL(path.join(root, 'client/src/motion/record.ts')).href);
  assert.ok(motion);
  const last = (view, data, input) => {
    const nets = viewOf(view).make(data, input).nets;
    return nets[nets.length - 1][0] ?? nets[nets.length - 1];
  };
  const degrees = (p) => p.nodes.map((v) => p.edges.filter((e) => e.id.split('>').includes(v.id)).length);
  // Every least degree and number of edges: refused exactly when no simple graph fits.
  const cases = [];
  for (let m = 6; m <= 27; m++) for (const d of [3, 4, 5]) cases.push([m, d]);
  const want = python('out = [bool([k for k in range(d + 1, 2 * m // d + 1) if comb(k, 2) >= m]) for m, d in data]', cases);
  cases.forEach(([m, d], i) => {
    const make = () => last('graphs/share', { m, d }, { m: `${m}`, d: `${d}` });
    if (!want[i]) return assert.throws(make, /No simple graph fits/);
    const p = make();
    assert.equal(p.nodes.length, Math.floor((2 * m) / d));
    assert.equal(p.nodes.reduce((t, v) => t + Number(v.label), 0), 2 * m);
  });
  for (let n = 5; n <= 8; n++)
    for (let d = 1; d <= 4; d++) {
      const p = last('graphs/regular', { n, d }, { n: `${n}`, d: `${d}` });
      assert.deepEqual([...new Set(degrees(p))], [n * d % 2 ? 0 : d], `${n} vertices of degree ${d}`);
    }
  for (let n = 3; n <= 7; n++) assert.equal(new Set(degrees(last('graphs/distinct', { n }, { n: `${n}` }))).size, n - 1);
  for (const c of [2, 3, 4]) {
    const p = last('graphs/party', { couples: c }, { c: `${c}` });
    const by = Object.fromEntries(p.nodes.map((v, i) => [v.id, degrees(p)[i]]));
    for (let k = 0; k <= 2 * c - 2; k++) assert.equal(by[k], k);
    assert.equal(by.H, c - 1);
  }
});
