// Graphs, live figures (docs/ui/graph-figures.md): every file is sound and stands in a lesson, and the rules agree with a
// second engine (content/gate-notes/_checks/dm/_graphs_vectors.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
const dir = path.join(root, 'content/gate-notes/dm/machines');
const files = fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === 'graph');
const itemsOf = (view) => files.filter(([, v]) => v.view === view).flatMap(([, v]) => v.items);

let seed = 47;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const python = (cases) => {
  const py = spawnSync('python3', ['content/gate-notes/_checks/dm/_graphs_vectors.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  return JSON.parse(py.stdout);
};
const pairs = (n) => many(n, (a) => many(n - a - 1, (k) => [a, a + k + 1])).flat();
const random = (n, chance) => pairs(n).filter(() => rnd(100) < chance);

test('every figure file is sound, and every one stands in a lesson', async () => {
  const { figureProblems } = await load('figures.ts');
  const lessons = path.join(dir, '../08-graph-theory');
  const text = fs.readdirSync(lessons).filter((f) => /^\d.*\.md$/.test(f)).map((f) => fs.readFileSync(path.join(lessons, f), 'utf8')).join('\n');
  assert.ok(files.length >= 20);
  for (const [name, v] of files) {
    assert.deepEqual(figureProblems(v), [], name);
    assert.ok(text.includes(`spec="${name}"`), `${name} is in no lesson`);
  }
});

test('a bad file is refused with a reason', async () => {
  const { figureProblems } = await load('figures.ts');
  const say = (view, item) => figureProblems({ kind: 'graph', view, title: 't', items: [{ name: 'x', ...item }] }).join(' ');
  assert.match(say('nothing', {}), /view must be/);
  assert.match(say('degrees', {}), /either make/);
  assert.match(say('degrees', { make: 'K99' }), /at most 16/);
  assert.match(say('degrees', { make: 'Z4' }), /not known/);
  assert.match(say('degrees', { names: 'A B', edges: 'AC' }), /no edge here/);
  assert.match(say('degrees', { names: 'A B', edges: 'AB BA' }), /stands twice/);
  assert.match(say('degrees', { make: 'C5', task: 't', want: { odd: 3 }, answer: 'never' }), /needs a why/);
  assert.match(say('degrees', { make: 'C5', task: 't', want: { regular: 4 }, answer: 'AB' }), /does not solve/);
  assert.match(say('degrees', { make: 'C5', task: 't', want: { regular: 2 }, answer: 'AB' }), /done before/);
  assert.match(say('degrees', { names: 'A B C', edges: 'AC', at: [[40, 40], [100, 40], [200, 40]] }), /runs through a vertex/);
  assert.match(say('cut', { make: 'empty4' }), /in pieces already/);
  assert.match(say('plane', { make: 'K4' }), /give flat/);
  assert.match(say('plane', { make: 'K5', flat: many(5, () => [1, 1]) }), /cannot be drawn flat/);
  assert.match(say('plane', { make: 'K4', flat: [[40, 40], [240, 40], [240, 240], [40, 240]] }), /has a crossing/);
  assert.match(say('match', { make: 'P4', start: [0, 1] }), /common end/);
  assert.match(say('rule', { rule: 'differ', n: 7, from: 3, to: 7, k: 2, pick: '1', about: 'a' }), /at most 36/);
  assert.match(say('prufer', { code: [9] }), /each a vertex/);
  assert.match(say('solid', { body: 'ball' }), /body/);
});

test('every property agrees with the second engine', async () => {
  const [g, plane, tour, paint] = await Promise.all(['net', 'plane', 'tour', 'paint'].map((f) => load(`graphs/rules/${f}.ts`)));
  const own = ['degrees', 'cut', 'span', 'colour', 'match', 'set', 'plane', 'matrix', 'walk'].flatMap(itemsOf).map((i) => g.readNet(i, i.mode === 'edges')).filter((x) => x.names.length <= 7 && !x.edges.some((e, i) => x.edges.some((f, j) => j < i && g.same(e, f))));
  const bridges = itemsOf('walk').filter((i) => i.name === 'Königsberg').map((i) => g.readNet(i, true));
  assert.ok(bridges.length && bridges.every((x) => x.edges.length === 7 && tour.euler(4, x.edges) === 'none' && tour.odd(4, x.edges).length === 4));
  const cases = [...own.map((x) => [x.names.length, x.edges]), ...many(180, () => { const n = 2 + rnd(6); return [n, random(n, 25 + rnd(65))]; })];
  python(cases.map(([n, e]) => ({ kind: 'ask', n, e }))).forEach((want, i) => {
    const [n, e] = cases[i];
    const say = JSON.stringify(e);
    const chi = paint.chromatic(n, e);
    const { small, large } = paint.maximal(n, e);
    const whole = plane.whole(n, e);
    assert.deepEqual({
      deg: g.degrees(n, e), comps: g.count(g.pieces(n, e)), tri: g.cycles(n, e, 3).length, five: g.cycles(n, e, 5).length, cutv: g.cutVertices(n, e), bridges: g.bridges(n, e), trees: g.treeCount(n, e), euler: tour.euler(n, e),
      alpha: large.length, small: small.length, matchings: paint.matchings(e), omega: paint.clique(n, e).length, poly: [1, 2, 3].map((k) => chi <= k),
      hampath: many(n, (v) => v).some((v) => tour.hamilton(n, e, [v], false)), hamcycle: !!tour.hamilton(n, e, [0], true),
      ...(whole && { lambda: g.minCut(n, e).length, kappa: g.minCutVertices(n, e)?.length ?? n - 1, planar: plane.planar(n, e) }),
    }, want, say);
    // What a figure shows is always right in itself.
    const m = paint.largest(n, e);
    assert.ok(paint.isMatching(e, m) && m.length === want.matchings.length - 1, say);
    assert.ok(paint.covers(e, paint.smallCover(n, e)), say);
    const c = paint.greedy(n, e, many(n, (v) => v));
    assert.ok(e.every(([a, b]) => c[a] !== c[b]) && Math.max(...c) <= Math.max(...want.deg), say);
    const block = whole && n > 2 && tour.tooMany(n, e);
    if (block) assert.ok(!want.hamcycle && g.count(g.pieces(n, e, block)) > block.length, say);
    const heart = plane.heart(n, e);
    if (heart) { const h = heart.edges.map((x) => e[x]); assert.ok(!plane.planar(n, h) && h.every((_, x) => plane.planar(n, h.filter((__, y) => y !== x))), say); }
    // A trail that the figure finishes uses each edge once and never jumps.
    const start = tour.odd(n, e)[0] ?? want.deg.findIndex((x) => x);
    const trail = e.length && tour.finish(n, e, [], start);
    assert.equal(!!trail, e.length > 0 && want.euler !== 'none', say);
    if (trail) { let at = start; for (const x of trail) { assert.ok(e[x].includes(at), say); at = e[x][0] === at ? e[x][1] : e[x][0]; } assert.equal(new Set(trail).size, e.length, say); }
  });
});

test('degree sequences, equal graphs and graphs told by a rule', async () => {
  const g = await load('graphs/rules/net.ts');
  const d = [...itemsOf('havel').map((i) => i.d), ...many(300, () => { const n = 2 + rnd(7); return many(n, () => rnd(n + 1)); })];
  python(d.map((x) => ({ kind: 'graphic', d: x }))).forEach((yes, i) => {
    const { rows, paid, ok } = g.havel(d[i]);
    assert.equal(ok, yes, d[i].join());
    if (ok) assert.deepEqual(g.degrees(d[i].length, paid.flatMap((l, r) => l.map((w) => [rows[r][0].v, w]))), d[i]);
  });
  const two = [...itemsOf('iso').map((i) => [g.readNet(i.first), g.readNet(i.second)]).filter(([a]) => a.names.length < 9).map(([a, b]) => [a.names.length, a.edges, b.edges]), ...many(120, () => { const n = 3 + rnd(3); const e = random(n, 50); const p = many(n, (v) => v).sort(() => rnd(3) - 1); const f = e.map(([a, b]) => [p[a], p[b]]); if (rnd(2) && f.length) f[0] = pairs(n)[rnd(pairs(n).length)]; return [n, e, f.filter((x, i) => f.findIndex((y) => g.same(x, y)) === i)]; })];
  python(two.map(([n, e, f]) => ({ kind: 'same', n, e, f }))).forEach((yes, i) => {
    const [n, e, f] = two[i];
    const map = g.match(n, e, f);
    assert.equal(!!map, yes, JSON.stringify(two[i]));
    if (map) assert.ok(e.every(([a, b]) => f.some((x) => g.same(x, [map[a], map[b]]))) && g.differ(n, e, n, f) === null);
    // Up to five vertices the figure can always say what tells two graphs apart.
    else assert.ok(g.differ(n, e, n, f), JSON.stringify(two[i]));
  });
  const petersen = itemsOf('iso').filter((i) => i.first.make === 'petersen').map((i) => g.readNet(i.second).edges);
  assert.ok(petersen.length && petersen.every((e) => g.match(10, g.readNet({ make: 'petersen' }).edges, e)));
  const told = [...new Map(itemsOf('rule').flatMap((i) => many(i.to - i.from + 1, (k) => ({ kind: 'told', rule: i.rule, size: i.from + k, k: i.k, steps: i.steps }))).map((x) => [JSON.stringify(x), x])).values()];
  python(told).forEach((want, i) => { const x = g.byRule(told[i].rule, told[i].size, told[i].k, told[i].steps); const n = x.names.length; assert.deepEqual([x.edges.length, g.degrees(n, x.edges).sort((a, b) => a - b), g.count(g.pieces(n, x.edges))], want, JSON.stringify(told[i])); });
});

test('Prüfer codes, walks, drawings and bodies', async () => {
  const [g, plane, paint, body, { trees }] = await Promise.all(['rules/net', 'rules/plane', 'rules/paint', 'rules/body', 'rules/trees'].map((f) => load(`graphs/${f}.ts`)));
  // Every code of four vertices is a tree of its own, and it comes back.
  const seen = new Set();
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) {
    const t = g.treeOf([a, b, c]);
    assert.equal(g.count(g.pieces(5, t)), 1);
    assert.deepEqual(g.codeOf(5, t).map((x) => x.to), [a, b, c]);
    seen.add(t.map((x) => [...x].sort().join('')).sort().join());
    assert.equal(plane.crossings(g.layTree(5, t), t).length, 0);
  }
  assert.equal(seen.size, 125);
  for (const i of itemsOf('span')) { const x = g.readNet(i); const n = x.names.length; assert.equal(trees(n, x.edges).length, g.treeCount(n, x.edges), i.name); }
  // The numbers of the matrix are the walks.
  for (const i of itemsOf('matrix')) { const x = g.readNet(i); const n = x.names.length; for (const k of [1, 2, 3, 4]) g.power(g.matrix(n, x.edges), k).forEach((r, a) => r.forEach((v, b) => assert.equal(g.walks(n, x.edges, a, b, k).length, v))); }
  // Faces of a flat drawing: Euler's sum, and each edge on two sides.
  for (const i of itemsOf('plane').filter((x) => x.flat)) { const x = g.readNet(i); const f = plane.faces(i.flat, x.edges); assert.equal(x.names.length - x.edges.length + f.length, 2, i.name); assert.equal(f.flat().length, 2 * x.edges.length, i.name); }
  // Colours of edges: known values.
  const chi = (make) => { const e = g.readNet({ make }).edges; return paint.chromatic(e.length, paint.lineEdges(e)); };
  assert.deepEqual(['K4', 'K5', 'K3,3', 'C5', 'petersen'].map(chi), [3, 5, 3, 3, 4]);
  // The five bodies: as many of each as Euclid counted, faces that close, and flat without a crossing.
  assert.deepEqual(Object.values(body.BODIES).map((b) => [b.v.length, b.edges.length, b.faces.length]), [[4, 6, 4], [8, 12, 6], [6, 12, 8], [20, 30, 12], [12, 30, 20]]);
  for (const b of Object.values(body.BODIES)) {
    const f = body.flat(b).map((p) => [p[0] * 100, p[2] * 100]);
    assert.equal(plane.crossings(f, b.edges).length, 0);
    assert.equal(plane.faces(f, b.edges).length, b.faces.length);
    assert.equal(plane.faces(f, b.edges)[0].slice().sort().join(), b.faces[0].slice().sort().join(), 'the top face is outside');
  }
});
