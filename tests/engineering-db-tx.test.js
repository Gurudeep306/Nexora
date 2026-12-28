'use strict';
/*
  NexoraDB stage 2 (phase P17): transactions, row versions, locks, the
  write-ahead log and the three isolation levels. Every test comes from
  PostgreSQL's documentation (version 19), quoted where it states the
  behaviour:

  - "Transaction Isolation" (transaction-iso.html): Table 13.1, the Read
    Committed rules and the website example, Repeatable Read's "could not
    serialize access due to concurrent update", the Serializable mytab
    example.
  - SET TRANSACTION, BEGIN, COMMIT and ROLLBACK reference pages.
  - Behaviour of one session checked on PGlite (real PostgreSQL): the error
    after a failed statement in a block, SET TRANSACTION too late, READ ONLY.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'db', 'core', f)).href);

/** a database with a few sessions; run(session, sql) gives the outcome, rows(session, sql) the rows of a finished SELECT */
async function world(setup) {
  const { database } = await load('database.ts');
  const events = [];
  const db = database({ onEvent: (e) => events.push(e) });
  if (setup) db.query(setup);
  const run = (s, sql) => db.exec(s, sql);
  const rows = (s, sql) => {
    const o = db.exec(s, sql);
    assert.equal(o.status, 'done', `${sql} finished`);
    assert.equal(o.error, null, o.error && o.error.message);
    return o.results.at(-1).rows;
  };
  const fails = (s, sql, code, message) => {
    const o = db.exec(s, sql);
    assert.equal(o.status, 'done');
    assert.ok(o.error, `${sql} fails`);
    assert.equal(o.error.code, code);
    if (message) assert.equal(o.error.message, message);
  };
  return { db, run, rows, fails, events };
}

for (const level of ['read committed', 'repeatable read', 'serializable']) {
  test(`${level}: no dirty read (Table 13.1: "Not possible")`, async () => {
    const { rows } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
    rows(1, 'BEGIN; UPDATE a SET v = 99 WHERE id = 1');
    rows(2, `BEGIN ISOLATION LEVEL ${level.toUpperCase()}`);
    assert.deepEqual(rows(2, 'SELECT v FROM a'), [[10]], 'an uncommitted change is never seen');
    rows(1, 'ROLLBACK');
    rows(2, 'COMMIT');
  });
}

test('read committed: a nonrepeatable read and a phantom read happen (Table 13.1: "Possible")', async () => {
  const { rows } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
  rows(2, 'BEGIN');
  assert.deepEqual(rows(2, 'SELECT v FROM a WHERE id = 1'), [[10]]);
  rows(1, 'UPDATE a SET v = 20 WHERE id = 1');
  rows(1, 'INSERT INTO a VALUES (2, 30)');
  // "a SELECT query … sees only data committed before the query began": each statement has its own snapshot
  assert.deepEqual(rows(2, 'SELECT v FROM a WHERE id = 1'), [[20]]);
  assert.deepEqual(rows(2, 'SELECT count(*) FROM a'), [[2]]);
  rows(2, 'COMMIT');
});

for (const level of ['repeatable read', 'serializable']) {
  test(`${level}: no nonrepeatable read, no phantom read (Table 13.1: "Not possible"; for Repeatable Read "Allowed, but not in PG")`, async () => {
    const { rows } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
    rows(2, `BEGIN ISOLATION LEVEL ${level.toUpperCase()}`);
    assert.deepEqual(rows(2, 'SELECT v FROM a WHERE id = 1'), [[10]]);
    rows(1, 'UPDATE a SET v = 20 WHERE id = 1');
    rows(1, 'INSERT INTO a VALUES (2, 30)');
    // "sees a snapshot as of the start of the first non-transaction-control statement in the transaction"
    assert.deepEqual(rows(2, 'SELECT v FROM a WHERE id = 1'), [[10]]);
    assert.deepEqual(rows(2, 'SELECT count(*) FROM a'), [[1]]);
    rows(2, 'COMMIT');
    assert.deepEqual(rows(2, 'SELECT count(*) FROM a'), [[2]]);
  });
}

test('repeatable read: the snapshot is taken at the first statement, not at BEGIN', async () => {
  const { rows } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
  rows(2, 'BEGIN ISOLATION LEVEL REPEATABLE READ');
  rows(1, 'UPDATE a SET v = 20 WHERE id = 1');
  assert.deepEqual(rows(2, 'SELECT v FROM a'), [[20]], 'the change committed before the first statement is seen');
  rows(2, 'COMMIT');
});

test('read committed: the website example — the DELETE waits, then finds no row with hits = 10 (transaction-iso.html)', async () => {
  const { db, run, rows, events } = await world('CREATE TABLE website (id integer PRIMARY KEY, hits integer); INSERT INTO website VALUES (1, 9), (2, 10)');
  rows(1, 'BEGIN; UPDATE website SET hits = hits + 1');
  const o = run(2, 'DELETE FROM website WHERE hits = 10');
  assert.equal(o.status, 'waiting', 'the DELETE waits for the updating transaction');
  assert.ok(events.some((e) => e.kind === 'db.lock.wait' && e.data.session === 2));
  rows(1, 'COMMIT');
  const after = db.outcome(2);
  assert.equal(after.status, 'done');
  // "The DELETE will have no effect even though there is a website.hits = 10 row before and after the UPDATE."
  assert.equal(after.results[0].command, 'DELETE 0');
  assert.deepEqual(rows(1, 'SELECT id, hits FROM website ORDER BY id'), [[1, 10], [2, 11]]);
  assert.ok(events.some((e) => e.kind === 'db.recheck'), 'the newer version was checked against the WHERE again');
});

test('read committed: "If the first updater rolls back … the second updater can proceed with updating the originally found row"', async () => {
  const { db, run, rows } = await world('CREATE TABLE accounts (acctnum integer PRIMARY KEY, balance integer); INSERT INTO accounts VALUES (12345, 100)');
  rows(1, 'BEGIN; UPDATE accounts SET balance = balance + 100 WHERE acctnum = 12345');
  assert.equal(run(2, 'UPDATE accounts SET balance = balance - 30 WHERE acctnum = 12345').status, 'waiting');
  rows(1, 'ROLLBACK');
  assert.equal(db.outcome(2).results[0].command, 'UPDATE 1');
  assert.deepEqual(rows(1, 'SELECT balance FROM accounts'), [[70]]);
});

test('read committed: the bank transfer — a waiting update applies to the updated version of the row', async () => {
  const { db, run, rows } = await world('CREATE TABLE accounts (acctnum integer PRIMARY KEY, balance integer); INSERT INTO accounts VALUES (12345, 100), (7534, 500)');
  rows(1, 'BEGIN; UPDATE accounts SET balance = balance + 100 WHERE acctnum = 12345');
  assert.equal(run(2, 'UPDATE accounts SET balance = balance + 1 WHERE acctnum = 12345').status, 'waiting');
  rows(1, 'UPDATE accounts SET balance = balance - 100 WHERE acctnum = 7534; COMMIT');
  assert.equal(db.outcome(2).error, null);
  assert.deepEqual(rows(1, 'SELECT acctnum, balance FROM accounts ORDER BY acctnum'), [[7534, 400], [12345, 201]]);
});

for (const level of ['repeatable read', 'serializable']) {
  test(`${level}: changing a row another transaction changed and committed fails with "could not serialize access due to concurrent update"`, async () => {
    const { db, run, rows, fails } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
    rows(2, `BEGIN ISOLATION LEVEL ${level.toUpperCase()}`);
    rows(2, 'SELECT v FROM a');
    // committed before session 2 tries
    rows(1, 'UPDATE a SET v = 20 WHERE id = 1');
    fails(2, 'UPDATE a SET v = v + 1 WHERE id = 1', '40001', 'could not serialize access due to concurrent update');
    fails(2, 'SELECT 1', '25P02', 'current transaction is aborted, commands ignored until end of transaction block');
    assert.equal(rows(2, 'COMMIT').length, 0);
    // still in progress when session 2 tries: it waits, then fails when the other commits
    rows(2, `BEGIN ISOLATION LEVEL ${level.toUpperCase()}`);
    rows(2, 'SELECT v FROM a');
    rows(1, 'BEGIN; UPDATE a SET v = 30 WHERE id = 1');
    assert.equal(run(2, 'UPDATE a SET v = v + 1 WHERE id = 1').status, 'waiting');
    rows(1, 'COMMIT');
    assert.equal(db.outcome(2).error.code, '40001');
    rows(2, 'ROLLBACK');
    // and if the other one rolls back, "the repeatable read transaction can proceed with updating the originally found row"
    rows(2, `BEGIN ISOLATION LEVEL ${level.toUpperCase()}`);
    rows(2, 'SELECT v FROM a');
    rows(1, 'BEGIN; UPDATE a SET v = 40 WHERE id = 1');
    assert.equal(run(2, 'UPDATE a SET v = v + 1 WHERE id = 1').status, 'waiting');
    rows(1, 'ROLLBACK');
    assert.equal(db.outcome(2).error, null);
    rows(2, 'COMMIT');
    assert.deepEqual(rows(1, 'SELECT v FROM a'), [[31]]);
  });
}

const MYTAB = 'CREATE TABLE mytab (class integer, value integer); INSERT INTO mytab VALUES (1, 10), (1, 20), (2, 100), (2, 200)';

test('repeatable read: the mytab example commits both, a serialization anomaly (Table 13.1: "Possible")', async () => {
  const { rows } = await world(MYTAB);
  rows(1, 'BEGIN ISOLATION LEVEL REPEATABLE READ');
  rows(2, 'BEGIN ISOLATION LEVEL REPEATABLE READ');
  assert.deepEqual(rows(1, 'SELECT SUM(value) FROM mytab WHERE class = 1'), [[30]]);
  assert.deepEqual(rows(2, 'SELECT SUM(value) FROM mytab WHERE class = 2'), [[300]]);
  rows(1, 'INSERT INTO mytab VALUES (2, 30)');
  rows(2, 'INSERT INTO mytab VALUES (1, 300)');
  rows(1, 'COMMIT');
  rows(2, 'COMMIT');
  assert.deepEqual(rows(1, 'SELECT count(*) FROM mytab'), [[6]]);
});

test('serializable: the mytab example — one commits, the other is rolled back with "could not serialize access due to read/write dependencies among transactions"', async () => {
  const { rows, fails, events } = await world(MYTAB);
  rows(1, 'BEGIN ISOLATION LEVEL SERIALIZABLE');
  rows(2, 'BEGIN ISOLATION LEVEL SERIALIZABLE');
  rows(1, 'SELECT SUM(value) FROM mytab WHERE class = 1');
  rows(2, 'SELECT SUM(value) FROM mytab WHERE class = 2');
  rows(1, 'INSERT INTO mytab VALUES (2, 30)');
  rows(2, 'INSERT INTO mytab VALUES (1, 300)');
  rows(1, 'COMMIT');
  fails(2, 'COMMIT', '40001', 'could not serialize access due to read/write dependencies among transactions');
  assert.ok(events.some((e) => e.kind === 'db.ssi.conflict'));
  assert.deepEqual(rows(1, 'SELECT count(*) FROM mytab'), [[5]], 'only the first transaction’s row is there');
  // retried, the second one now sees the first one's row and commits
  rows(2, 'BEGIN ISOLATION LEVEL SERIALIZABLE');
  assert.deepEqual(rows(2, 'SELECT SUM(value) FROM mytab WHERE class = 2'), [[330]]);
  rows(2, 'INSERT INTO mytab VALUES (1, 330); COMMIT');
});

test('serializable: transactions that read and write different rows through an index both commit', async () => {
  // big enough that each lookup is an index scan: its SIRead lock covers that key only
  // ("A sequential scan will always necessitate a relation-level predicate lock", so a tiny table would conflict)
  const values = Array.from({ length: 2000 }, (_, i) => `(${i + 1}, ${i + 1})`).join(', ');
  const { rows, db } = await world(`CREATE TABLE acc (id integer PRIMARY KEY, v integer); INSERT INTO acc VALUES ${values}`);
  assert.match(db.explain('SELECT v FROM acc WHERE id = 1')[0], /^Index Scan/);
  rows(1, 'BEGIN ISOLATION LEVEL SERIALIZABLE');
  rows(2, 'BEGIN ISOLATION LEVEL SERIALIZABLE');
  rows(1, 'SELECT v FROM acc WHERE id = 1');
  rows(2, 'SELECT v FROM acc WHERE id = 2');
  rows(1, 'UPDATE acc SET v = 10 WHERE id = 1');
  rows(2, 'UPDATE acc SET v = 20 WHERE id = 2');
  rows(1, 'COMMIT');
  rows(2, 'COMMIT');
  assert.deepEqual(rows(1, 'SELECT id, v FROM acc WHERE id <= 2 ORDER BY id'), [[1, 10], [2, 20]]);
});

test('"read-only transactions will never have serialization conflicts" (repeatable read)', async () => {
  const { rows } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
  rows(2, 'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
  rows(2, 'SELECT v FROM a');
  rows(1, 'UPDATE a SET v = 20');
  assert.deepEqual(rows(2, 'SELECT v FROM a'), [[10]]);
  rows(2, 'COMMIT');
});

test('a deadlock: the wait that would close the circle fails with "deadlock detected"; the other goes on', async () => {
  const { db, run, rows, events } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 0), (2, 0)');
  rows(1, 'BEGIN; UPDATE a SET v = 1 WHERE id = 1');
  rows(2, 'BEGIN; UPDATE a SET v = 2 WHERE id = 2');
  assert.equal(run(1, 'UPDATE a SET v = 1 WHERE id = 2').status, 'waiting');
  const o = run(2, 'UPDATE a SET v = 2 WHERE id = 1');
  assert.equal(o.status, 'done');
  assert.equal(o.error.code, '40P01');
  assert.equal(o.error.message, 'deadlock detected');
  assert.ok(events.some((e) => e.kind === 'db.deadlock'));
  assert.equal(db.outcome(1).error, null, 'session 1 got the row as soon as session 2 failed, before its ROLLBACK');
  rows(2, 'ROLLBACK');
  rows(1, 'COMMIT');
  assert.deepEqual(rows(1, 'SELECT id, v FROM a ORDER BY id'), [[1, 1], [2, 1]]);
});

test('a unique key: an insert waits for a concurrent insert of the same key, then fails if that one commits, or goes on if it rolls back', async () => {
  const { db, run, rows } = await world('CREATE TABLE u (id integer PRIMARY KEY)');
  rows(1, 'BEGIN; INSERT INTO u VALUES (1)');
  assert.equal(run(2, 'INSERT INTO u VALUES (1)').status, 'waiting');
  rows(1, 'COMMIT');
  assert.equal(db.outcome(2).error.code, '23505');
  rows(1, 'BEGIN; INSERT INTO u VALUES (2)');
  assert.equal(run(2, 'INSERT INTO u VALUES (2)').status, 'waiting');
  rows(1, 'ROLLBACK');
  assert.equal(db.outcome(2).error, null);
  assert.deepEqual(rows(1, 'SELECT id FROM u ORDER BY id'), [[1], [2]]);
});

test('one session, as PostgreSQL answers it (checked on PGlite)', async () => {
  const { rows, fails } = await world('CREATE TABLE t (id integer PRIMARY KEY, v integer)');
  // after an error in a block, everything but the end of the block is refused; COMMIT then rolls back
  rows(1, 'BEGIN; INSERT INTO t VALUES (1, 1)');
  fails(1, 'SELECT 1/0', '22012');
  fails(1, 'SELECT 1', '25P02', 'current transaction is aborted, commands ignored until end of transaction block');
  const committed = rows(1, 'COMMIT');
  assert.deepEqual(committed, []);
  assert.deepEqual(rows(1, 'SELECT count(*) FROM t'), [[0]]);
  // "The transaction isolation level cannot be changed after the first query or data-modification statement"
  rows(1, 'BEGIN; SELECT 1');
  fails(1, 'SET TRANSACTION ISOLATION LEVEL SERIALIZABLE', '25001', 'SET TRANSACTION ISOLATION LEVEL must be called before any query');
  rows(1, 'ROLLBACK');
  rows(1, 'BEGIN; SET TRANSACTION ISOLATION LEVEL SERIALIZABLE; SELECT 1; COMMIT');
  // READ ONLY refuses writes
  rows(1, 'BEGIN READ ONLY');
  fails(1, 'INSERT INTO t VALUES (2, 2)', '25006', 'cannot execute INSERT in a read-only transaction');
  rows(1, 'ROLLBACK');
});

test('COMMIT after an error answers ROLLBACK, as its reference page says', async () => {
  const { db } = await world('CREATE TABLE t (id integer PRIMARY KEY)');
  db.exec(1, 'BEGIN');
  db.exec(1, 'SELECT nope FROM t');
  const o = db.exec(1, 'COMMIT');
  assert.equal(o.results[0].command, 'ROLLBACK');
});

test('row versions: an update writes a new version; VACUUM removes the old one when no snapshot needs it', async () => {
  const { db, rows, events } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
  rows(2, 'BEGIN ISOLATION LEVEL REPEATABLE READ');
  rows(2, 'SELECT v FROM a');
  rows(1, 'UPDATE a SET v = 20');
  const versions = () => [...db.catalog.tables.get('a').heap.all()].length;
  assert.equal(versions(), 2, 'the old version and the new one');
  rows(1, 'VACUUM a');
  assert.equal(versions(), 2, 'session 2 can still see the old version, so it stays');
  rows(2, 'COMMIT');
  rows(1, 'VACUUM a');
  assert.equal(versions(), 1);
  assert.ok(events.some((e) => e.kind === 'db.vacuum' && e.data.removed === 1));
  assert.deepEqual(rows(1, 'SELECT v FROM a'), [[20]]);
});

test('crash and recovery: committed work survives, work in progress is gone; recovery starts from the last checkpoint', async () => {
  const { db, rows, events } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer)');
  rows(1, 'INSERT INTO a VALUES (1, 1)');
  rows(1, 'CHECKPOINT');
  rows(1, 'INSERT INTO a VALUES (2, 2)');
  rows(2, 'BEGIN; INSERT INTO a VALUES (3, 3); UPDATE a SET v = 100 WHERE id = 1');
  db.crash();
  const rec = events.find((e) => e.kind === 'db.recover');
  assert.ok(rec.data.replayed >= 2, 'records after the checkpoint are replayed');
  assert.deepEqual(rows(1, 'SELECT id, v FROM a ORDER BY id'), [[1, 1], [2, 2]]);
  // the index was rebuilt: lookups by key work, and the keys of the lost transaction are free again
  assert.deepEqual(rows(1, 'SELECT v FROM a WHERE id = 2'), [[2]]);
  rows(1, 'INSERT INTO a VALUES (3, 30)');
  // a commit flushes the log: what it wrote is on disk before COMMIT answers
  const flushes = events.filter((e) => e.kind === 'db.wal.flush');
  assert.ok(flushes.length >= 2);
});

test('the engine: two sessions, a wait that ends inside a later action, a crash; the same record replays to identical events', async () => {
  const { nexoraDB, DB_VERSION } = await load('engine.ts');
  const { canonical } = await import(pathToFileURL(path.join(ROOT, 'client/src/engineering/engines/core/canonical.ts')).href);
  const record = {
    engine: 'db', engineVersion: DB_VERSION, seed: 1, knobs: {},
    inputs: { setup: 'CREATE TABLE website (id integer PRIMARY KEY, hits integer); INSERT INTO website VALUES (1, 9), (2, 10)' },
    actions: [
      { type: 'exec', session: 1, sql: 'BEGIN; UPDATE website SET hits = hits + 1' },
      { type: 'exec', session: 2, sql: 'DELETE FROM website WHERE hits = 10' },
      { type: 'exec', session: 2, sql: 'SELECT 1' },
      { type: 'exec', session: 1, sql: 'COMMIT' },
      { type: 'crash' },
      { type: 'exec', session: 1, sql: 'SELECT hits FROM website ORDER BY id' },
    ],
  };
  const a = nexoraDB();
  await a.start(record);
  const ev = a.events();
  const byAction = (n) => ev.filter((e) => e.action === n).map((e) => e.kind);
  assert.ok(byAction(2).includes('db.lock.wait'));
  assert.ok(byAction(3).includes('db.error'), 'a waiting session refuses more SQL');
  assert.ok(byAction(4).includes('db.lock.grant'), 'the DELETE goes on inside the COMMIT action');
  assert.ok(byAction(5).includes('db.recover'));
  assert.deepEqual(ev.filter((e) => e.kind === 'db.result').at(-1).data.rows, [[10], [11]]);
  const b = nexoraDB();
  assert.equal(canonical(await b.replay(record)), canonical(ev));
});

// ---------------------------------------------------------------- SELECT … FOR UPDATE ("Explicit Locking", 13.3.2, and the SELECT page's locking clause)

const JOBS = "CREATE TABLE job (id integer PRIMARY KEY, state text); INSERT INTO job VALUES (1, 'new'), (2, 'new'), (3, 'new')";

test('FOR UPDATE: a writer waits, a reader does not, and the newest version is given back after the wait', async () => {
  const { db, run, rows } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
  rows(1, 'BEGIN; SELECT v FROM a WHERE id = 1 FOR UPDATE');
  assert.deepEqual(rows(3, 'SELECT v FROM a'), [[10]]);
  assert.equal(run(2, 'BEGIN; SELECT v FROM a WHERE id = 1 FOR UPDATE').status, 'waiting');
  rows(1, 'UPDATE a SET v = v + 1 WHERE id = 1; COMMIT');
  assert.deepEqual(db.outcome(2).results.at(-1).rows, [[11]]);
  rows(2, 'UPDATE a SET v = v + 1 WHERE id = 1; COMMIT');
  assert.deepEqual(rows(1, 'SELECT v FROM a'), [[12]]);
});

test('FOR UPDATE: a lock taken and released without a change does not disturb the other transaction', async () => {
  const { db, run, rows } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
  rows(1, 'BEGIN; SELECT v FROM a FOR UPDATE');
  rows(2, 'BEGIN ISOLATION LEVEL REPEATABLE READ; SELECT v FROM a');
  assert.equal(run(2, 'UPDATE a SET v = 0').status, 'waiting');
  rows(1, 'ROLLBACK');
  assert.equal(db.outcome(2).error, null);
});

test('FOR UPDATE NOWAIT is refused with 55P03, SKIP LOCKED takes the next row', async () => {
  const { rows, fails } = await world(JOBS);
  assert.deepEqual(rows(1, 'BEGIN; SELECT id FROM job ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED'), [[1]]);
  assert.deepEqual(rows(2, 'BEGIN; SELECT id FROM job ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED'), [[2]], 'only the rows given back are locked');
  assert.deepEqual(rows(3, 'BEGIN; SELECT id FROM job ORDER BY id FOR UPDATE SKIP LOCKED'), [[3]]);
  fails(4, 'SELECT id FROM job WHERE id = 1 FOR UPDATE NOWAIT', '55P03', 'could not obtain lock on row in relation "job"');
});

test('FOR UPDATE: locks taken in opposite orders are a deadlock', async () => {
  const { db, run, rows, fails } = await world(JOBS);
  rows(1, 'BEGIN; SELECT id FROM job WHERE id = 1 FOR UPDATE');
  rows(2, 'BEGIN; SELECT id FROM job WHERE id = 2 FOR UPDATE');
  assert.equal(run(1, 'SELECT id FROM job WHERE id = 2 FOR UPDATE').status, 'waiting');
  assert.deepEqual(db.locks().map((l) => [l.values[0], l.session]), [[1, 1], [2, 2]]);
  assert.deepEqual(db.waits(), [{ session: 1, on: 2, row: { rel: 'job', values: [2, 'new'] } }]);
  fails(2, 'SELECT id FROM job WHERE id = 1 FOR UPDATE', '40P01', 'deadlock detected');
  assert.deepEqual(db.outcome(1).results.at(-1).rows, [[2]]);
  fails(2, 'SELECT 1', '25P02');
  rows(2, 'ROLLBACK');
});

test('FOR UPDATE in Repeatable Read fails on a row changed since the snapshot', async () => {
  const { rows, fails } = await world('CREATE TABLE a (id integer PRIMARY KEY, v integer); INSERT INTO a VALUES (1, 10)');
  rows(2, 'BEGIN ISOLATION LEVEL REPEATABLE READ; SELECT v FROM a');
  rows(1, 'UPDATE a SET v = 11');
  fails(2, 'SELECT v FROM a FOR UPDATE', '40001', 'could not serialize access due to concurrent update');
});
