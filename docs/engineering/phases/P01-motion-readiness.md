# P01 — Motion readiness

**Status:** in progress. **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p01-motion-readiness-<timestamp>`.
**Pull request title:** `Engineering P01: Motion readiness`.

## Goal

Make Nexora Motion ready to draw this course to the standard in `VISUALS.md`, without making any existing animation on the site worse (`RISKS.md` R23).

## Before you start

- **Depends on:** nothing; it can start at once.
- **Can run at the same time as:** P00.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `VISUALS.md` (all)
  - `docs/ui/motion-library.md`
  - the open animation-audit notes (the site's animation audit task)

## Contracts

- **Provides:**
  - Wrapping labels, mid-transition and stability test helpers, foresighted layout over a run, `views/grammar.ts` (the visual grammar: actor kinds, their icons, chip styles, state colours)
- **Uses:**
  - None.

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/motion/` (text fitting, layout, choreography)
- `client/src/engineering/views/grammar.ts`
- `tests/nexora-motion-midframes.test.js`, `tests/nexora-motion-stability.test.js`
- `client/src/motion/pseudo.ts` (the pseudo-language that makes labels 40% longer)

## Steps

1. Add a `wrap` text mode: labels break at word boundaries from `Intl.Segmenter` and the box grows; the old shrink-then-ellipsis mode stays the default for existing figures, so nothing on the site changes unless it opts in.
2. Add test helpers that sample every transition at t = 0.25, 0.5 and 0.75 and assert: no moving box passes through another box, no arrow passes through a box, nothing leaves the stage.
3. Add a stability helper: over a whole run, landmark objects never move, and an object moves only on steps whose event moves it.
4. Add foresighted layout: given every frame of a run, reserve positions for every object that will ever appear, then lay out each frame within those.
5. Fix the open animation-audit issues for every primitive this course reuses (arrows, labels, boxes).
6. Write `views/grammar.ts` with the actor kinds, their lucide icons, the chip and state styles of `VISUALS.md` §2, and a test that every view uses it.

## Tests and checks

- The new tests on every existing Motion lesson in wrap mode and in the pseudo-language.
- Every existing Motion test (`tests/nexora-motion*.test.js`: library, DSA, GATE, pipeline) still passes.
- Look at `/motion-lab` in light, dark and 360 px: the same or better.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; screenshots before and after attached to the pull request.

## Out of scope

- Any engineering view (P06 builds them).

## Hand-off

- Note in `docs/ui/motion-library.md` the new modes and helpers.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
