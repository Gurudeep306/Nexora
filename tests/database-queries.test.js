'use strict';
// Chapters 4 and 5 of Databases: relational algebra and calculus of the figures (client/src/motion/database/rules) against the
// Python side, which works from the definitions (content/gate-notes/_checks/dbms/_lib_ra.py, _lib_rc.py), on random tables.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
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
