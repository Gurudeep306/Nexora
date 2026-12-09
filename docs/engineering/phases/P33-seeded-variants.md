# P33 — Seeded variants and the daily incident

**Status:** not started. **Branch:** `claude/eng-p33-seeded-variants-<timestamp>`.
**Pull request title:** `Engineering P33: Seeded variants and the daily incident`.

## Goal

Make every check, incident, drill and challenge produce a fresh, automatically verified variant per learner, and add the daily incident (`VALUE.md` V2).

## Before you start

- **Depends on:** P08 (The lesson player, progress API and the course on the site), P12 (The pilot lesson (owner approval required)). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P13, P27, P34, P35.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `VALUE.md` V2
  - `LESSON-SPEC.md` §2, §3
  - `CONTRACTS.md` C2, C6

## Contracts

- **Provides:**
  - Parameterised content format (`params` in `lesson.json`), the variant generator, the solvability checker, the daily incident page and streak
- **Uses:**
  - C2
  - C6
  - C7

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/variants/`, `scripts/engineering/variants-check.mjs`
- `client/src/pages/engineering/Daily.tsx`

## Steps

1. Extend the lesson schema with parameters and their ranges; message ids take values.
2. Generate a variant from (lesson, learner, seed); run the engine to compute its correct answer; reject variants that are unsolvable or ambiguous.
3. Convert the pilot's check to parameters as the reference example.
4. The daily incident: one seeded short case per day, streak, joins the site's XP.

## Tests and checks

- For every parameterised item, 1,000 seeds produce correct, solvable variants; the same seed always gives the same variant.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the pilot's check runs in variant form.

## Out of scope

- None.

## Hand-off

- Add the variants rule to `LESSON-SPEC.md` §6 checker list.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
