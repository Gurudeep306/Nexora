# NexoraDB: the teaching database

A database engine in TypeScript that shows its insides, following how
PostgreSQL works (`docs/engineering/ENGINES.md` §3). Stage 1 (phase P16):
storage, the buffer pool, the B+tree, the SQL subset, the planner and
EXPLAIN. Stage 2 (P17) adds row versions, the write-ahead log, transactions
and isolation.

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
| `core/database.ts` | statements: CREATE and DROP TABLE and INDEX, INSERT, SELECT, UPDATE, DELETE (with RETURNING), EXPLAIN [ANALYZE], ANALYZE; constraints: PRIMARY KEY, UNIQUE, NOT NULL, DEFAULT |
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
- **UPDATE** writes the new row as a new tuple and removes the old one at
  once; row versions (and so dead tuples until VACUUM) come in stage 2.
- **Index-only scans** never visit the heap, because stage 1 has no row
  versions and every row is visible.
- **Text** compares by code point (the "C" collation).

## How to debug it

- A wrong result: run the statement through
  `node scripts/engineering/db-differential/run.mjs`, which prints both
  answers; or add it to a `.sql` file in `tests/fixtures/engineering/db/`.
- A wrong plan: `db.explain(sql)` and the PostgreSQL plan from the
  differential's plan check; compare costs node by node.
- A B+tree problem: `tree.check()` names the broken invariant;
  `tree.shape()` prints every level.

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
