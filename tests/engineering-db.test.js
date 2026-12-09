'use strict';
/*
  NexoraDB, stage 1 (phase P16, docs/engineering/ENGINES.md §3): storage,
  the buffer pool, the B+tree, the SQL subset, the planner and EXPLAIN,
  checked against SQLite's sqllogictest files and against real PostgreSQL
  (PGlite): the same results, the same errors, the same plan shapes.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const CORE = path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'db', 'core');
const load = (f) => import(pathToFileURL(path.join(CORE, f)).href);
const script = (p) => import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', p)).href);

test('rows fill 4 kB pages as PostgreSQL lays them out; the buffer pool hits, misses and evicts by clock sweep', async () => {
  const { bufferPool, heap, tupleSize, PAGE_SIZE } = await load('storage.ts');
  // a heap tuple: 24-byte header, then 4-byte integers, padded to 8
  assert.equal(tupleSize(['integer', 'integer'], [1, 2]), 32);
  assert.equal(tupleSize(['integer', 'text'], [1, 'abc']), 32);
  assert.equal(tupleSize(['integer', 'integer'], [1, null]), 32, 'a null takes no data bytes, only a bit in the null bitmap');
  const events = [];
  const pool = bufferPool(2, (e) => events.push(`${e.rel}:${e.page}:${e.hit ? 'hit' : 'miss'}${e.evicted ? ':evicts ' + e.evicted.rel + ':' + e.evicted.page : ''}`));
  const h = heap('t', ['integer', 'integer'], pool, { visible: () => true, live: () => true });
  for (let i = 0; i < 300; i++) h.insert([i, i], 3, 0);
  // (4096 - 24) / (32 + 4) = 113 rows per page
  assert.equal(h.pages()[0].rows.length, Math.floor((PAGE_SIZE - 24) / 36));
  assert.equal(h.pageCount(), 3);
  events.length = 0;
  for (const _ of h.scan());
  // pages 1 and 2 are still in the pool from the inserts: page 0 is a miss, the clock sweep frees a frame, and page 2 is a hit
  assert.deepEqual(events, ['t:0:miss:evicts t:1', 't:1:miss:evicts t:0', 't:2:hit']);
  assert.deepEqual([pool.stats().hits, pool.stats().misses].map((n) => n > 0), [true, true]);
});

test('the B+tree keeps its invariants through thousands of random inserts and deletes, and finds every key', async () => {
  const { btree } = await load('btree.ts');
  const { bufferPool } = await load('storage.ts');
  const { rng } = await import(pathToFileURL(path.join(ROOT, 'client/src/engineering/engines/core/seed.ts')).href);
  for (const maxKeys of [3, 4, 7]) {
    const counts = { split: 0, merge: 0 };
    const t = btree('i', { maxKeys, unique: false, pool: bufferPool(4, () => {}), events: { visit() {}, split: () => counts.split++, merge: () => counts.merge++, newRoot() {} } });
    const r = rng(maxKeys);
    const model = [];
    for (let step = 0; step < 3000; step++) {
      if (model.length && r.float() < 0.45) {
        const e = model.splice(r.int(0, model.length - 1), 1)[0];
        assert.ok(t.remove([e.k], e.tid));
      } else {
        const e = { k: r.int(0, 40), tid: { page: step, slot: 1 } };
        model.push(e);
        t.insert([e.k], e.tid);
      }
      if (step % 50 === 0) assert.deepEqual(t.check(), [], `step ${step}`);
    }
    assert.deepEqual(t.check(), []);
    model.sort((a, b) => a.k - b.k || a.tid.page - b.tid.page);
    assert.deepEqual(t.range({}).map((x) => x.page), model.map((m) => m.tid.page));
    for (let k = 0; k <= 40; k += 5) assert.deepEqual(t.lookup([k]).map((x) => x.page), model.filter((m) => m.k === k).map((m) => m.tid.page));
    assert.ok(counts.split > 10 && counts.merge > 5, 'splits and merges both happened');
  }
});

test('sqllogictest: select1 and select2 pass in full', { timeout: 120_000 }, async () => {
  const slt = await script('sqllogictest/run.mjs');
  for (const f of ['select1.test', 'select2.test']) {
    const r = await slt.runFile(path.join(slt.SLT_DIR, f), await slt.nexoraEngine());
    assert.equal(r.ran, 1031);
    assert.deepEqual(r.failures.slice(0, 3), []);
  }
});

test('differential: the same scripts give the same results and the same errors as PostgreSQL (PGlite)', { timeout: 600_000 }, async () => {
  const d = await script('db-differential/run.mjs');
  const e = await d.engines();
  for (const f of fs.readdirSync(d.SCRIPTS).filter((x) => x.endsWith('.sql')).sort()) {
    const { count, problems } = await d.compareScript(fs.readFileSync(path.join(d.SCRIPTS, f), 'utf8'), e);
    assert.ok(count > 20, f);
    assert.deepEqual(problems, [], f);
  }
  for (let seed = 1; seed <= 8; seed++) {
    const { problems } = await d.compareScript(await d.generate(seed), e);
    assert.deepEqual(problems, [], `generated script, seed ${seed}`);
  }
});

test('plans: every lesson query gets the plan shape PostgreSQL chooses', { timeout: 300_000 }, async () => {
  const d = await script('db-differential/run.mjs');
  const plans = await d.comparePlans(await d.engines());
  assert.ok(plans.length >= 10);
  for (const p of plans) assert.deepEqual(p.nexora, p.postgres, p.name);
  const kinds = new Set(JSON.stringify(plans.map((p) => p.nexora)).match(/[A-Z][A-Za-z ]+(?=")/g));
  for (const k of ['Seq Scan', 'Index Scan', 'Index Only Scan', 'Bitmap Heap Scan', 'Hash Join', 'Nested Loop', 'HashAggregate', 'Sort']) assert.ok(kinds.has(k), `the lesson queries show ${k}`);
});

test('EXPLAIN prints PostgreSQL’s layout; EXPLAIN ANALYZE counts rows and loops', async () => {
  const { database } = await load('database.ts');
  const db = database();
  db.query("CREATE TABLE t (id integer PRIMARY KEY, v text); INSERT INTO t VALUES (1, 'a'), (2, 'b'), (3, 'c')");
  const lines = db.query('EXPLAIN ANALYZE SELECT v FROM t WHERE id > 1 ORDER BY v DESC')[0].rows.map((r) => r[0]);
  assert.match(lines[0], /^Sort {2}\(cost=\d+\.\d\d\.\.\d+\.\d\d rows=\d+ width=\d+\) \(actual rows=2 loops=1\)$/);
  assert.match(lines[1], /^ {2}Sort Key: t\.v DESC$/);
  assert.match(lines[2], /^ {2}-> {2}Seq Scan on t/);
  assert.match(lines[3], /^ {8}Filter: \(t\.id > 1\)$/);
});

test('the engine: every event is registered, page reads report hit or miss, and a record replays to identical events', async () => {
  const { nexoraDB, DB_VERSION } = await load('engine.ts');
  const { canonical } = await import(pathToFileURL(path.join(ROOT, 'client/src/engineering/engines/core/canonical.ts')).href);
  const record = {
    engine: 'db', engineVersion: DB_VERSION, seed: 1, knobs: { frames: 2, btreeMaxKeys: 3 },
    inputs: { setup: 'CREATE TABLE t (id integer PRIMARY KEY, v integer)' },
    actions: [
      { type: 'exec', sql: 'INSERT INTO t VALUES (5, 50), (1, 10), (3, 30), (2, 20), (4, 40)' },
      { type: 'exec', sql: 'SELECT v FROM t WHERE id = 3' },
      { type: 'exec', sql: 'DELETE FROM t WHERE id < 5' },
      // the deleted versions stay until VACUUM removes them (and their index entries, so the B+tree merges)
      { type: 'exec', sql: 'VACUUM t' },
      { type: 'exec', sql: 'SELECT nope FROM t' },
      { type: 'exec', sql: 'SELECT count(*) FROM t' },
    ],
  };
  const a = nexoraDB();
  await a.start(record);
  const ev = a.events();
  const kinds = new Set(ev.map((e) => e.kind));
  for (const k of ['db.parse', 'db.plan', 'db.page.read', 'db.page.write', 'db.btree.visit', 'db.btree.split', 'db.btree.merge', 'db.btree.root', 'db.result', 'db.error']) assert.ok(kinds.has(k), k);
  assert.ok(ev.some((e) => e.kind === 'db.page.read' && e.data.hit === false));
  assert.equal(ev.find((e) => e.kind === 'db.error').data.code, '42703');
  assert.deepEqual(ev.filter((e) => e.kind === 'db.result').at(-1).data.rows, [[1]], 'the run goes on after an error');
  const b = nexoraDB();
  assert.equal(canonical(await b.replay(record)), canonical(ev));
});
