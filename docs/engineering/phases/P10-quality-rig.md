# P10 — The quality rig and the lesson studio

**Status:** done ([Gurudeep306/Nexora#371](https://github.com/Gurudeep306/Nexora/pull/371)). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p10-quality-rig-<timestamp>`.
**Pull request title:** `Engineering P10: The quality rig and the lesson studio`.

## Goal

Build the machinery that proves every lesson works and looks right, and the staff studio for writing lessons.

## Before you start

- **Depends on:** P06 (The views kit: stage, step bar, Code pane, Wire, Server, Browser window), P08 (The lesson player, progress API and the course on the site). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P09, P11.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `VISUALS.md` §6
  - `LESSON-SPEC.md` §7, §8
  - `RISKS.md` R14, R22

## Contracts

- **Provides:**
  - `scripts/engineering/e2e/` (plays any lesson end to end in light, dark, 360 px, reduced motion; axe; console errors; key events compared with stored copies)
  - Visual regression in a pinned browser and font image; smoothness measurement
  - `.github/workflows/engineering-health.yml` (weekly)
  - The lesson studio `/engineering-studio` (staff), with the view gallery
- **Uses:**
  - C5
  - C6

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `scripts/engineering/e2e/`, `.github/workflows/engineering-health.yml`
- `client/src/pages/engineering/Studio.tsx`

Built:

- `scripts/engineering/e2e/lesson-run.mjs` (the lesson runner: four set-ups,
  axe, errors, marked done, pictures, smoothness; `--serve`,
  `--expect-broken`), `scripts/engineering/e2e/key-events.mjs`, and each
  lesson's `key-events.json`
- `client/src/engineering/rig/keyEvents.ts`, `client/src/engineering/rig/report.ts`
  (the device error report), `src/engineering/rig.js` (its checks on the
  server), the routes in `src/routes/engineering.js` and the tables
  `eng_errors` and `eng_health` (logs store)
- the "couldn't run" state and retry in `client/src/pages/engineering/player/LessonStage.tsx`
- `client/src/pages/engineering/Studio.tsx` and `studio/` (lessons, play,
  text with preview, checks, key events, health)
- `tests/fixtures/engineering/broken/` (the lesson broken on purpose),
  `tests/engineering-rig.test.js`, `tests/engineering-shots/`
- the CI job "Engineering lessons in a browser" (`.github/workflows/engineering-browser.yml`, beside CI so the deploy never waits for it)

## Steps

1. Lesson runner and its CI job.
2. Screenshot baselines and review flow.
3. Frame-time measurement on the phone profile.
4. Weekly health job with a staff page and an issue on failure.
5. Studio: open any lesson, step through, see checker findings and key events, edit `en.md` with preview.
6. Error reporting from learners' devices: when an engine or view fails, the error, the engine version and the lesson step are reported anonymously (never the learner's code or answers), and the view shows "This step couldn't run" with retry (`REVIEW-PERSPECTIVES.md` §13).

## Tests and checks

- A deliberately broken fixture lesson fails each check.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- The rig runs green on a fixture lesson; the studio opens it.

## Out of scope

- None.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
