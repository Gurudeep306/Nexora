# P36 — Replayable proof and readiness by role

**Status:** not started. **Branch:** `claude/eng-p36-replay-proof-<timestamp>`.
**Pull request title:** `Engineering P36: Replayable proof and readiness by role`.

## Goal

Turn learners' runs into shareable replays of their reasoning, and add the readiness map by role and company type (`VALUE.md` V1, V4).

## Before you start

- **Depends on:** P27 (Teach it back, the Proof page, and Study together), P33 (Seeded variants and the daily incident). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P34, P35.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `VALUE.md` V1, V4
  - `RISKS.md` R21, R28, R29

## Contracts

- **Provides:**
  - Replay viewer for shared runs (read-only, with the learner's predictions, actions and AI prompts on a timeline)
  - The readiness map
- **Uses:**
  - C2 (RunRecord)
  - Proof page (P27)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/pages/engineering/replay/`, `content/engineering/roles.json`

## Steps

1. Replay viewer from a RunRecord plus the learner's action log.
2. Server signature over the canonical form (RFC 8785) of the run record and action log when the work is finished; the viewer verifies it, re-runs the replay and shows whether it is unchanged.
3. Sharing per item, revocable, with the honest statement of R28.
4. Readiness map: roles and company types to lessons and drills, from public interview reports, dated.

## Tests and checks

- Replays reproduce exactly; revoked links stop working; the statement is always shown.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the owner approves the wording.

## Out of scope

- None.

## Hand-off

- Review `roles.json` yearly (R21).
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
