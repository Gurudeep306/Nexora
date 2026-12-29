// Discrete Mathematics, live figures (docs/ui/logic-figures.md): every file is sound and every task can be done, and
// the rules agree with a second engine (content/gate-notes/_checks/dm/_live_vectors.py) on the files and on random cases.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
const dir = path.join(root, 'content/gate-notes/dm/machines');
const files = (kind) => fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === kind);

let seed = 11;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const python = (cases) => {
  const py = spawnSync('python3', ['content/gate-notes/_checks/dm/_live_vectors.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  return JSON.parse(py.stdout);
};
const formula = (deep) => (!deep || !rnd(4) ? 'pqr'[rnd(3)] : !rnd(4) ? `¬${formula(deep - 1)}` : `(${formula(deep - 1)} ${'∧∨→↔⊕'[rnd(5)]} ${formula(deep - 1)})`);
const board = (n) => {
  const at = new Set();
  while (at.size < n) at.add(`${1 + rnd(5)},${1 + rnd(5)}`);
  const pieces = [...at].map((p, i) => `${'abcdef'[i]} ${['big', 'small'][rnd(2)]} ${['red', 'blue', 'white'][rnd(3)]} ${['cube', 'ball', 'cone'][rnd(3)]} ${p}`);
  return { pieces, links: many(n * n, (i) => `${'abcdef'[Math.floor(i / n)]}>${'abcdef'[i % n]}`).filter(() => rnd(2)) };
};

test('every figure file is sound, and every one stands in a lesson', async () => {
  const { figureProblems } = await load('figures.ts');
  const lessons = ['01-propositional-logic', '02-predicate-logic'].flatMap((c) => fs.readdirSync(path.join(dir, '..', c)).filter((f) => /^\d.*\.md$/.test(f)).map((f) => fs.readFileSync(path.join(dir, '..', c, f), 'utf8'))).join('\n');
  const all = [...files('logic'), ...files('world')];
  assert.ok(all.length >= 22);
  for (const [name, v] of all) {
    assert.deepEqual(figureProblems(v), [], name);
    assert.ok(lessons.includes(`spec="${name}"`), `${name} is in no lesson`);
  }
});

test('a bad file is refused with a reason', async () => {
  const { figureProblems } = await load('figures.ts');
  const logic = (view, item) => figureProblems({ kind: 'logic', view, title: 't', items: [{ name: 'x', ...item }] });
  assert.match(logic('tree', { text: 'p →' })[0], /x:/);
  assert.match(logic('tree', { text: 'a ∧ b ∧ c ∧ d ∧ e' })[0], /letters/);
  assert.match(logic('cube', { clauses: ['p ∨ s'] })[0], /p, q and r/);
  assert.match(logic('resolve', { clauses: ['p ∨ ¬p', 'q'] })[0], /always true/);
  const world = (s) => figureProblems({ kind: 'world', title: 't', scenes: [{ name: 'x', pieces: ['a big red cube 1,1'], says: ['∀x Red(x)'], ...s }] });
  assert.deepEqual(world({}), []);
  assert.match(world({ says: ['Red(x)'] })[0], /no ∀ or ∃/);
  assert.match(world({ says: ['∀x Green(x)'] })[0], /does not know/);
  assert.match(world({ want: [true], task: 'x', answer: 'never', why: 'x' })[0], /done before/);
  assert.match(world({ want: [false], task: 'x', answer: { pieces: ['a big red cube 1,1'] } })[0], /does not solve/);
});

test('trees and tables agree with the second engine', async () => {
  const { treeOf, valuesOf } = await load('logic/rules/tree.ts');
  const { rows } = await import(pathToFileURL(path.join(root, 'client/src/gate/notes/labs/logicLogic.ts')).href);
  const texts = files('logic').flatMap(([, v]) => v.items.flatMap((i) => i.all ?? (i.text ? [i.text] : [])));
  const trees = [...texts, ...many(200, () => formula(3))].flatMap((t) => { try { return [treeOf(t)]; } catch { return []; } });
  assert.ok(trees.length > 150);
  const said = python(trees.map((t) => ({ kind: 'table', text: t.text, vars: t.vars })));
  trees.forEach((t, i) => assert.deepEqual(rows(t.vars).map((e) => valuesOf(t, e).get('')), said[i], t.text));
});

test('“try to make it false” finds a world whenever there is one, and only then', async () => {
  const { treeOf, valuesOf } = await load('logic/rules/tree.ts');
  const { settle, search } = await load('logic/rules/force.ts');
  const { rows } = await import(pathToFileURL(path.join(root, 'client/src/gate/notes/labs/logicLogic.ts')).href);
  const own = files('logic').filter(([, v]) => v.view === 'falsify').flatMap(([, v]) => v.items.map((i) => i.text));
  for (const text of [...own, ...many(400, () => formula(3))]) {
    let t;
    try { t = treeOf(text); } catch { continue; }
    for (const want of [true, false]) {
      const worlds = rows(t.vars).filter((e) => valuesOf(t, e).get('') === want);
      const { env } = settle(t, want);
      assert.equal(!!env, worlds.length > 0, `${text} ${want}`);
      if (env) assert.equal(valuesOf(t, env).get(''), want, text);
      // What is forced holds in every world that grants the wish.
      for (const m of search(t, want, []).marks) for (const e of worlds) assert.equal(valuesOf(t, e).get(m.id), m.value, `${text} at ${m.id}`);
    }
  }
});

test('arguments and clauses: the verdicts of the files and of random clauses', async () => {
  const C = await load('logic/rules/clauses.ts');
  const { premise } = await load('logic/spec.ts');
  const { argument, parse } = await import(pathToFileURL(path.join(root, 'client/src/gate/notes/labs/logicLogic.ts')).href);
  const args = files('logic').filter(([, v]) => v.view === 'argue').flatMap(([, v]) => v.items).filter((i) => i.then).map((i) => ({ kind: 'argue', premises: i.premises.map(premise), then: i.then }));
  python(args).forEach((ok, i) => assert.equal(argument(args[i].premises.map(parse), parse(args[i].then)).counter.length === 0, ok, args[i].then));
  const sets = [...files('logic').flatMap(([, v]) => v.items.flatMap((i) => (i.clauses ? [i.clauses] : []))),
    ...many(150, () => many(2 + rnd(5), () => [...new Set(many(1 + rnd(3), () => 'pqr'[rnd(3)]))].map((l) => (rnd(2) ? '¬' : '') + l).join(' ∨ ')))];
  python(sets.map((clauses) => ({ kind: 'clauses', clauses }))).forEach((dead, i) => {
    const cs = sets[i].map(C.read);
    const way = C.refute(cs);
    assert.equal(!!way, dead, sets[i].join('; '));
    assert.equal(!C.world(cs), dead);
    // Each line of the way really is the resolvent of the two it names.
    way?.forEach((l) => l.from && assert.deepEqual(C.resolve(way[l.from[0]].c, way[l.from[1]].c), l.c));
  });
});

test('the cube: a clause of 1, 2 or 3 letters cuts 4, 2 or 1 corners, and the forms give the function back', async () => {
  const { CORNERS, forbidden, forms } = await load('logic/rules/cube.ts');
  const { read } = await load('logic/rules/clauses.ts');
  assert.deepEqual(['p', 'q ∨ ¬r', '¬p ∨ ¬q ∨ r'].map((c) => forbidden(read(c)).length), [4, 2, 1]);
  const { evaluate, parse } = await import(pathToFileURL(path.join(root, 'client/src/gate/notes/labs/logicLogic.ts')).href);
  for (let i = 1; i < 255; i++) {
    const ones = i.toString(2).padStart(8, '0');
    const f = forms(ones);
    assert.equal(f.dnf.length + f.cnf.length, 8);
    const [d, c] = [parse(f.dnf.map((t) => `(${t})`).join(' ∨ ')), parse(f.cnf.map((t) => `(${t})`).join(' ∧ '))];
    CORNERS.forEach((e, k) => { assert.equal(evaluate(d, e), ones[k] === '1'); assert.equal(evaluate(c, e), ones[k] === '1'); });
  }
});

test('all 1,024 kits: what grows, Post’s rule and the second engine agree', async () => {
  const { OPS, grow, complete } = await load('logic/rules/kit.ts');
  const kits = many(1024, (m) => OPS.filter((_, i) => (m >> i) & 1).map((o) => o.id));
  python(kits.map((kit) => ({ kind: 'kit', kit }))).forEach((n, i) => {
    assert.equal(grow(kits[i]).length, n, kits[i].join());
    assert.equal(complete(kits[i]), n === 16, kits[i].join());
  });
});

test('the small world: sentences agree with the second engine, and the check tells the same story', async () => {
  const { check, holds, sentence, worldOf } = await load('logic/rules/world.ts');
  const scenes = files('world').flatMap(([, v]) => v.scenes);
  const says = [...new Set([...scenes.flatMap((s) => s.says), '∀x ∃y (Bigger(x, y) ∨ Behind(x, y))', '∃x ∀y (x = y ∨ InFront(x, y))', '∀x (Cone(x) ↔ ¬Small(x))', '∃!x ∃y RightOf(x, y)'])];
  const cases = [...scenes, ...scenes.flatMap((s) => (s.answer && s.answer !== 'never' ? [s.answer] : [])), ...many(120, () => board(1 + rnd(5)))].map(({ pieces, links }) => ({ kind: 'world', pieces, links: links ?? [], says }));
  python(cases).forEach((got, i) => {
    const w = worldOf(cases[i].pieces, cases[i].links);
    says.forEach((t, k) => {
      const e = sentence(t);
      assert.equal(holds(e, w), got[k], `${t} in ${cases[i].pieces.join('; ')} ${cases[i].links}`);
      const c = check(e, w);
      assert.equal(c.ok, got[k]);
      assert.ok(c.looks.length >= 1 && c.looks.length <= w.pieces.length + 1);
    });
  });
});

test('“never” is true: no world with up to three pieces, nor any random larger one, does the task', async () => {
  const { holds, sentence, worldOf } = await load('logic/rules/world.ts');
  const kinds = ['big', 'small'].flatMap((s) => ['red', 'blue'].flatMap((c) => ['cube', 'ball'].map((k) => `${s} ${c} ${k}`)));
  const never = files('world').flatMap(([, v]) => v.scenes).filter((s) => s.answer === 'never');
  assert.ok(never.length >= 6);
  for (const s of never) {
    const fs2 = s.says.map(sentence);
    const does = (w) => fs2.every((e, i) => holds(e, w) === s.want[i]);
    const arrows = s.says.some((t) => t.includes('R('));
    for (let n = 1; n <= 3; n++) {
      const name = (i, k) => `${'abc'[i]} ${kinds[k]} ${i + 1},1`;
      const all = arrows
        ? many(2 ** (n * n), (m) => worldOf(many(n, (i) => name(i, 0)), many(n * n, (b) => `${'abc'[Math.floor(b / n)]}>${'abc'[b % n]}`).filter((_, b) => (m >> b) & 1)))
        : many(kinds.length ** n, (m) => worldOf(many(n, (i) => name(i, Math.floor(m / kinds.length ** i) % kinds.length))));
      for (const w of all) assert.ok(!does(w), `${s.name}: ${JSON.stringify(w)}`);
    }
    for (let k = 0; k < 300; k++) { const b = board(4 + rnd(3)); assert.ok(!does(worldOf(b.pieces, b.links)), s.name); }
  }
});
