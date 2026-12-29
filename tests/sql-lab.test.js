'use strict';
// The SQL editor's database: runs scripts, takes a SELECT apart, checks answers (client/src/sql/).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const client = path.join(root, 'client');
const load = (f) => import(pathToFileURL(path.join(client, 'src', f)).href);
const data = (n) => fs.readFileSync(path.join(client, 'src/sql/data', `${n}.sql`), 'utf8');

let lab, pg;
test.before(async () => {
  const { PGlite } = await import(pathToFileURL(createRequire(path.join(client, 'package.json')).resolve('@electric-sql/pglite')).href);
  pg = await PGlite.create();
  lab = new (await load('sql/lab.ts')).Lab(pg);
});
test.after(() => pg?.close());

test('every sample database loads, and every example of the editor runs and can be shown step by step, or shows a plan', async () => {
  const [{ EXAMPLES }, { lens }] = await Promise.all([load('sql/examples.ts'), load('motion/sql/lens.ts')]);
  for (const [db, list] of Object.entries(EXAMPLES)) {
    await lab.open(data(db));
    for (const e of list) {
      const ran = await lab.run(e.sql);
      assert.equal(ran.error, undefined, `${db}, ${e.name}`);
      assert.ok(ran.outcomes[0].rows.length, `${db}, ${e.name}: no rows`);
      // A plan is the answer itself; there is no SELECT to draw.
      if (e.sql.startsWith('EXPLAIN')) {
        assert.match(ran.outcomes.at(-1).rows.flat().join('\n'), /Scan/, `${db}, ${e.name}: no plan`);
        continue;
      }
      const t = await lab.trace(e.sql.replace(/;\s*$/, ''));
      assert.ok(!('no' in t), `${db}, ${e.name}: ${t.no}`);
      assert.ok(lens(t).panels.length >= 2, `${db}, ${e.name}`);
    }
  }
});

test('the last step of the drawing holds the rows PostgreSQL prints', async () => {
  const { lens } = await load('motion/sql/lens.ts');
  await lab.open(data('college'));
  const cell = (c) => (c !== null && typeof c === 'object' ? c.v : c);
  for (const sql of [
    'SELECT d.name, count(s.roll) AS n FROM department d LEFT JOIN student s USING (dept_id) GROUP BY d.name ORDER BY n DESC, d.name',
    'SELECT name, rank() OVER (PARTITION BY dept_id ORDER BY cgpa DESC) AS place FROM student ORDER BY roll',
    'SELECT DISTINCT dept_id FROM student ORDER BY dept_id',
    'SELECT dept_id, count(*) AS n FROM student GROUP BY dept_id ORDER BY dept_id',
    'SELECT year, max(cgpa) AS best FROM student GROUP BY year ORDER BY best, year',
    'SELECT name FROM student s WHERE cgpa > (SELECT avg(cgpa) FROM student x WHERE x.dept_id = s.dept_id) ORDER BY name',
    'SELECT s.name, t.name AS guide FROM student s JOIN teacher t ON t.dept_id = s.dept_id ORDER BY 1, 2 LIMIT 4',
  ]) {
    const steps = lens(await lab.trace(sql)).panels;
    const table = steps.at(-1).find((p) => p.kind === 'rel').tables[0];
    const said = (await lab.run(sql)).outcomes[0].rows;
    assert.deepEqual(table.rows.map((r) => r.cells.map(cell)), said, sql);
  }
});

test('a column with a new name is copied, not worked out', async () => {
  const { lens } = await load('motion/sql/lens.ts');
  await lab.open(data('college'));
  const last = lens(await lab.trace('SELECT s.name, t.name AS guide FROM student s JOIN teacher t ON t.dept_id = s.dept_id')).panels.at(-1).find((p) => p.kind === 'rel').tables[0];
  assert.deepEqual(last.cols.map((c) => c.id), ['0.name', '1.name']);
});

test('errors say what to do', async () => {
  await lab.open(data('college'));
  const help = async (sql) => (await lab.run(sql)).error;
  assert.match((await help('SELECT nme FROM student')).help, /Did you mean name/);
  assert.equal((await help('SELECT name\nFROM studnt')).line, 2);
  assert.match((await help("DELETE FROM student WHERE roll = 4")).help, /Delete those first/);
  assert.match((await help("INSERT INTO student VALUES (99, 'X', 'ZZ', 1, 5)")).help, /Insert that row first/);
});

test('an answer is judged by its rows, on every hidden table', async () => {
  const { judge } = await load('sql/judge.ts');
  const p = {
    solutions: [{ sql: 'SELECT d.name, count(s.roll) FROM department d LEFT JOIN student s ON s.dept_id = d.dept_id GROUP BY d.dept_id, d.name' }],
    wrong: [{ sql: 'SELECT d.name, count(*) FROM department d LEFT JOIN student s ON s.dept_id = d.dept_id GROUP BY d.dept_id, d.name', why: 'counts the empty partner' }],
    cases: [{ name: 'no students', sql: 'DELETE FROM enrolled; DELETE FROM student' }],
  };
  const v = (sql) => judge(lab, p, data('college'), sql);
  assert.equal((await v(p.solutions[0].sql)).ok, true);
  assert.equal((await v('SELECT name, (SELECT count(*) FROM student s WHERE s.dept_id = d.dept_id) AS n FROM department d ORDER BY 2')).ok, true, 'another way, another order');
  const wrong = await v(p.wrong[0].sql);
  assert.deepEqual([wrong.ok, wrong.known], [false, 0]);
  assert.equal((await v('SELECT name FROM department')).diff.kind, 'columns');
  assert.equal((await v('SELEC 1')).diff.kind, 'error');
  assert.equal((await v('')).ok, false);
});

test('each statement of a script says how many rows it changed itself', async () => {
  await lab.open('CREATE TABLE t (x integer)');
  const r = await lab.run('INSERT INTO t VALUES (1), (2); BEGIN; UPDATE t SET x = 5 WHERE x = 1; DELETE FROM t; COMMIT');
  assert.deepEqual(r.outcomes.map((o) => o.changed), [2, 0, 1, 2, 0]);
});
