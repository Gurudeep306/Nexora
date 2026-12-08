# P14 — Modules 0 and 1: the whole path, and networks

**Status:** not started. **Branch:** `claude/eng-p14-modules-0-and-1-<timestamp>`.
**Pull request title:** `Engineering P14: Modules 0 and 1: the whole path, and networks`.

## Goal

Write and publish Modules 0 (lessons 00-02 to 00-05) and 1 to the approved bar, following the module procedure in `phases/README.md`.

## Before you start

- **Depends on:** P13 (Module 2: HTTP in depth (the rest)), P29 (Live probes: your own connection), P11 (The Project map). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P27, any engine phase whose dependencies are done.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `CURRICULUM.md`: the rows of Modules 0 (lessons 00-02 to 00-05) and 1
  - `LESSON-SPEC.md` (all)
  - the module procedure in `phases/README.md`
  - the approved pilot, `content/engineering/02-http/01-refresh-warning/`

## Contracts

- **Provides:**
  - None.
- **Uses:**
  - the engines and views named in each lesson's row of `CURRICULUM.md`

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `docs/engineering/modules/<n>.md` for each module
- `content/engineering/<module>/<lesson>/` for each lesson
- `scripts/engineering/record-wire.mjs`, `content/engineering/recordings/`
- `.github/workflows/engineering-recordings.yml`

## Steps

1. Build the wire recorder, its schema, the monthly job and the Wire view's recorded mode (`ENGINES.md` §4), using S4's result.
2. Build "one event at every altitude" (`FEATURES.md` B4).
3. The module procedure for each module, in curriculum order.

## Tests and checks

- Every lesson passes `LESSON-SPEC.md` §8.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- Every lesson of these modules published; placement check, module check and detective case published.

## Out of scope

- Other modules.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
