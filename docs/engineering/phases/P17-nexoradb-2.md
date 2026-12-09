# P17 — NexoraDB, stage 2: transactions, row versions, isolation

**Status:** done ([Gurudeep306/Nexora#354](https://github.com/Gurudeep306/Nexora/pull/354)). **Branch:** `claude/eng-p17-nexoradb-2-<timestamp>`.
**Pull request title:** `Engineering P17: NexoraDB, stage 2: transactions, row versions, isolation`.

## Goal

Add MVCC, the write-ahead log, locks and the three isolation levels to NexoraDB, with overlapping sessions.

## Before you start

- **Depends on:** P16 (NexoraDB, stage 1: storage, B+tree, SQL, planner). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P19, P22.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §3
  - PostgreSQL documentation, "Transaction Isolation" chapter

## Contracts

- **Provides:**
  - Sessions, BEGIN/COMMIT/ROLLBACK, isolation levels, crash and recovery
- **Uses:**
  - C2

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/db/core/` (mvcc, wal, locks)
- `tests/engineering-db-tx*.test.js`

## Steps

1. Row versions with creating and ending transaction ids; snapshots.
2. WAL, commit, rollback, crash and recovery.
3. Row locks and waits; Read Committed, Repeatable Read; Serializable following PostgreSQL's serializable snapshot isolation (detecting dangerous read-write patterns), documented where simplified.
4. Tests written from the documentation's anomaly tables for each level.

## Tests and checks

- Every anomaly table entry behaves as PostgreSQL documents.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass.

## Out of scope

- None.

## Hand-off

- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
