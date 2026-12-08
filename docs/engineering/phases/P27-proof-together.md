# P27 — Teach it back, the Proof page, and Study together

**Status:** not started. **Branch:** `claude/eng-p27-proof-together-<timestamp>`.
**Pull request title:** `Engineering P27: Teach it back, the Proof page, and Study together`.

## Goal

Build the features that turn a learner's work into a record and let people learn together (`FEATURES.md` B7, Part D; `BLUEPRINT.md` §3).

## Before you start

- **Depends on:** P12 (The pilot lesson (owner approval required)). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P13, P14, P15.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `FEATURES.md` B7, Part D
  - `BLUEPRINT.md` §3
  - `RISKS.md` R15

## Contracts

- **Provides:**
  - Teach it back; the Proof page; Study together in Live rooms
- **Uses:**
  - C7
  - Guru
  - Live rooms

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/proof/`, `lesson/teach/`, `live/` integration

## Steps

1. Teach it back with gap-finding questions from the completeness list.
2. Proof page: what was explained, predicted, fixed and designed; it states plainly that it records work done on NexoraGuru and does not certify identity.
3. Study together: the stage state shared in a Live room; the host drives.

## Tests and checks

- Tests for each; privacy rules of R15 respected.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the owner approves the Proof page wording.

## Out of scope

- None.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
