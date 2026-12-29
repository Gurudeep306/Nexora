'use strict';
// The figures of "Queries inside queries": ANY and ALL and the set operations follow PostgreSQL for every small list,
// and a figure with choices stays sound and on its stage whatever the reader chooses.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src', f)).href);
const { PGlite } = require(path.join(root, 'client/node_modules/@electric-sql/pglite'));

const lists = (values, max) => {
  const out = [[]];
  for (let from = 0; out[from].length < max; from++) for (const v of values) out.push([...out[from], v]);
  return out;
};
const lit = (v) => (v === null ? 'NULL' : String(v));

test('ANY, ALL and the copies of a set operation are what PostgreSQL says', async () => {
  const { anyAll, copies } = await load('motion/sql/views/nested.ts');
  const db = await PGlite.create();
  try {
    const tries = lists([1, 2, null], 2).flatMap((l) => [1, 2, null].flatMap((x) => ['>', '>=', '<', '<=', '=', '<>'].flatMap((op) => [true, false].map((all) => ({ l, x, op, all })))));
    const sql = tries.map(({ l, x, op, all }) => `(${lit(x)}::int ${op} ${all ? 'ALL' : 'ANY'} (ARRAY[${l.map(lit).join(',')}]::int[]))`);
    const [row] = (await db.query(`SELECT ARRAY[${sql.join(',')}] AS a`)).rows;
    tries.forEach((t, i) => assert.equal(anyAll(t.all, t.x, t.op, t.l), row.a[i], JSON.stringify(t)));
    for (const op of ['UNION', 'INTERSECT', 'EXCEPT', 'UNION ALL', 'INTERSECT ALL', 'EXCEPT ALL']) {
      for (let m = 0; m <= 3; m++) for (let n = 0; n <= 3; n++) {
        const { rows } = await db.query(`SELECT count(*)::int AS n FROM (SELECT 1 FROM generate_series(1, ${m}) ${op} SELECT 1 FROM generate_series(1, ${n})) t`);
        assert.equal(copies(op, m, n), rows[0].n, `${op} with ${m} and ${n}`);
      }
    }
  } finally {
    await db.close();
  }
});

test('every choice in a nested figure gives a sound picture on its stage', async () => {
  const [S, N, L] = await Promise.all(['motion/sql/spec.ts', 'motion/network/spec.ts', 'motion/network/panels/index.ts'].map(load));
  const seen = [];
  const walk = (x) => {
    if (!x || typeof x !== 'object') return;
    if (x.kind === 'sql' && x.data && /^nested\//.test(x.view ?? '')) seen.push(x);
    for (const y of Object.values(x)) walk(y);
  };
  walk(JSON.parse(fs.readFileSync(path.join(root, 'src/gate/notes/sql.json'), 'utf8')));
  let tried = 0;
  for (const spec of seen) {
    const view = S.viewOf(spec.view);
    for (const c of view.controls?.(spec.data) ?? []) {
      const values = c.kind === 'choice' ? c.options.map(([v]) => v) : [c.min, c.max];
      for (const v of values) {
        const run = view.make(spec.data, { [c.key]: String(v) });
        for (const w of [spec.wide ? N.PHONE_WIDE : N.PHONE, 640]) {
          const lay = L.layoutNet(run.panels, w);
          for (const [i, items] of lay.steps.entries()) {
            for (const it of items) if (it.k === 'rect') assert.ok(it.x >= -3 && it.y >= -3 && it.x + it.w <= w * 1.09 + 3 && it.y + it.h <= lay.h + 4, `${spec.title}, ${c.key} = ${v}, ${w} px, step ${i + 1}: ${it.id} is off the stage`);
          }
        }
        tried++;
      }
    }
  }
  if (seen.length) assert.ok(tried > 20, `${tried} choices`);
});
