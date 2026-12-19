# Nexora Engineering — the work split between agents

**Every agent session working on Nexora Engineering reads this file first, after `README.md`.**
It splits the remaining phases into lanes so that two agents never take the same work, says the order each
lane follows, and lets each lane keep working and shipping without waiting for the owner.

Written 2026-12-16 at the owner's request. Lane C is reserved for a third agent the owner will add later.

## 1. Owner decisions for these lanes (2026-12-16)

These replace the matching rules in `phases/README.md` and phase files **for work done under this file**:

1. **Agents merge their own pull requests.** When a phase (or a part of one) is done and every check and all
   CI pass, the agent squash-merges its pull request, waits for the "Deploy site" workflow, and checks the
   change on https://nexoraguru.in. If the deploy fails or the live site breaks, it opens and merges a revert
   pull request at once and writes what happened in `OWNER-REVIEW.md`.
2. **Approvals become reviews after the fact.** The owner approved the lesson bar (02-01) on 2026-12-11.
   A lesson that passes every gate in `LESSON-SPEC.md` §8 is published (no `draft: true`). Module outlines,
   new designs and new views are built and shipped when they follow `PRESENTATION.md`, `VISUALS.md` and the
   approved prototype (P28). Each such item is listed in `OWNER-REVIEW.md` for the owner to review later;
   changes the owner asks for come back as new work in the right lane.
3. **Owner-only steps never block a lane.** Server, DNS, account, phone and money steps are written click by
   click into `OWNER-REVIEW.md` ("Waiting for you"). The agent builds everything else, with the plan's
   fallback where one exists (for example the Model replay until the live probes run), marks the phase
   **done (… waits for the owner)** as earlier phases did, and moves on. A phase marked that way counts as
   done for every phase that depends on it.
4. **Overruns don't stop work.** Past 1.5× a phase's size estimate (`PREMORTEM.md` F1), the agent writes a
   line in `OWNER-REVIEW.md` (what took longer and why) and continues; it splits the phase into smaller pull
   requests if that helps.
5. **The second-reviewer reviews** (`LESSON-SPEC.md` §8, "another model family") are run with any free model
   allowed by Admin → AI models when one is available; when none is, the agent runs the review checklist
   itself, says so in the pull request, and lists the lesson in `OWNER-REVIEW.md`.

Everything else stays: `AGENTS.md`, the quality gates, curriculum order for lessons, free and licensed
parts only, no copied material, never committing to `main`, never skipping a test.

## 2. The lanes

### Lane A: the lessons (content, in curriculum order)

Lane A writes every lesson, module outline, lab, placement check, module check and detective case, one
module after another. Do the next item whose dependencies are done; never skip ahead in this list.

| Order | Phase | Notes |
|---|---|---|
| A1 | **P12** step 5: finish **02-02** | Continue the open pull request [Gurudeep306/Nexora#406](https://github.com/Gurudeep306/Nexora/pull/406) (check out its branch; do not open a second one). |
| A2 | P12: **02-03** | |
| A3 | P12: **00-01** | Use the Model replay for the live DNS/TLS steps until P29's live probes run; then switch (lane B tells you in the Asks table). |
| A4 | P12: close the phase | 00-00 out of draft once it passes every gate; run the outstanding second reviews (§1.5); mark P12 done. |
| A5 | **P42** Module 15, start from zero | Studied first by learners. |
| A6 | **P13** Module 2 (the rest) | |
| A7 | **P14** Modules 0 and 1 | Needs P29 (lane B); "done (waits for the owner)" counts. |
| A8 | **P15** Modules 3, 4 and 5 | |
| A9 | **P18** Module 6 | |
| A10 | **P20** Modules 7 and 11: speed and scale, **system design** | Uses the simulator (P19) and the Design Studio (P43), both done. |
| A11 | **P45** Module 16: distributed systems | |
| A12 | **P21** Module 8 → **P23** Module 9 → **P24** Module 10 → **P25** Module 12 → **P26** Module 13 → **P32** Module 14 | In this order. |

### Lane B: the platform and features (engines, site, tools)

Lane B builds everything that is not lesson content, and serves lane A's requests (§4). Take the first item
in this list whose dependencies are done; if it is blocked, take the next one; come back when it unblocks.

| Order | Phase | Depends on |
|---|---|---|
| B1 | **P29** Live probes | P05 (done); S11's server steps go to `OWNER-REVIEW.md` |
| B2 | **P30** The hub, module pages, interview practice | P08, P28, P29 |
| B3 | **P37** Discovery and mistakes | P08, P30 |
| B4 | **P39** Launch readiness | P29, P30 (Cloudflare Pages steps go to `OWNER-REVIEW.md`) |
| B5 | **P33** Seeded variants and the daily incident | P08, P12 (lane A) |
| B6 | **P27** Teach it back, the Proof page, Study together | P12 (lane A) |
| B7 | **P36** Replayable proof and readiness by role | P27, P33 |
| B8 | **P35** The classroom | P27, P33 |
| B9 | **P38** X-ray any website | P29, P37 |
| B10 | **P41** Your next best step | P15 (lane A), P33 |
| B11 | **P34** The interview simulator | P09, P20 (lane A), P33 |

**When every remaining lane B item is blocked:** work through the Asks table (§4); if it is empty, improve
what lane B already shipped without changing its contracts: failing or missing tests, the differential
suites, speed budgets, accessibility (axe 0), phone width and dark theme, in that order, one small pull
request at a time.

### Lane C: the Nexora Ink redesign

Assigned 2026-12-16; the owner approved the plan's open questions on 2026-12-17
(`docs/redesign/OWNER-REVIEW.md`). Lane C redesigns the whole site, every page and part, in the "Nexora Ink" look, behind
the `ui_ink` site switch. Its plan is `docs/redesign/` (start with `docs/redesign/README.md`). Its review
file is `docs/redesign/OWNER-REVIEW.md`. §1 applies to Lane C, except that the flip (redesign phase 13)
needs the owner's explicit yes.

- Lane C owns the look: `client/src/theme/`, `client/src/styles/`, `client/src/components/sc/`, the
  shell (`components/layout/`), brand, icons, fonts, and new `*Ink` page components.
- Lanes A and B keep building with the shared kit. When Lane C changes a shared component's API, it says
  so in the Asks table (§4), and fixes the callers in the same pull request.
- Engineering pages (`client/src/engineering/`, `pages/engineering/`) get their new look from the kit
  and from Nexora Motion's figure grammar. Lane C changes their page frames only, after asking Lane B
  in the Asks table (§4).

## 3. Who owns which files

- **Lane A** owns lesson and module content: `docs/engineering/modules/`, `docs/engineering/lessons/`, the
  lesson files under `content/engineering/` (lessons, labs, placement and module checks, detective cases,
  the shop's versions), and each lesson's entries in `content/engineering/coverage.json`.
- **Lane B** owns the engines, views, player, site pages and server code for Engineering (under
  `client/src/engineering/`, `client/src/pages/engineering/`, `src/` and `scripts/engineering/`, except
  lesson content).
- **A change across the line** goes through the Asks table (§4). Exception: a lesson may add its own scene
  data, glossary terms or fixtures that an engine already supports.
- **Shared files** both lanes edit: `phases/README.md` (status table), `RISKS.md`, `OWNER-REVIEW.md` and the
  Asks table here. Edit only your own rows; before merging, update your branch from `main` and keep both
  lanes' rows when resolving conflicts.

## 4. Asks between lanes

Lane A writes a row when a lesson needs something from an engine, view or the site; lane B writes one when a
feature needs content. The other lane takes open asks before starting its next phase, and marks them done
with the pull request link.

| # | From → to | What is needed, and for which lesson or phase | Status |
|---|---|---|---|
| 1 | B → A | When P29's live probes run on the server, lesson 00-01 switches from the Model replay to them. P29 is built ([Gurudeep306/Nexora#413](https://github.com/Gurudeep306/Nexora/pull/413)): the page calls are `engines/wire/live.ts` (`panel`, `measure`, `lookup`, `readHello`) with events `dns.*`, `tls.hello`, `net.timing`. `GET /lab/net/panel` says per probe whether it is `live`; the hello reader and fresh names go live once the owner runs `deploy/lab-net/setup.sh` | open (the DNS lookup and timings are live now; hello and fresh after the owner's step) |
| 2 | A → B | Lesson player: a scene that shows **two worlds** side by side (`views/time/TwoWorlds.tsx`) and the **knobs** (`lesson.json` `knobs`, `views/knobs/`), as `modules/02.md` planned for 02-03 (the three methods side by side; repeat count and the lost answer). 02-03 ships with one scene per step meanwhile and adopts them when they exist | done: a scene sets `worlds: { b: { entry?, actions? }, view, labels: [a, b] }` (world B is the scene with another server version or other actions; shown side by side once the prediction is answered) or `knobs: [{ id, label, values }]` with `vary(values) → actions` (each turn plays the scene again with the actions its values give; `compare` is the view the two runs line up in). Names are `label scene.<scene>.<key>` blocks (`lesson/scene.ts`) |
| 3 | A → B | Server view: show what a store **holds** after each step (its rows), not only that it was used, so a lesson can point at the stored address (02-03) or order (02-02) on the stage. Meanwhile those lessons answer with the stored row and end on a page that lists it | done: a new view, `data` ("Data", `views/data/`): what each store holds after the step, one table per store, rows marked New, Changed or Removed. Add `'data'` to a scene's `views` (gallery `?section=data`) |
| 4 | A → B | Lesson 00-01 (`RISKS.md` R52): P29 records the visit (`engines/wire`: `net.timing`, `dns.*`, What if as the Model), but nothing draws it in a lesson yet. Needed: (a) a **scene kind** in `lesson/scene.ts` that plays the learner's **own visit** through `live.ts` (`measure`, `lookup`), labelled Live, and a **Model replay** of the same hops when a number is missing or for "what if" (cached DNS answer, reused connection, round-trip time; `whatif.ts`), labelled Model; (b) the **Wire view** drawing `net.timing` as hops (DNS, TCP, TLS, waiting, download) with their milliseconds, and `dns.*` as the resolver's walk; (c) the key-events rig able to verify a Model scene (a Live one can't be replayed) | done: a scene sets `visit: 'own'` (the learner's own visit, Live; the Model replay with a line saying why when the browser gives no timings), `visit: 'model'` with `model: { rttMs, serverMs, bytes, reused, cachedDns, tls, dnsMs }` (Model, the same every time: the knobs and "what if"), or `dns: { name, type? }` (our lab's live lookup, the Model walk when it cannot run). The Wire view draws a visit (browser, resolver, site; hops that took no time send nothing) and a lookup (our lab and each name server). Key events store Model scenes; the lesson runner plays live scenes as their Model, so pictures stay the same (`engines/wire/core/visit.ts`, `player/VisitStage.tsx`, gallery `?section=visit`) |
| 5 | A → B | For your review, after the fact (P42, lesson 15-01): lane A changed lane B files where Module 15 needed it. The lab runner gives every test the learner's files and loads only code files into jsrun (`lesson/labRun.ts`, `src/engineering/judge.js`, `src/engineering/labs/README.md`); `lesson.schema.json` and `e2e/key-events.mjs` know the `machine` engine; `views/Stage.tsx` asks a view for its own step title (`TITLES`; the toy machine titles a long run by how it ended) | done (review) |
| 6 | A → B | For your review, after the fact (P42, lesson 15-02): the Picture view (`views/picture/`, view id `picture`), Nexora Motion's `paint` on a grid cell (a pixel's own colour, `GridApi.paint`; the one colour that is data, not state), and "type your own" on machine scenes (`type: true` in `lesson/scene.ts`, `typedScene`; `player/TypeText.tsx`, shown by `LessonStage.tsx`). For the phone's frame budget: more than 16 blocks arriving in one step arrive a row at a time (`enterDelays` in `motion/choreo.ts`); the Bytes view lists a text run by its characters only, a byte's bits to a line (`views/bytes/bytes.ts`; a structure's `wrapMax` sets its line width); `wrapLines` keeps a cache and the stage skips redrawing blocks that did not change | done (review) |
| 7 | A → B | For your review, after the fact (P42, lesson 15-03): jsrun 1.3.0's knob `read` (`engines/jsrun/core/read.ts`, `tokenize` in `adapters/acorn.ts`; kinds `code.words` and `code.tree`, recorded for the entry file before it runs; a SyntaxError from the reader now carries acorn's line and column), the program story (`program` on a scene; `programStory`, `programSteps` and `playProgram` in `views/time/story.ts`: a step per statement and per call, cut after n steps for a prediction; the version sits in `engines/jsrun/version.ts` so a story names it without loading QuickJS), the Reading view (`views/read/`, view id `read`), and `key-events.mjs` playing program scenes | done (review) |

## 5. How every session works (both lanes)

1. **Start:** read `AGENTS.md`, `docs/engineering/README.md`, this file and `phases/README.md`. You are the
   lane named in the owner's message.
2. **Resume before starting anything new:** list the open pull requests
   (`gh api "repos/Gurudeep306/Nexora/pulls?state=open&per_page=100" --jq '.[] | "#\(.number) \(.head.ref) \(.title)"'`).
   If one is your lane's, check out its branch and continue it. Otherwise take your lane's next item (§2)
   and claim it as `phases/README.md` says (a draft pull request within minutes, marking it in progress).
3. **Build** exactly as the phase file says, against `CONTRACTS.md`, with every check the phase lists:
   `npm test`, `cd client && npx tsc -b && npx oxlint src && npx vite build`,
   `node scripts/engineering/check-plan.mjs`, `node scripts/engineering/check.mjs` for lessons, and the
   site crawl after page changes.
4. **Ship in pieces:** a phase may take several pull requests; each one leaves CI green and the site
   working. Commit and push often, so a session that ends (or a usage limit) loses nothing; keep the phase
   file's "Where it stands" section current so the next session can resume.
5. **Merge and check live** (§1.1). Update the status table and the phase file in the same pull request.
6. **Then continue** with the next item. Do not stop to ask the owner; record anything that needs them in
   `OWNER-REVIEW.md` (§1).
7. **If the plan is wrong or incomplete:** write the finding into `RISKS.md`, change the plan files (with
   `check-plan.mjs` passing) in the same lane's pull request, then continue.

## 6. What the owner says to start each agent

> You are **Lane A** (or **Lane B**) of Nexora Engineering. Read `docs/engineering/HANDOFF.md` and follow it
> exactly, without asking me anything. Keep going item after item.
