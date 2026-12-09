# P46 — The university bar: coverage map, deeper layer and labs

**Status:** done ([Gurudeep306/Nexora#360](https://github.com/Gurudeep306/Nexora/pull/360)). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p46-university-bar-<timestamp>`.
**Pull request title:** `Engineering P46: The university bar`.

## Goal

Make `UNIVERSITY.md` enforceable for every module: confirm every benchmark course, build the coverage map and its check, and add the "Go deeper" layer and the module lab to the lesson format, the player and the checker, so no module can be published below the bar.

## Before you start

- **Depends on:** P02 (Foundations: the content format and checker). Check its status in `phases/README.md`; do not start until it is done.
- **Can run at the same time as:** any engine phase whose dependencies are done.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `UNIVERSITY.md` (all)
  - `LESSON-SPEC.md` §2, §3, §6, §8
  - `CURRICULUM.md` (all modules)

## Contracts

- **Provides:**
  - `content/engineering/coverage.json` and its schema (`scripts/engineering/coverage.schema.json`)
  - the `deeper` part of `lesson.json` and the module `lab` (schema additions, C6)
  - **a change to C7, in its own first pull request** (`CONTRACTS.md`: a contract changes first): `POST /api/engineering/labs/:module/submit` (queued, judged on the server against seeded hidden variants, `RISKS.md` R46), `GET /api/engineering/labs/:module/result`, and `POST /api/engineering/lessons/:id/deeper` (practice answers, recorded, never counted as proof); tables `eng_labs (user_id, module, version, seed, state, score, report, at)` and `eng_deeper (user_id, lesson_id, problem, answer, correct, at)` in the core store
- **Uses:**
  - C6 (lesson content), C7 (the server API)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `content/engineering/coverage.json`, `scripts/engineering/coverage.schema.json`
- `scripts/engineering/lesson.schema.json` (the `deeper` part, the `lab` of a module)
- the checker (`npm run engineering:check`): rules 13 and 14 of `LESSON-SPEC.md` §6
- the player: the "Go deeper" fold and the lab page
- `docs/engineering/UNIVERSITY.md` (each "to confirm" row confirmed or replaced, with its source)

## Steps

1. Confirm every benchmark marked "to confirm" in `UNIVERSITY.md` §1 against the course's own official page; replace any that no longer fits, and record the source and date.
2. Fetch the official CS2023 knowledge units of the in-scope areas, and the topic lists of the benchmark courses; write them into `coverage.json`, each mapped to the lessons of `CURRICULUM.md` that teach it, or marked out of scope with a reason.
3. Any unit nobody teaches and that is in scope: propose the lesson (in `CURRICULUM.md`, in the right module) in this pull request for the owner's approval; never leave a gap unrecorded.
4. Add the `deeper` part (formal model, primary source, two to four problems with automatic checks or model answers) and the module `lab` (task, starter, hidden tests) to the schema, the player and the checker.
5. Search again for any course or simulator that lets one system's whole evolution be run, rewound and compared (`FEATURES.md` B20); record the result in `FEATURES.md` B12, and change B20's claim if one exists.
6. The lab judge (`RISKS.md` R46): engines run in Node on the server against seeded hidden variants, one submission per learner at a time, a short queue, step and memory limits; tests that a variant never reaches the browser and that a queued result arrives.
7. Every new learner-facing word (problems, lab tasks, judge messages) is a message id, translatable like lessons (`LESSON-SPEC.md` §5).
8. Retrofit the pilot (`lessons/02-http/01-refresh-warning.md`) with its "Go deeper" layer as the example for every later lesson.

## Tests and checks

- The checker fails on a fixture lesson without `deeper`, a module without a lab, and a coverage unit with neither lessons nor a reason.
- Every problem with an automatic check has a passing and a failing fixture answer.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check`, `node scripts/engineering/check-plan.mjs`.

## Done when

- No "to confirm" row remains in `UNIVERSITY.md`.
- `coverage.json` maps every in-scope unit, and the checker enforces it.
- The pilot has its "Go deeper" layer; every module phase after this one must deliver its lab and every lesson's layer.
- The status table in `phases/README.md` says done, with the pull request link.

## Out of scope

- Writing other lessons' deeper layers (each module phase does its own).

## Hand-off

- Update the status table in `phases/README.md`.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
