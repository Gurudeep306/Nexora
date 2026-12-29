# NexoraDB: the teaching database

A database engine in TypeScript that shows its insides, following how
PostgreSQL works (`docs/engineering/ENGINES.md` §3). Stage 1 (phase P16):
storage, the buffer pool, the B+tree, the SQL subset, the planner and
EXPLAIN. Stage 2 (phase P17): row versions (MVCC), sessions that overlap,
row locks and waits, the three isolation levels, the write-ahead log, crash
and recovery, and VACUUM.

## How it works

```
SQL ─► parser.ts ─► planner.ts (names, types: expr.ts; statistics: catalog.ts) ─► plan nodes (generators of rows)
                                                                                     │
          heap pages ◄─ storage.ts (heap, buffer pool: hit / miss, clock sweep) ◄────┤
          index pages ◄─ btree.ts (visit, split, merge)                         ◄────┘
```

| File | What it does |
|---|---|
| `core/storage.ts` | 4 kB pages, the heap (rows addressed by TID: page and line pointer), row sizes as PostgreSQL lays out a heap tuple, and the buffer pool with PostgreSQL's clock-sweep replacement |
| `core/btree.ts` | B+tree indexes: one node per page, linked leaves, splits that push a separator up, merges and borrowing on delete, the TID as a tiebreaker |
| `core/parser.ts` | the SQL subset, with PostgreSQL's precedence and error text |
| `core/expr.ts` | names resolved and types worked out before running (PostgreSQL's rules for integer, bigint, numeric, double precision, text, boolean), three-valued logic, functions and aggregates |
| `core/catalog.ts` | tables, indexes and exact statistics (rows, pages, distinct values, NULL share, correlation) |
| `core/planner.ts` | the plan: Seq Scan, Index Scan, Bitmap Heap Scan over Bitmap Index Scan, Index Only Scan, Nested Loop (plain and with an index), Hash Join over Hash, Merge Join, Sort, Aggregate, HashAggregate, Unique, Limit, Subquery Scan, Result; costs with PostgreSQL's constants; EXPLAIN in its layout |
| `core/tx.ts` | transaction ids (from 3, given on first write), the commit log, snapshots and PostgreSQL's visibility rule, and Serializable Snapshot Isolation's read/write dependencies |
| `core/database.ts` | sessions; statements: BEGIN [ISOLATION LEVEL … READ ONLY], COMMIT, ROLLBACK, SET TRANSACTION, CREATE and DROP TABLE and INDEX, INSERT, SELECT, UPDATE, DELETE (with RETURNING), EXPLAIN [ANALYZE], ANALYZE, VACUUM, CHECKPOINT; constraints: PRIMARY KEY, UNIQUE, NOT NULL, DEFAULT; waits, deadlocks, the write-ahead log, crash and recovery |
| `core/engine.ts` | `nexoraDB()`, the Engine (C2), and `NexoraDB.create()` |

## How we know it is right

- **sqllogictest** (`scripts/engineering/sqllogictest/run.mjs`): SQLite's
  `select1.test` and `select2.test` pass in full, 2,062 records. The same
  runner passes them on PGlite, and an engine that is deliberately wrong
  fails almost all, so the runner itself is checked.
- **Differential against PostgreSQL** (`scripts/engineering/db-differential/run.mjs`):
  the scripts in `tests/fixtures/engineering/db/*.sql` and generated scripts
  from seeds run on NexoraDB and on PGlite statement by statement; results
  must match (numbers to 12 significant digits), and a failing statement
  must fail on both with the same SQLSTATE.
- **Plan shapes**: the lesson queries in `tests/fixtures/engineering/db/plans.json`
  must get the plan shape PostgreSQL chooses after ANALYZE (all 10 do).
- **The B+tree's invariants** (order, fill, equal depth, linked leaves) hold
  through thousands of random inserts and deletes.
- **Transactions** (`tests/engineering-db-tx.test.js`): every cell of the
  documentation's Table 13.1 for the three levels, its Read Committed
  examples (the website DELETE that finds nothing, the bank transfer, the
  first updater rolling back), Repeatable Read's "could not serialize access
  due to concurrent update", the Serializable mytab example, deadlocks,
  unique keys under concurrency, and one-session behaviour checked on PGlite
  (the aborted transaction, SET TRANSACTION too late, READ ONLY).

## Transactions, in short

- Each row change writes a **row version** with `xmin` (the transaction that
  created it) and `xmax` (the one that ended it). A **snapshot** decides
  which versions a statement sees: a new one per statement in Read
  Committed, the first statement's for the whole transaction in Repeatable
  Read and Serializable.
- A statement that must change a row another running transaction changed
  **waits** (it pauses mid-statement, `db.lock.wait`) and goes on when that
  transaction ends (`db.lock.grant`), inside whichever action ended it. Read
  Committed then checks the newer version against the WHERE
  (`db.recheck`); the other levels fail with 40001.
- A wait that closes a circle fails at once with 40P01 "deadlock detected".
- **Serializable** takes SIRead locks: a whole relation for a sequential
  scan, the key range for an index scan, each row version read. A write
  into a lock held by a concurrent serializable transaction records a
  read/write dependency; so does reading past a concurrent writer's change.
  At COMMIT, a transaction with a dependency in and one out to a transaction
  that has already committed is rolled back with 40001 ("could not
  serialize access due to read/write dependencies among transactions").
- The **write-ahead log** gets a record for every change; COMMIT flushes it.
  CHECKPOINT writes the pages. A **crash** loses memory and the unflushed
  log; recovery loads the last checkpoint and replays the log after it;
  transactions without a commit record count as aborted.
- **VACUUM** removes versions no transaction can see any more, with their
  index entries (which is when B+tree nodes merge).

Using sessions:

```ts
const db = database()
db.exec(1, 'BEGIN; UPDATE website SET hits = hits + 1')   // { status: 'done', results, error }
db.exec(2, 'DELETE FROM website WHERE hits = 10')        // { status: 'waiting', for: 3 }
db.exec(1, 'COMMIT')                                     // session 2's DELETE goes on here
db.outcome(2)                                            // { status: 'done', results: [DELETE 0] }
db.crash()                                               // crash and recover
```

## Using it

```ts
import { database } from './core/database.ts'
const db = database({ frames: 16, btreeMaxKeys: 4, onEvent: (e) => … })
db.query("CREATE TABLE t (id integer PRIMARY KEY, v text); INSERT INTO t VALUES (1, 'a')")
db.query('SELECT v FROM t WHERE id = 1')[0]      // { command, columns, rows, plan }
db.explain('SELECT v FROM t WHERE id = 1')       // EXPLAIN's lines
```

As an Engine: `nexoraDB().start(record)` with `inputs: { setup }`, knobs
`frames` and `btreeMaxKeys`, and actions `{ type: 'exec', sql }`. A SQL error
is recorded as `db.error` and the run goes on, as a SQL console would.

## Events

| Kind | Data |
|---|---|
| `db.parse` | `statements`, `kinds` |
| `db.plan` | `shape` (node types), `text` (EXPLAIN's lines) |
| `db.page.read` / `db.page.write` | `rel`, `page`, `hit`, `evicted` |
| `db.btree.visit` | `index`, `node`, `level`, `leaf` |
| `db.btree.split` / `db.btree.merge` / `db.btree.root` | the nodes and level |
| `db.result` | `command`, `columns`, `rows` |
| `db.error` | `code` (SQLSTATE), `message` |
| `db.begin` / `db.commit` / `db.rollback` | `session`, the isolation level or the xid |
| `db.snapshot` / `db.xid` | a statement's snapshot (`xmin`, `xmax`, `xip`); a transaction's first xid |
| `db.row.version` | a version `created` or `ended`, where, by which xid |
| `db.lock.wait` / `db.lock.grant` / `db.deadlock` / `db.recheck` | waiting for a transaction, going on, a circle, re-checking a newer version |
| `db.ssi.conflict` | a read/write dependency between two serializable transactions |
| `db.wal.append` / `db.wal.flush` / `db.checkpoint` | the log and checkpoints |
| `db.crash` / `db.recover` / `db.vacuum` | what was lost, what was replayed, what VACUUM freed |
| `db.notice` | PostgreSQL's warnings (COMMIT with no transaction, BEGIN inside one) |

Most events carry `session` (the session number) when a session caused them.

## Where the model is simpler than PostgreSQL

Each of these is on purpose; a lesson that touches one says so.

- **numeric** is kept as a double, and **bigint** holds whole numbers exactly
  up to 2^53. Results are compared with PostgreSQL to 12 significant digits.
- **Statistics are exact**, counted from the rows, as if ANALYZE had just run;
  PostgreSQL samples and keeps histograms.
- **Joins are planned in FROM order** (both orders are tried for two tables);
  PostgreSQL searches join orders. There is no Materialize, parallel plan,
  or ordering through an index (a sort is always a Sort node).
- **Costs** use PostgreSQL's constants and the shapes of its formulas; the
  numbers EXPLAIN prints are not PostgreSQL's numbers, but the plans it picks
  match for the lesson queries.
- **B+tree deletes merge half-empty nodes** (the textbook B+tree); PostgreSQL
  only removes pages that become empty.
- **Index-only scans** read the heap page to check visibility for every
  match (PostgreSQL skips that for pages its visibility map marks all-visible;
  the model has no visibility map).
- **DDL runs outside transactions**: CREATE and DROP inside BEGIN … COMMIT are
  refused (PostgreSQL's DDL is transactional).
- **Every update writes new index entries** (no heap-only tuples), and
  recovery **rebuilds indexes** from the recovered heap (PostgreSQL logs and
  replays index pages too).
- **Locks** are row-level only: the row's xmax, or a lock taken by SELECT …
  FOR UPDATE [NOWAIT | SKIP LOCKED] (one table, not in a subquery). There are
  no table locks, no FOR SHARE and no savepoints.
- **Deadlocks** are found the moment a wait would close a circle; PostgreSQL
  checks after deadlock_timeout (1 s by default), and the session whose
  check runs first is the one that fails.
- **Serializable** follows SSI's rule at COMMIT only, with locks never
  coarsened; PostgreSQL also checks at other moments and can fail a
  transaction earlier. Both can give false positives (a sequential scan
  locks the whole relation in both).
- **Text** compares by code point (the "C" collation).

## How to debug it

- A wrong result: run the statement through
  `node scripts/engineering/db-differential/run.mjs`, which prints both
  answers; or add it to a `.sql` file in `tests/fixtures/engineering/db/`.
- A wrong plan: `db.explain(sql)` and the PostgreSQL plan from the
  differential's plan check; compare costs node by node.
- A B+tree problem: `tree.check()` names the broken invariant;
  `tree.shape()` prints every level.
- A visibility puzzle: `[...table.heap.all()]` shows every version with its
  `xmin`, `xmax` and `next`; `db.txm.clog()` shows each transaction's status;
  the `db.snapshot` event shows what a statement could see.
- A wait that never ends: every waiting session has `waitingFor`; follow
  them to see the circle (or the transaction that has not ended).

## How to extend it

- New SQL: parser first, then `expr.ts` (types and errors as PostgreSQL's),
  then a line in a differential `.sql` script so PGlite checks it.
- A new plan node: give it PostgreSQL's name, its cost from `costsize.c`'s
  formula, and a lesson query in `plans.json` where PostgreSQL picks it.
- A new event kind: register it in `engines/kinds.ts` with its step-list line
  in `i18n/en.json`, then run `node scripts/engineering/i18n-pseudo.mjs`.
- Engine cores take nothing from the outside world (lint rule C1). The
  database files reproduce PostgreSQL's own words (messages, EXPLAIN), so
  they carry `// verbatim-output: PostgreSQL`.
