'use strict';
// The query a reader can change (client/src/motion/sql/views/groups.ts) adds and counts by itself.
// PostgreSQL answers every query it offers, and the last step must hold the same rows.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const client = path.join(root, 'client');
const load = (f) => import(pathToFileURL(path.join(client, 'src', f)).href);
const dir = path.join(root, 'content/gate-notes/sql/machines');

test('every choice of a changeable query gives the rows of PostgreSQL', async () => {
  const { PGlite } = await import(pathToFileURL(createRequire(path.join(client, 'package.json')).resolve('@electric-sql/pglite')).href);
  const [{ Lab }, { queryText, queryStages }] = await Promise.all([load('sql/lab.ts'), load('motion/sql/views/groups.ts')]);
  const figures = fs.readdirSync(dir).map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, s]) => ['groups/query', 'groups/build'].includes(s.view));
  assert.ok(figures.length >= 3);
  const pg = await PGlite.create();
  const lab = new Lab(pg);
  let asked = 0;
  for (const [file, { data }] of figures) {
    await lab.open(`${data.db ? fs.readFileSync(path.join(client, 'src/sql/data', `${data.db}.sql`), 'utf8') : ''}\n;${data.setup ?? ''}`);
    const rowsOf = async (sql) => {
      const ran = await lab.run(sql, 100);
      assert.equal(ran.error, undefined, `${file}: ${sql}`);
      return ran.outcomes[0];
    };
    const base = await rowsOf(data.asks.rows);
    const d = { ...data, got: { rows: { cols: base.cols.map((c) => c.name ?? c), rows: base.rows } } };
    const flat = (rows, keys) => rows.map((r) => r.map((v, i) => (v === null || i < keys ? v : Number(v).toFixed(6))).join('|')).sort();
    for (let where = 0; where < (d.where?.length ?? 1); where++) for (let key = 0; key < d.keys.length; key++) for (let having = 0; having < (d.having?.length ?? 1); having++) {
      const input = { where: String(where), key: String(key), having: String(having) };
      const n = d.keys[key].split(',').length;
      const have = queryStages(d, input).groups.filter((g) => g.ok).map((g) => [...g.key, ...g.values]);
      assert.deepEqual(flat(have, n), flat((await rowsOf(queryText(d, input))).rows, n), `${file}: ${queryText(d, input)}`);
      asked++;
    }
  }
  assert.ok(asked > 20);
  await pg.close();
});

test('the queries that chapter 5 calls legal run, and the others are refused', async () => {
  const { PGlite } = await import(pathToFileURL(createRequire(path.join(client, 'package.json')).resolve('@electric-sql/pglite')).href);
  const pg = await PGlite.create();
  await pg.exec('CREATE TABLE emp (name text, dept text, pay integer); CREATE TABLE train (train_no integer PRIMARY KEY, name text, from_code text, departs time);');
  const file = JSON.parse(fs.readFileSync(path.join(root, 'content/gate-notes/sql/05-groups-and-totals/practice.json'), 'utf8'));
  for (const [id, wants] of [['nx-sql-05-02-q01', 'refused'], ['nx-sql-05-03-q06', 'runs']]) {
    const q = file.find((x) => x.id === id);
    const right = [q.answer].flat();
    for (const o of q.options) {
      const runs = await pg.query(o.t.replace(/`/g, '')).then(() => true, () => false);
      assert.equal(right.includes(o.l), wants === 'runs' ? runs : !runs, `${id} ${o.l}`);
    }
  }
  await pg.close();
});
