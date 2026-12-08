# P34 — The interview simulator

**Status:** not started. **Branch:** `claude/eng-p34-interview-simulator-<timestamp>`.
**Pull request title:** `Engineering P34: The interview simulator`.

## Goal

Build the practice interviewer grounded in running systems (`VALUE.md` V3): system design in the chaos lab, timed machine coding, and structured fundamentals interviews, by text or voice.

## Before you start

- **Depends on:** P09 ("Ask about this" and voice), P20 (Modules 7 and 11: speed and scale, system design), P33 (Seeded variants and the daily incident). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P21, P23, P35.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `VALUE.md` V3
  - `RISKS.md` R30
  - `FEATURES.md` Part D (voice)

## Contracts

- **Provides:**
  - `/engineering/interview/live`: the three interview modes, rubric scoring with quoted evidence, history
- **Uses:**
  - sim and the chaos lab (P19, P20)
  - Guru and voice (P09)
  - variants (P33)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/interview/`, `src/routes/engineering-interview.js`
- rubrics in `content/engineering/interview/`

## Steps

1. Structured fundamentals mode from drills, fixed order per level, written rubrics.
2. System design mode: follow-ups triggered by simulation results.
3. Machine coding mode: timed, with a change request halfway.
4. Rubric-only fallback when no free provider is available.
5. Timers can be extended or turned off in practice (WCAG 2.2.1); the page says so before a timed mode starts.

## Tests and checks

- Follow-ups match simulation triggers on fixture designs; rubric scores quote the learner; fallback works; free providers only.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the owner tries one of each mode.

## Out of scope

- Any use during real interviews.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
