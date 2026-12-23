'use strict';
// The figures of "Colouring, matching and covers" work every number out in the browser. Here the same numbers come
// from the lessons' Python tools, which try everything, on 160 graphs.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/discrete/colouring/algorithms.ts')).href);

function graphs(count, most, seed) {
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: count }, (_, k) => {
    const names = [...'abcdefg'].slice(0, 2 + (k % (most - 1)));
    const p = 0.2 + 0.6 * next();
    return { names, edges: names.flatMap((a, i) => names.slice(i + 1).filter(() => next() < p).map((b) => [a, b])) };
  });
}

function python(input) {
  const code = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/dm")
from graphlib import Graph
from _lib14 import *
out = []
for g in json.load(sys.stdin):
    x = Graph(g["names"], [tuple(e) for e in g["edges"]])
    out.append({"chi": chi(x), "greedy": [c + 1 for _, c in sorted(x.greedy_colour(g["names"])[0].items())], "two": bool(bipartite(x)), "edges": chi_edges(x) if x.m() else 0,
                "matching": largest_matching(x), "matchings": matchings(x), "covers": sorted("".join(sorted(s)) for s in covers(x)), "clique": x.max_clique(),
                "maximal": sorted("".join(sorted(s)) for s in maximal_independent(x)), "ways": ways(x, 3)})
print(json.dumps(out))`;
  const r = spawnSync('python3', ['-B', '-c', code], { cwd: root, input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

const words = (sets) => sets.map((s) => [...s].sort().join('')).sort();
const apart = (m) => new Set(m.flat()).size === 2 * m.length;

test('colourings, matchings and covers agree with the check scripts on 160 graphs', async () => {
  const A = await load();
  const all = graphs(160, 7, 14);
  python(all).forEach((want, i) => {
    const g = all[i];
    const say = JSON.stringify(g);
    const greedy = A.greedy(g, g.names);
    const edges = A.edgeColours(g);
    assert.deepEqual(
      {
        chi: A.chromatic(g), greedy: g.names.map((v) => greedy.get(v)), two: !A.layers(g).odd, edges: edges.length, matching: A.largestMatching(g).length, matchings: A.matchings(g).length,
        covers: words(A.smallestCovers(g)), clique: Math.max(...A.cliques(g).map((c) => c.length)), maximal: words(A.maximalIndependent(g)), ways: A.waysToColour(g, 3),
      },
      want, say,
    );
    const best = A.colourWith(g, want.chi);
    assert.ok(g.edges.every(([a, b]) => best.get(a) !== best.get(b)), `a colouring that is not proper: ${say}`);
    assert.ok(edges.every(apart) && edges.flat().length === g.edges.length, `edges of one colour meet: ${say}`);
    // A forced walk that clashes with 3 colours means that 3 colours fail.
    if (A.forced(g, 3)) assert.ok(want.chi > 3, say);
  });
});

test('a flipped path adds one edge, and a group with too few neighbours is one', async () => {
  const A = await load();
  for (const g of graphs(80, 7, 41)) {
    const m = A.fitting(g);
    const way = A.augmenting(g, m);
    if (!way) assert.equal(m.length, A.largestMatching(g).length, JSON.stringify(g));
    else {
      const more = A.flip(m, way);
      assert.ok(more.length === m.length + 1 && apart(more), JSON.stringify(g));
    }
    const { out, odd, short } = A.tooManyPieces(g);
    assert.ok(odd.length - out.length === short && A.largestMatching(g).length * 2 === g.names.length - short, JSON.stringify(g));
    const left = g.names.filter((_, i) => i % 2 === 0);
    const sides = { names: g.names, edges: g.edges.filter(([a, b]) => left.includes(a) !== left.includes(b)) };
    const { rounds, stuck } = A.serve(sides, left);
    if (stuck) assert.ok(stuck.near.length < stuck.group.length && stuck.group.every((v) => sides.edges.every((e) => !e.includes(v) || e.some((w) => stuck.near.includes(w)))), JSON.stringify(sides));
    else assert.equal(rounds.at(-1).m.length, left.length, JSON.stringify(sides));
  }
});
