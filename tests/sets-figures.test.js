// Sets, relations and functions, live figures (docs/ui/sets-figures.md): every file is sound, every task can be done or is
// proved impossible, and the rules agree with a second engine (content/gate-notes/_checks/dm/_sets_vectors.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
const rules = (f) => load(`sets/rules/${f}.ts`);
const dir = path.join(root, 'content/gate-notes/dm/machines');
const files = fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === 'discrete');
const itemsOf = (view) => files.filter(([, v]) => v.view === view).flatMap(([, v]) => v.items);

let seed = 23;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const all = (n, m) => many(n ** m, (k) => many(m, (i) => Math.floor(k / n ** i) % n));
const python = (cases) => {
  const py = spawnSync('python3', ['content/gate-notes/_checks/dm/_sets_vectors.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  return JSON.parse(py.stdout);
};
const byPlace = (l) => [...l].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const randomRel = (n, k = n) => { const dense = 1 + rnd(4); return many(n, () => many(k, () => rnd(5) < dense)); };

test('every figure file is sound, and every one stands in a lesson', async () => {
  const { figureProblems } = await load('figures.ts');
  const lessons = path.join(dir, '../03-sets-relations-functions');
  const text = fs.readdirSync(lessons).filter((f) => /^\d.*\.md$/.test(f)).map((f) => fs.readFileSync(path.join(lessons, f), 'utf8')).join('\n');
  assert.ok(files.length >= 21);
  for (const [name, v] of files) {
    assert.deepEqual(figureProblems(v), [], name);
    assert.ok(text.includes(`spec="${name}"`), `${name} is in no lesson`);
  }
});

test('a bad file is refused with a reason', async () => {
  const { figureProblems } = await load('figures.ts');
  const say = (view, item) => figureProblems({ kind: 'discrete', view, title: 't', items: [{ name: 'x', ...item }] }).join(' ');
  assert.match(say('nothing', {}), /view must be/);
  assert.match(say('regions', { left: 'A ∪' }), /x:/);
  assert.match(say('twin', { n: 9, pairs: [] }), /1 to 5/);
  assert.match(say('twin', { n: 2, pairs: ['1>1', '2>2'], want: { reflexive: true }, task: 'x', answer: ['1>1', '2>2'] }), /done before/);
  assert.match(say('twin', { n: 2, pairs: [], want: { reflexive: true }, task: 'x', answer: ['1>1'] }), /does not solve/);
  assert.match(say('twin', { n: 2, pairs: [], want: { reflexive: true }, task: 'x', answer: 'never' }), /needs a why/);
  assert.match(say('warshall', { n: 2, pairs: ['1>1'] }), /transitive already/);
  assert.match(say('chain', { a: ['1'], b: ['2'], c: ['3'], first: [], second: ['1>1'], functions: true }), /one arrow/);
  assert.match(say('cells', { n: 3, rules: ['transitive'] }), /without transitive/);
  assert.match(say('classes', { labels: ['1', '2'] }), /either part/);
  assert.match(say('map', { f: [4], n: 3 }), /arrows/);
  assert.match(say('diagonal', { rows: ['01'] }), /7 rows/);
  assert.match(say('domino', { claim: 'nothing', about: 'x', push: [1] }), /unknown claim/);
});

test('set expressions light the same regions in both engines', async () => {
  const { readSet, regionsOf, inside } = await rules('expr');
  const make = (deep) => (!deep || !rnd(4) ? 'ABC'[rnd(3)] : !rnd(4) ? `(${make(deep - 1)})'` : `(${make(deep - 1)} ${'∪∩−Δ'[rnd(4)]} ${make(deep - 1)})`);
  const texts = [...itemsOf('regions').flatMap((i) => [i.left, i.right]).filter(Boolean), ...many(200, () => make(3))];
  // Python's operators bind in another order, so the tree is written out with all its brackets.
  const write = (e) => (e.k === 'set' ? (e.name === '∅' ? 'E' : e.name) : e.k === 'not' ? `(U - ${write(e.of)})` : `(${write(e.a)} ${{ '∪': '|', '∩': '&', '−': '-', Δ: '^' }[e.k]} ${write(e.b)})`);
  const trees = texts.map(readSet);
  const said = python(trees.map((e) => ({ kind: 'expr', sets: 3, text: write(e) })));
  trees.forEach((e, i) => {
    assert.deepEqual(regionsOf(e, 3), said[i], texts[i]);
    assert.equal(inside(e, 5), said[i].includes(5));
  });
});

test('element, subset and power set agree with the second engine', async () => {
  const { power, verdict, once } = await rules('boxes');
  const thing = (deep) => (!deep || rnd(2) ? 'abc'[rnd(3)] : once(many(rnd(3), () => thing(deep - 1))));
  const cases = many(300, () => { const set = once(many(1 + rnd(3), () => thing(2))); return { set, x: rnd(2) ? set[rnd(set.length)] : once(many(rnd(3), () => (rnd(2) ? set[rnd(set.length)] : thing(1)))) }; });
  const said = python(cases.map((c) => ({ kind: 'box', ...c })));
  cases.forEach(({ x, set }, i) => assert.deepEqual([...['in', 'sub', 'inP', 'subP'].map((a) => verdict(a, x, set).ok), power(set).length], said[i], JSON.stringify(cases[i])));
});

test('properties, closures, Warshall and composition agree with the second engine', async () => {
  const { propsOf, pairsOf, close, compose, rounds, broken, copy, readPairs, PROPS } = await rules('relation');
  const own = [...itemsOf('twin'), ...itemsOf('warshall')].map((i) => readPairs(i.pairs, i.n));
  const rels = [...own, ...many(300, () => randomRel(2 + rnd(4)))];
  const thens = rels.map((r) => randomRel(r.length));
  const said = python(rels.map((r, i) => ({ kind: 'rel', n: r.length, pairs: pairsOf(r), then: pairsOf(thens[i]) })));
  rels.forEach((r, i) => {
    const s = said[i];
    assert.deepEqual(propsOf(r), s.props);
    assert.deepEqual([pairsOf(close(r, 'transitive')), pairsOf(close(r, 'symmetric')), pairsOf(close(r, 'reflexive'))], [s.tr, s.sym, s.ref]);
    assert.deepEqual(pairsOf(compose(r, thens[i])), s.then);
    assert.deepEqual(rounds(r).map((x) => pairsOf(x.after)), s.rounds.slice(1));
    // The arrow that a figure calls missing is really missing, and adding all of them repairs the property.
    for (const p of ['reflexive', 'symmetric', 'transitive']) {
      const m = copy(r);
      for (let w; (w = broken(m, p)); ) { assert.ok(w.miss && !m[w.miss[0]][w.miss[1]] && w.have.every(([a, b]) => m[a][b])); m[w.miss[0]][w.miss[1]] = true; }
      assert.deepEqual(m, close(r, p));
    }
  });
  assert.equal(PROPS.length, 6);
});

test('the counts of relations and functions are those of a full search', async () => {
  const { countOf } = await rules('relation');
  const { amount, list } = await rules('map');
  const { count, arrangement, numberOf } = await rules('choices');
  const free = ['reflexive', 'irreflexive', 'symmetric', 'antisymmetric', 'asymmetric'];
  const sets = many(32, (k) => free.filter((_, i) => (k >> i) & 1));
  const rel = [2, 3].flatMap((n) => sets.map((r) => ({ kind: 'countRel', n, rules: r })));
  const fun = many(25, (k) => ({ kind: 'countFun', m: 1 + (k % 5), n: 1 + Math.floor(k / 5) }));
  const spots = many(15, (k) => ({ kind: 'places', n: 3, allowed: [0, 1, 2, 3].filter((b) => ((k + 1) >> b) & 1) }));
  const said = python([...rel, ...fun, ...spots]);
  rel.forEach((c, i) => assert.equal(Number(countOf(c.rules, c.n)), said[i], JSON.stringify(c)));
  fun.forEach((c, i) => {
    const want = said[rel.length + i];
    assert.deepEqual(['all', 'one', 'onto', 'both', 'up'].map((k) => amount(c.m, c.n, k).count), want, JSON.stringify(c));
    assert.deepEqual(['all', 'one', 'onto', 'both', 'up'].map((k) => list(c.m, c.n, k).length), want);
  });
  spots.forEach((c, i) => {
    assert.equal(count(c.allowed, 3), said[rel.length + fun.length + i]);
    const own = many(count(c.allowed, 3), (k) => arrangement(c.allowed, 3, k));
    assert.equal(new Set(own.map(String)).size, own.length);
    own.forEach((p, k) => assert.equal(numberOf(c.allowed, p), k));
  });
});

test('partitions, their relations and the join of two agree with the second engine', async () => {
  const { partitions, blocks, relOf, pairsOf, join, broken } = await rules('relation');
  const said = python([1, 2, 3, 4, 5].map((n) => ({ kind: 'parts', n })));
  said.forEach((want, i) => assert.deepEqual(partitions(i + 1).map((p) => blocks(p)).map((b) => JSON.stringify([...b].sort((x, y) => x[0] - y[0]))).sort(), want.map((b) => JSON.stringify(b)).sort()));
  const two = [...itemsOf('cross').map((i) => [i.rows, i.cols]), ...many(80, () => { const l = partitions(5); return [l[rnd(l.length)], l[rnd(l.length)]]; })];
  const joins = python(two.map(([p, q]) => ({ kind: 'join', n: p.length, p: blocks(p).filter((b) => b.length), q: blocks(q).filter((b) => b.length) })));
  two.forEach(([p, q], i) => { const m = relOf(join(p, q)); assert.deepEqual(byPlace(pairsOf(m)), joins[i]); assert.equal(broken(m, 'transitive'), null); });
});

test('functions: types, images and preimages agree with the second engine', async () => {
  const { oneToOne, onto, image, back } = await rules('map');
  const cases = many(200, () => { const [m, n] = [1 + rnd(5), 1 + rnd(5)]; return { f: many(m, () => rnd(n)), n, e: many(m, (i) => i).filter(() => rnd(2)), s: many(n, (i) => i).filter(() => rnd(2)) }; });
  const said = python(cases.map((c) => ({ kind: 'fun', ...c })));
  cases.forEach((c, i) => assert.deepEqual([oneToOne(c.f), onto(c.f, c.n), image(c.f, c.e), back(c.f, c.s)], said[i]));
});

test('what a figure calls impossible is impossible, and every other task has its answer', async () => {
  const { propsOf, readPairs } = await rules('relation');
  const { oneToOne, onto, after } = await rules('map');
  let never = 0;
  for (const i of itemsOf('twin').filter((x) => x.answer === 'never')) {
    never++;
    for (let k = 0; k < 2 ** (i.n * i.n); k++) {
      const p = propsOf(many(i.n, (a) => many(i.n, (b) => !!((k >> (a * i.n + b)) & 1))));
      assert.ok(!Object.entries(i.want).every(([w, v]) => p[w] === v), i.name);
    }
  }
  for (const i of itemsOf('map').filter((x) => x.answer === 'never')) {
    never++;
    assert.equal(i.sizes, 'fixed', `${i.name}: never is only proved for fixed sizes`);
    assert.ok(all(i.n, i.f.length).every((f) => oneToOne(f) !== i.want[0] || onto(f, i.n) !== i.want[1]), i.name);
  }
  const asList = (pairs, m, n) => readPairs(pairs, m, n).map((r) => r.indexOf(true));
  for (const i of itemsOf('chain').filter((x) => x.want)) {
    const [m, n, l] = [i.a.length, i.b.length, i.c.length];
    const good = (f, g) => {
      const h = after(f, g);
      const facts = { 'f one-to-one': oneToOne(f), 'f onto': onto(f, n), 'g one-to-one': oneToOne(g), 'g onto': onto(g, l), 'g∘f one-to-one': oneToOne(h), 'g∘f onto': onto(h, l) };
      return Object.entries(i.want).every(([w, v]) => { assert.ok(w in facts, w); return facts[w] === v; });
    };
    assert.ok(!good(asList(i.first, m, n), asList(i.second, n, l)), `${i.name} is done before the reader begins`);
    if (i.answer === 'never') { never++; assert.ok(all(n, m).every((f) => all(l, n).every((g) => !good(f, g))), i.name); }
    else assert.ok(good(asList(i.answer.first, m, n), asList(i.answer.second, n, l)), i.name);
  }
  assert.ok(never >= 4);
});

test('endless lists and dominoes', async () => {
  const { flipped, walk, pairNumber, powerNumber, CLAIMS, fall } = await rules('infinite');
  for (let k = 0; k < 200; k++) {
    const rows = many(7, () => many(7, () => rnd(2)).join(''));
    assert.ok(!rows.includes(flipped(rows)));
  }
  walk('pairs', 30).filter((c) => c.a + c.b < 30).forEach((c, i) => assert.equal(pairNumber(c.a, c.b), i));
  const kept = walk('fractions', 12).filter((c) => !c.skip).map((c) => (c.a + 1) / (c.b + 1));
  assert.equal(new Set(kept).size, kept.length);
  assert.equal(new Set(walk('fractions', 12).map((c) => (c.a + 1) / (c.b + 1))).size, kept.length);
  const power = many(300, (a) => many(9, (b) => powerNumber(a, b))).flat();
  assert.equal(new Set(power).size, power.length);
  many(500, (n) => n).filter((n) => (n + 1) % 512).forEach((n) => assert.ok(power.includes(n)));
  for (const i of itemsOf('domino')) {
    const c = CLAIMS[i.claim];
    // The step is really good where the figure draws an arch, checked far beyond the picture; and nothing false ever falls.
    for (let n = c.from; n < 40; n++) if (c.true(n) && i.claim !== 'horses') assert.ok(c.true(n + c.by), `${i.name}: ${n}`);
    for (let k = 0; k < 2 ** c.count; k++) assert.ok(fall(c, many(c.count, (x) => c.first + x).filter((_, x) => (k >> x) & 1)).every((n) => c.true(n)));
    assert.ok(i.push.some((n) => c.true(n)), i.name);
  }
  assert.deepEqual(fall(CLAIMS.power, [1]), [1]);
  assert.deepEqual(fall(CLAIMS.power, [5]), [5, 6, 7, 8]);
  assert.deepEqual(fall(CLAIMS.stamps, [8, 9, 10]), [8, 9, 10, 11, 12, 13, 14]);
  assert.deepEqual(fall(CLAIMS.horses, [1]), [1]);
});
