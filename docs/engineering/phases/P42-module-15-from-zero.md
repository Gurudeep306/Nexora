# P42 — Module 15: start from zero

**Status:** in progress. **Size:** L (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p42-module-15-<timestamp>`.
**Pull request title:** `Engineering P42: Module 15: start from zero`.

## Goal

Write and publish Module 15, the first module a learner studies: how a computer, a program, data, the operating system, the internet and an app work, for someone who has never programmed. Ideas shown running, never syntax, to the approved bar, following the module procedure in `phases/README.md`. Module 15 is numbered last only so that every existing lesson id stays the same; in the course it comes first (`CURRICULUM.md`).

## Before you start

- **Depends on:** P12 (the pilot lesson, approved), P03 (jsrun), P06 (the views kit), P28 (the design prototype). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P27, any engine phase whose dependencies are done.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `CURRICULUM.md`: the rows of Module 15
  - `ENGINES.md` §11 (the toy machine) and §10 (the views)
  - `LESSON-SPEC.md` (all)
  - `VISUALS.md`, `UX.md`
  - the module procedure in `phases/README.md`
  - the approved pilot, `content/engineering/02-http/01-refresh-warning/`
  - P28's approved designs (its pull request and `docs/engineering/design/`)

## Contracts

- **Provides:**
  - the toy machine engine (`ENGINES.md` §11), as a C2 `Engine`
  - the Machine view and the Bytes view, as C5 views
- **Uses:**
  - C2, C5, C6 (`CONTRACTS.md`)
  - jsrun (P03) for 15-03 and 15-04

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/machine/` (core, tests)
- `client/src/engineering/views/MachineView.tsx`, `views/BytesView.tsx`
- `content/engineering/15-from-zero/` (one folder per lesson, `LESSON-SPEC.md` §3)
- `docs/engineering/modules/15.md` (the module outline)
- `tests/engineering-machine.test.js`, `tests/engineering-machine-view.test.js`

## Steps

1. **Do not redo P28.** Use its approved design system and screens. Design only what is new here (the Machine view, the Bytes view, the path's first screen), in the same style, phone first, light and dark, and get the owner's approval for those screens alone.
2. Build the toy machine (`ENGINES.md` §11) and its tests, then the Machine and Bytes views to `VISUALS.md`, each with its `stepList` for screen readers.
3. Outline the module (`docs/engineering/modules/15.md`) by the module procedure: placement check, lessons, module check, a detective case suited to beginners (a program that gives the wrong answer because a number overflowed its bytes), and the Constructing task (write the toy machine's program that adds the numbers 1 to 10).
4. Write lessons 15-01 to 15-08, one pull request each, through the authoring workflow and every gate (`LESSON-SPEC.md` §7, §8). Plain words first: every term is introduced by what it does before its name.
5. The placement check lets a learner who already knows these ideas skip straight to Module 0, with the lessons they missed listed.
6. The hub (P30) and the course map start the path here; update them if they are already built.

## Tests and checks

- The toy machine: every instruction tested; the same program and seed give identical events in Node and in Chromium, Firefox and WebKit (`RISKS.md` R38).
- Every lesson passes every gate in `LESSON-SPEC.md` §8, including the reading-level check for beginners.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- Lessons 15-01 to 15-08, the placement check, the module check and the detective case are published, each through every gate.
- A learner who has never programmed can finish the module without outside help (checked in the usability test with at least five such learners, `PRESENTATION.md` §6).
- The status table in `phases/README.md` says done, with the pull request links.

## Where it stands

- **Step 2 (built):** the toy machine (`engines/machine/`, README there), the
  Machine and Bytes views (`views/machine/`, `views/bytes/`, gallery
  `?section=machine`), and machine scenes in the lesson player (`machine` in
  `scenes.ts`, labelled Model). Step 1's new screens are these two views,
  shipped for the owner's review after the fact (`HANDOFF.md` §1.2,
  `OWNER-REVIEW.md`).
- **Step 3:** the module outline, `modules/15.md`.
- **Lesson 15-01** "What does a computer actually do?", with the module's
  placement check and lab (`content/engineering/15-from-zero/`; the lab's
  hidden tests in `src/engineering/labs/15-from-zero.js`). The lab's
  programs are plain text read by the toy machine (`readProgram`,
  `runProgram`), so the lab runner now hands every test the learner's files
  and loads only code files into jsrun.
- **Lesson 15-02** "How is everything stored as numbers?". It adds the
  Picture view (`views/picture/`: the cells as a grey picture and as
  colours, drawn with Nexora Motion's new `paint`, a pixel's own colour)
  and "type your own" (`type: true` on a machine scene: the learner's word
  replaces the scene's text, `player/TypeText.tsx`).
- **Next:** lessons 15-03 to 15-08, one pull request each.

## Out of scope

- Programming syntax, HTML or CSS (`BLUEPRINT.md`).
- Anything Module 0 or Module 1 teaches; Module 15 ends where Module 0 begins.

## Hand-off

- Update the status table in `phases/README.md`.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
