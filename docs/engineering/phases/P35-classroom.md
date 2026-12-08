# P35 — The classroom: colleges and teachers

**Status:** not started. **Branch:** `claude/eng-p35-classroom-<timestamp>`.
**Pull request title:** `Engineering P35: The classroom: colleges and teachers`.

## Goal

Build the teacher and college features (`VALUE.md` V5) with the consent rules of `RISKS.md` R29.

## Before you start

- **Depends on:** P27 (Teach it back, the Proof page, and Study together), P33 (Seeded variants and the daily incident). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P34.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `VALUE.md` V5
  - `RISKS.md` R15, R29
  - `AGENTS.md`: Live, Live lectures

## Contracts

- **Provides:**
  - Classes, assignments, the live class on a shared stage with prediction spreads, the class misconception map, consented readiness reports, seeded class tests
- **Uses:**
  - C7
  - Study together (P27)
  - variants (P33)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/pages/engineering/class/`, `src/routes/engineering-class.js`, tables for classes and memberships

## Steps

1. Classes and joining with consent.
2. Assignments and progress.
3. Live class: teacher drives the stage; students predict; spread shown before reveal.
4. Aggregate misconception map; readiness reports shared per student's choice.
5. Class tests with seeded variants; teachers can grant individual students extra time (WCAG 2.2.1).
6. Optional, after the classroom works: LTI 1.3 so colleges can add the course to Moodle or another learning system, with single sign-on and grades returned.

## Tests and checks

- Consent rules enforced; aggregates never single out a student; under-18 limits hold.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; a teacher (the owner or a volunteer) runs one class session.

## Out of scope

- Payments (owner's business decision).

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
