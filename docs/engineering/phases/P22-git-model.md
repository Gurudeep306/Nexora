# P22 — The Git model

**Status:** done ([Gurudeep306/Nexora#356](https://github.com/Gurudeep306/Nexora/pull/356)). **Branch:** `claude/eng-p22-git-model-<timestamp>`.
**Pull request title:** `Engineering P22: The Git model`.

## Goal

Build Git's object model with real hashes (`ENGINES.md` §7).

## Before you start

- **Depends on:** P02 (Foundations: contracts, content format, checker). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P03, P04, P05, P06, P16, P19.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §7

## Contracts

- **Provides:**
  - `GitModel` (an `Engine`)
- **Uses:**
  - C2

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/git/core/`
- `tests/engineering-git*.test.js`

## Steps

1. Blobs, trees, commits with real SHA-1 ids; refs and HEAD.
2. Commit, branch, checkout, merge with conflicts, rebase.

## Tests and checks

- Ids equal real `git hash-object` and `git commit-tree`; merges equal real Git on fixture histories.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass.

## Out of scope

- None.

## Hand-off

- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
