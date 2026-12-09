# P13 — Module 2: HTTP in depth (the rest)

**Status:** not started. **Branch:** `claude/eng-p13-module-2-<timestamp>`.
**Pull request title:** `Engineering P13: Module 2: HTTP in depth (the rest)`.

## Goal

Write and publish Module 2 (lessons 02-04 to 02-10, completing the outline P12 started) to the approved bar, following the module procedure in `phases/README.md`.

## Before you start

- **Depends on:** P42 (Module 15: start from zero; modules are written one after another), P12 (The pilot lesson (owner approval required)). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P27, any engine phase whose dependencies are done.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `CURRICULUM.md`: the rows of Module 2 (lessons 02-04 to 02-10, completing the outline P12 started)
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
- the cross-site page (`engineering/cross-site/` in the Pages repository)

## Steps

1. Owner actions (free), with exact click-by-click steps written in this phase's first pull request: (a) the DNS record and HTTPS certificate for `lab.nexoraguru.in`; (b) GitHub Pages turned on for the cross-site page. Done when both answer over HTTPS and a test confirms the browser treats the Pages address as another site.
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
