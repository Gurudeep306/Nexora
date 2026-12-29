'use strict';
// Chapters 4 and 5 of Databases: relational algebra and calculus of the figures (client/src/motion/database/rules) against the
// Python side, which works from the definitions (content/gate-notes/_checks/dbms/_lib_ra.py, _lib_rc.py), on random tables.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/database', f)).href);
const python = (lib, input) => JSON.parse(execFileSync('python3', ['-B', path.join(root, 'content/gate-notes/_checks/dbms', lib), '--json'], { input: JSON.stringify(input), encoding: 'utf8', maxBuffer: 1 << 26 }));
let seed = 7;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const one = (a) => a[rnd(a.length)];
const some = (n, f) => Array.from({ length: n }, f);

/** r(A, B), s(B, C), t(A, B), u(B) with few values, so that rows meet; now and then a NULL. */
const tables = () => {
  const v = () => (rnd(12) ? 1 + rnd(3) : null);
  const rows = (cols) => some(rnd(6), () => cols.map(v)).filter((r, i, a) => a.findIndex((x) => String(x) === String(r)) === i);
  return { r: [['A', 'B'], rows('AB'.split(''))], s: [['B', 'C'], rows('BC'.split(''))], t: [['A', 'B'], rows('AB'.split(''))], u: [['B'], rows(['B'])] };
};
const cond = (cols, deep = 2) => {
  if (deep && !rnd(3)) return `(${cond(cols, deep - 1)}) ${one(['and', 'or'])} (${cond(cols, deep - 1)})`;
  if (deep && !rnd(6)) return `not (${cond(cols, deep - 1)})`;
  return rnd(8) ? `${one(cols)} ${one(['=', '<>', '<', '<=', '>', '>='])} ${rnd(2) ? one(cols) : 1 + rnd(3)}` : `${one(cols)} is null`;
};
/** A random expression with columns A and B. */
const ab = (n) => {
  if (!n) return one(['r', 't']);
  return one([
    () => `select[${cond(['A', 'B'])}](${ab(n - 1)})`,
    () => `(${ab(n - 1)}) ${one(['union', 'minus', 'intersect'])} (${ab(n - 1)})`,
    () => `project[A, B]((${ab(n - 1)}) join s)`,
    () => `project[A, C]((${ab(n - 1)}) ${one(['left', 'right', 'full'])} join s)`.replace('project[A, C]', 'rename[C -> B]project[A, C]').replace(/^rename\[C -> B\](.*)$/, 'rename[C -> B]($1)'),
    () => `(${ab(n - 1)}) ${one(['semijoin', 'antijoin'])} s`,
    () => `project[p.A, q.B](rename[p](${ab(n - 1)}) join[p.A = q.A ${one(['and', 'or'])} p.B ${one(['<', '<>', '='])} q.B] rename[q](${ab(n - 1)}))`,
  ])();
};
const query = () => one([
  () => ab(3), () => `(${ab(2)}) divide u`, () => `project[A](${ab(2)})`, () => `(${ab(1)}) join s`, () => `(${ab(1)}) full join s`,
  () => `project[r.A, C](r times s)`, () => `group[A; count(*) -> n, sum(B) -> m, max(B) -> k](${ab(1)})`, () => `group[; count(B), min(A), avg(B)](${ab(1)})`,
])();
const sorted = (rows) => rows.map((r) => JSON.stringify(r)).sort();

test('algebra: the figures and the definitions give the same rows, as sets and as bags', async () => {
  const A = await load('rules/algebra.ts');
  const cases = some(1200, (_, i) => ({ text: query(), tables: tables(), bag: i % 3 === 0 }));
  const said = python('_lib_ra.py', cases);
  let full = 0;
  cases.forEach((c, i) => {
    const db = Object.fromEntries(Object.entries(c.tables).map(([n, [cols, rows]]) => [n, { cols: cols.map((name) => ({ name })), rows: rows.map((cells, k) => ({ id: String(k), cells, from: [] })) }]));
    const e = A.parse(c.text);
    const got = A.run(e, db, c.bag).out;
    assert.ok(!said[i].error, `${c.text}: ${said[i].error}`);
    assert.deepEqual(got.cols.map((x) => x.name), said[i].cols, c.text);
    assert.deepEqual(sorted(got.rows.map((r) => r.cells)), sorted(said[i].rows), JSON.stringify(c));
    assert.equal(new Set(got.rows.map((r) => r.id)).size, got.rows.length, c.text);
    if (got.rows.length) full += 1;
  });
  assert.ok(full > 500, `${full} answers with rows`);
});

test('algebra: what cannot be read or worked out is said in a sentence', async () => {
  const A = await load('rules/algebra.ts');
  const r = { cols: [{ name: 'A' }, { name: 'B' }], rows: [{ id: '1', cells: [1, 'x'], from: [] }] };
  const said = (t) => { try { A.run(A.parse(t), { r, s: { cols: [{ name: 'A' }], rows: [] } }); return ''; } catch (e) { return e.message; } };
  assert.equal(said('π[A](r)'), '');
  for (const [t, m] of [['', /Write an expression/], ['π[A](r', /“\)” is missing/], ['σ[A](r)', /compares two things/], ['π[C](r)', /no column C/], ['q', /no table q/], ['r ∪ s', /same columns/], ['r × r', /another name/], ['π[A](r × s)', /Two columns are called A/], ['σ[A < B](r)', /cannot be put in order/], ['r § s', /cannot read/]]) assert.match(said(t), m, t);
});

/** A random formula of tuple calculus about the variables given ([name, table]), and one of domain calculus about values. */
const COLS = { r: ['A', 'B'], t: ['A', 'B'], s: ['B', 'C'], u: ['B'] };
let names = 0;
const sign = () => one(['=', '=', '≠', '<', '≤', '>', '≥']);
const tuple = (vars, deep) => {
  const read = () => { const [v, t] = one(vars); return `${v}.${one(COLS[t])}`; };
  const next = `v${++names}`;
  const table = one(['r', 's', 't', 'u']);
  if (!deep || !rnd(4)) return `${read()} ${sign()} ${rnd(3) ? read() : 1 + rnd(3)}`;
  return one([
    () => `(${tuple(vars, deep - 1)} ${one(['∧', '∨', '⇒'])} ${tuple(vars, deep - 1)})`,
    () => `¬(${tuple(vars, deep - 1)})`,
    () => `${one(['∃', '∀'])}${next} ∈ ${table} (${tuple([...vars, [next, table]], deep - 1)})`,
    () => `∃${next} (${table}(${next}) ∧ ${tuple([...vars, [next, table]], deep - 1)})`,
    () => `∀${next} (¬${table}(${next}) ∨ ${tuple([...vars, [next, table]], deep - 1)})`,
  ])();
};
const domain = (vars, deep) => {
  const [table, n] = one([['r', 2], ['s', 2], ['t', 2], ['u', 1]]);
  const next = `v${++names}`;
  if (!deep || !rnd(4)) return rnd(3) ? `⟨${some(n, () => (rnd(5) ? one(vars) : 1 + rnd(3))).join(', ')}⟩ ${rnd(4) ? '∈' : '∉'} ${table}` : `${one(vars)} ${sign()} ${rnd(3) ? one(vars) : 1 + rnd(3)}`;
  return one([
    () => `(${domain(vars, deep - 1)} ${one(['∧', '∧', '∨', '⇒'])} ${domain(vars, deep - 1)})`,
    () => `¬(${domain(vars, deep - 1)})`,
    () => `${one(['∃', '∃', '∀'])}${next} (${domain([...vars, next], deep - 1)})`,
  ])();
};
const calculus = () => one([
  () => { const t = one(['r', 's']); return `{ v0.${one(COLS[t])} | v0 ∈ ${t} ∧ ${tuple([['v0', t]], 3)} }`; },
  () => `{ x | ∃v0 ∈ r (x.A = v0.B ∧ ${tuple([['v0', 'r'], ['x', 'r']], 2).replace(/x\.B/g, 'x.A')}) }`,
  () => `{ x | ¬(x ∈ ${one(['r', 'u'])}) }`,
  () => `{ ⟨v0⟩ | ${domain(['v0'], 3)} ∧ v0 = v0 }`,
  () => `{ ⟨v0, v1⟩ | ⟨v0, v1⟩ ∈ ${one(['r', 's'])} ∧ ${domain(['v0', 'v1'], 3)} }`,
])();

test('calculus: the figures and the definitions give the same rows, also in a world with more values', async () => {
  const C = await load('rules/calculus.ts');
  // Calculus has no NULL.
  const cases = some(1200, () => ({ text: calculus(), outside: one([[], ['new'], ['new', 99]]), tables: Object.fromEntries(Object.entries(tables()).map(([n, [cols, rows]]) => [n, [cols, rows.filter((r) => !r.includes(null))]])) }));
  const said = python('_lib_rc.py', cases);
  let full = 0;
  cases.forEach((c, i) => {
    const db = Object.fromEntries(Object.entries(c.tables).map(([n, [cols, rows]]) => [n, { cols: cols.map((name) => ({ name })), rows: rows.map((cells, k) => ({ id: String(k), cells, from: [] })) }]));
    assert.ok(!said[i].error, `${c.text}: ${said[i].error}`);
    const q = C.parse(c.text);
    const got = C.answer(q, C.world(db, q, c.outside));
    assert.deepEqual(sorted(got.rows), sorted(said[i].rows), JSON.stringify(c));
    // What is shown can be read again and says the same.
    const again = C.parse(C.showQuery(q));
    assert.deepEqual(sorted(C.answer(again, C.world(db, again, c.outside)).rows), sorted(got.rows), c.text);
    if (got.rows.length) full += 1;
  });
  assert.ok(full > 500, `${full} answers with rows`);
});

test('calculus: what cannot be read or has no meaning is said in a sentence', async () => {
  const C = await load('rules/calculus.ts');
  const db = { r: { cols: [{ name: 'A' }, { name: 'B' }], rows: [{ id: '1', cells: [1, 'x'], from: [] }] } };
  const said = (t) => { try { const q = C.parse(t); C.answer(q, C.world(db, q)); return ''; } catch (e) { return e.message; } };
  assert.equal(said('{ t.A | t ∈ r }'), '');
  // Two variables of one name are two variables.
  assert.equal(C.showQuery(C.parse('{ t.A | t ∈ r ∧ ∃t ∈ r (t.B = 1) }')), '{ t.A | t ∈ r ∧ ∃t′ ∈ r (t′.B = 1) }');
  for (const [t, m] of [['', /Write a query/], ['{ t.A | t ∈ r', /“}” is missing/], ['{ t.C | t ∈ r }', /no column C/], ['{ t | t ∈ q }', /no table q/], ['{ t | t ∈ r ∧ s.A = 1 }', /s has no ∃ or ∀/], ['{ ⟨a⟩ | ⟨a⟩ ∈ r }', /2 columns/], ['{ ⟨a, c⟩ | ∃b (⟨a, b⟩ ∈ r) }', /Nothing is said about c/], ['{ t | t.A }', /comparison is missing/]]) assert.match(said(t), m, t);
});

test('one question, four languages: PostgreSQL gives the names that algebra and both calculi give', async () => {
  const [A, C, T] = [await load('rules/algebra.ts'), await load('rules/calculus.ts'), await load('algebra/tables.ts')];
  const client = createRequire(path.join(root, 'client/package.json'));
  const { PGlite } = await import(pathToFileURL(client.resolve('@electric-sql/pglite')).href);
  const d = JSON.parse(fs.readFileSync(path.join(root, 'content/gate-notes/dbms/machines/dbms-05-tup-four.json'), 'utf8')).data;
  const last = d.steps.at(-1);
  const pg = await PGlite.create();
  await pg.exec(fs.readFileSync(path.join(root, 'client/src/sql/data/railway.sql'), 'utf8'));
  const agree = async (tables, want) => {
    const { db } = T.load(tables);
    const rows = (await pg.query(last.sql)).rows.map((r) => Object.values(r));
    assert.deepEqual(sorted(rows), sorted(want.map((x) => [x])));
    assert.deepEqual(sorted(A.run(A.parse(last.algebra), db).out.rows.map((r) => r.cells)), sorted(rows));
    for (const l of ['tuple', 'domain']) {
      const q = C.parse(last[l]);
      assert.deepEqual(sorted(C.answer(q, C.world(db, q)).rows), sorted(rows), l);
    }
  };
  const whole = Object.fromEntries(Object.entries(d.tables).map(([n, g]) => [n, { of: g.of, cols: g.cols }]));
  await agree(whole, ['Asha Verma', 'Ravi Kumar', 'Divya Rao']);
  // The rows of the figure alone: tables of this session with the same names stand in front of the real ones.
  const { db } = T.load(d.tables);
  for (const [n, { cols, rows }] of Object.entries(db)) {
    await pg.exec(`CREATE TEMP TABLE ${n} AS SELECT ${cols.map((c) => c.name).join(', ')} FROM public.${n} WHERE false`);
    const places = cols.map((_, i) => `$${i + 1}`).join(', ');
    for (const r of rows) await pg.query(`INSERT INTO ${n} VALUES (${places})`, r.cells);
  }
  await agree(d.tables, ['Asha Verma', 'Ravi Kumar']);
  await pg.close();
});
