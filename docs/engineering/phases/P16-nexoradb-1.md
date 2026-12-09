# P16 — NexoraDB, stage 1: storage, B+tree, SQL, planner

**Status:** done ([Gurudeep306/Nexora#353](https://github.com/Gurudeep306/Nexora/pull/353)). **Branch:** `claude/eng-p16-nexoradb-1-<timestamp>`.
**Pull request title:** `Engineering P16: NexoraDB, stage 1: storage, B+tree, SQL, planner`.

## Goal

Build the first half of NexoraDB (`ENGINES.md` §3): everything except transactions and concurrency.

## Before you start

- **Depends on:** P02 (Foundations: contracts, content format, checker). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P03, P04, P05, P06, P19, P22.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §3
  - `CONTRACTS.md` C1, C2
  - `RISKS.md` R7, R18

## Contracts

- **Provides:**
  - `NexoraDB` (an `Engine`): pages, heap, buffer pool, B+tree, the SQL subset, the planner and EXPLAIN
- **Uses:**
  - C1
  - C2

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/db/core/`
- `tests/engineering-db*.test.js`
- `scripts/engineering/sqllogictest/` (runner for our subset)
- `scripts/engineering/db-differential/` (PGlite in Node)

## Steps

1. Pages, heap, buffer pool with hit and miss events.
2. B+tree with splits and merges.
3. SQL parser for the subset; executor; planner with a simple cost model; EXPLAIN.
4. sqllogictest runner for the subset; differential tests against PGlite.

## Tests and checks

- sqllogictest subset passes; differential results equal PGlite; plan shapes match for the lesson queries.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass in CI.

## Out of scope

- Transactions (P17).

## Hand-off

- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
