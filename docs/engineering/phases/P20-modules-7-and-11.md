# P20 — Modules 7 and 11: speed and scale, system design

**Status:** not started. **Branch:** `claude/eng-p20-modules-7-and-11-<timestamp>`.
**Pull request title:** `Engineering P20: Modules 7 and 11: speed and scale, system design`.

## Goal

Write and publish Modules 7 and 11 to the approved bar, following the module procedure in `phases/README.md`.

## Before you start

- **Depends on:** P18 (Module 6: data), P19 (sim: the scale and failure simulator, with Raft), P43 (the Design Studio; Module 11 is taught in it, including lessons 11-00 and 11-07). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P27, any engine phase whose dependencies are done.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `CURRICULUM.md`: the rows of Modules 7 and 11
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

## Steps

1. Build the System view (`m.system` plus the canvas flow layer) and the chaos lab to `VISUALS.md`, within the drawing budget measured in S5.
2. The module procedure for each module, in curriculum order.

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
