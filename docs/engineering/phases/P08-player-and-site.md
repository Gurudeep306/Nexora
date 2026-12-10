# P08 — The lesson player, progress API and the course on the site

**Status:** done (see the status table for its pull request). **Size:** L (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p08-player-and-site-<timestamp>`.
**Pull request title:** `Engineering P08: The lesson player, progress API and the course on the site`.

## Goal

Build the lesson page and its server side, and place the course in Courses, Explore and search.

## Before you start

- **Depends on:** P02 (Foundations: contracts, content format, checker), P06 (The views kit: stage, step bar, Code pane, Wire, Server, Browser window), P28 (Design prototype: the look, approved before it is built). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P07, P11.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `LESSON-SPEC.md` §2, §3
  - `PEDAGOGY.md` §1, §2, §4
  - `UX.md` §1, §2
  - `CONTRACTS.md` C6, C7
  - `RISKS.md` R15
  - `BLUEPRINT.md` §5

## Contracts

- **Provides:**
  - The lesson page at `/engineering/<id>-<slug>` in the reader (`isReaderRoute`), with `engineeringHref()` and the `/courses/engineering` redirects (`BLUEPRINT.md` §5)
  - The API and tables of C7
  - Placement check and expert form
  - Privacy: export and delete; on-device storage for learners known to be under 18
- **Uses:**
  - C5
  - C6
  - C7
  - Explain-back (existing)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/lesson/` (player, predictions, check, AI check step, drill hand-off, done-only-when-earned)
- `src/routes/engineering.js`, migrations for the tables
- `scripts/courses/build-tree.mjs` (the subject), `client/src/pages/explore/features.ts`, `client/src/lib/lessonSearch.ts`
- `tests/engineering-api*.test.js`

## Steps

1. Player renders blocks by step kind; predictions pause the stage and show reasons.
2. API and tables; 409 on early completion; recorded once per step.
3. Placement check and expert form.
4. Export and delete; under-18 local mode.
5. Courses subject "Nexora Engineering" (BLUEPRINT.md §5) redirecting to `/engineering` ("coming soon" until P12 publishes), Explore entry, search index.

## Tests and checks

- Server tests in the style of `tests/password-reset.test.js`.
- `tests/courses-tree.test.js`; the site crawl.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- A fixture lesson can be completed only after every required part; export and delete work.

## Out of scope

- Ask about this and voice (P09).

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
