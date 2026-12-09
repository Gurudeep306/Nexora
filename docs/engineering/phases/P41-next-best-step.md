# P41 — Your next best step: the adaptive path

**Status:** not started. **Branch:** `claude/eng-p41-next-best-step-<timestamp>`.
**Pull request title:** `Engineering P41: Your next best step: the adaptive path`.

## Goal

Suggest each learner's single best next step from an interpretable model of what they know, always with the reason (`FEATURES.md` B17, `IDEAS.md` N3).

## Before you start

- **Depends on:** P15 (Modules 3, 4 and 5: APIs, inside the server, identity and security), P33 (Seeded variants and the daily incident). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P18, P34.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `FEATURES.md` B17
  - `IDEAS.md` N3
  - `PEDAGOGY.md` §3, §6
  - `RISKS.md` R15

## Contracts

- **Provides:**
  - per-skill mastery estimates; the next-step suggestion with its reason; the staff view of how well suggestions work
- **Uses:**
  - C7
  - predictions, checks and drills already recorded

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `src/engineering/mastery.js`, `client/src/engineering/next/`
- skill tags on every lesson step in `lesson.json`

## Steps

1. Tag every prediction, check question and drill with the skills it measures.
2. Estimate mastery per skill in the style of Bayesian knowledge tracing, with parameters fitted from real data once there is enough.
3. Choose the next step: a due misconception review, a gap, or the next lesson; generate its reason from the evidence.
4. For under-18 learners, compute on the device (R15).
5. Measure: do learners who follow suggestions gain more between placement and module checks?

## Tests and checks

- Suggestions are deterministic for the same history; every suggestion has a reason that names real evidence; the under-18 path never sends history to the server.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the staff view shows the comparison once there is enough data.

## Out of scope

- None.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
