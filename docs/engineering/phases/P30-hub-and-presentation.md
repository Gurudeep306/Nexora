# P30 — The hub, module pages, interview practice and the course on the site

**Status:** in progress (lane B). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p30-hub-and-presentation-<timestamp>`.
**Pull request title:** `Engineering P30: The hub, module pages, interview practice and the course on the site`.

## Goal

Build the front door and every page around the lessons, to the approved prototype (`PRESENTATION.md`).

## Before you start

- **Depends on:** P08 (The lesson player, progress API and the course on the site), P28 (Design prototype: the look, approved before it is built), P29 (Live probes: your own connection). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P09, P10, P11, P12.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `PRESENTATION.md` (all)
  - the approved design spec from P28
  - `BLUEPRINT.md` §6 (decisions 7 and 8)

## Contracts

- **Provides:**
  - `/engineering` hub with the live panel and the path; module pages; interview practice; labs index; navigation, Dock and Explore entries; landing section with still screenshots; try-before-signup if the owner allowed it
- **Uses:**
  - C7
  - the live probes (P29)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/pages/engineering/` (Hub, Module, Interview, Labs)
- `pages/explore/features.ts`, the Dock settings migration, `components/landing/`
- `src/routes/engineering.js` (guest progress joined on sign-up)

## Steps

**Built so far:** the hub's data layer. `scripts/engineering/build-curriculum.mjs` writes `content/engineering/curriculum.json` from `CURRICULUM.md` (every module in study order with its address part, purpose and planned lessons; run it after changing the curriculum, `tests/engineering-curriculum.test.js` fails while it is stale or while a `lesson.json` has no row in its module). `client/src/pages/engineering/hub/curriculum.ts` joins it with the published lessons and the learner's progress (C7, server or device): each station's state (coming, new, going, caught up, done, or skipped when Module 15's placement is passed), each lesson's state, and `whatNext` for Continue (a started lesson first, then the first lesson not started in study order). The path shows all 17 modules in study order, including Module 0 and Module 16, which the prototype's 15 stations predate.

0. The course path on the hub and the module pages starts at Module 15 ("Start from zero", studied first, `CURRICULUM.md`) and offers its placement check to skip to Module 0; until P42 is done, Module 15 shows as "coming".

1. Hub: live panel, path, continue, entries.
2. Module pages and interview practice.
3. Navigation, Dock pin (as decided), Explore, search.
4. Landing section with screenshots from `scripts/landing/capture.cjs` (nothing moves there).
5. Try before signing up: guest progress in the browser, joined on sign-up; private-mode exemptions only for the approved paths.

## Tests and checks

- The site crawl; axe; light, dark, 360 px; guest progress joins exactly once; screenshots compared with the approved prototype.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- The owner approves the hub on a computer, a phone and the desktop app.

## Where it stands (2026-12-17)

First pull request (Gurudeep306/Nexora#415), shipped:

- The course's plan as data: `scripts/engineering/build-curriculum.mjs` writes
  `content/engineering/curriculum.json` from `CURRICULUM.md` (17 modules in
  the order of study, 155 lessons, each module's address and folder);
  `hub/curriculum.ts` joins it with what is published and the learner's
  progress (station states, the next step).
- The hub `/engineering` (`client/src/pages/engineering/hub/`): the live panel
  on the visitor's own request (Navigation Timing in a browser tab, a direct
  request to the lab in the desktop app, R34), with the negotiated versions,
  "What if…" (P29's model, labelled), the browser's TLS hello when the lab can
  read it, a fresh connection when the probe names are live, and the DNS
  lookup; the path of all 17 stations; Next; the ways in.
- Module pages `/engineering/<nn>-<slug>` (lessons with their state, planned
  ones as "coming", the placement check, interview topics, module check and
  detective case as "coming"), interview practice `/engineering/interview`
  (every drill of the open lessons, not yet answered first) and labs
  `/engineering/labs` (DNS step by step, your connection, the shop).
- The page kit `pages/engineering/ep.css` (the approved prototype's styles,
  now shared; the prototype imports it until it is removed).
- Open to staff now; everyone else sees "coming soon" until Release 1
  (`pages/engineering/release.ts`, `HUB_OPEN`). Checked: axe 0, no sideways
  scroll, light, dark and 360 px (the site crawl), every message formatted
  with its values (`tests/engineering-hub.test.js`).

Second pull request (the owner chose to open it now, 2026-12-17):

- The hub and the pages around the lessons are open to everyone
  (`release.ts`), with an "Engineering" item in the menu (Grow), a Dock pin
  for new members (decision 8; a Dock someone already has keeps its pins)
  and Explore entries for the hub, labs and interview practice.
- Step 5, try before signing up (decision 7): a visitor without an account
  opens the hub, the labs and lessons 00-00 and 00-01 in a light frame of
  their own (`GuestFrame.tsx`, `guest.ts`; the same addresses pass private
  mode in `src/authz/access.js`); their progress stays in the browser and
  joins their account once, on sign-in (`player/join.ts`,
  `POST /api/engineering/me/join`, contract C7), graded again on the server.
  `tests/engineering-join.test.js`.

Third pull request: step 4, the landing. The tour on the landing page has a
third row, Nexora Engineering, with still pictures of the live hub in light
and dark (`client/public/landing/engineering-*.webp`), taken from the live
site as a visitor sees it (`node scripts/landing/capture.cjs engineering`;
a picture taken on a test server would show test timings).

Still to do: the owner's approval of the hub on a computer, a phone and the
desktop app (`OWNER-REVIEW.md`, "Waiting for you"); then the design prototype
is removed.

## Out of scope

- Lesson content.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
