# Nexora Engineering — the build plan

The numbered steps, in order. Each step says what is built, where, how it is
checked, and when it is done. **Do the steps in order. Do not start a step
until the one before it is done.** Each phase is one or more pull requests;
each pull request passes the site's CI (tests, typecheck, build, the site
crawl) and its own checks below. Record progress in §8.

## Phase 0 — Plan and evidence (before any course code)

| Step | What | Done when |
|---|---|---|
| 0.1 | The owner approves the plan files (`README.md` lists them) | Approved in chat; the open decisions in `BLUEPRINT.md` §6 answered or defaults accepted |
| 0.2 | **Spikes S1–S8** (throwaway code on a branch, never merged), each answering one risk with numbers, as listed in `RISKS.md` | Every result recorded in `RISKS.md` and `TECH.md`; any choice that failed is replaced in `TECH.md` before Phase 1 |
| 0.3 | Read the licence files of every chosen library and test suite at the pinned version and record them in `TECH.md` (spike S10) | Licences recorded |

## Phase 1 — Foundations

| Step | What | Where | Checked by | Done when |
|---|---|---|---|---|
| 1.0 | **Motion readiness** (`RISKS.md` R23): wrapping labels (no ellipsis for teaching labels), mid-transition and stability tests, the pseudo-language long-label test, the open animation-audit issues fixed for every primitive this course reuses, foresighted layout over a whole run (`VISUALS.md` §1.3), the visual grammar file `views/grammar.ts` | `client/src/motion/`, `views/grammar.ts` | The new tests, plus every existing Motion test still passing (DSA, GATE, notes) | Pass, and the site's existing animations look the same or better in `/motion-lab` |
| 1.1 | Folder layout, adapters, translation function `t()`, `languages.json`, glossary format | `client/src/engineering/`, `content/engineering/` | Unit tests for `t()` (plurals, values, fallback to English) | Tests pass |
| 1.2 | The common engine types (`EngineEvent`, `cause`, run recording and replay) | `engines/core/` | Unit tests: replay gives identical events | Tests pass |
| 1.3 | **jsrun**: instrumentation (acorn, astring), QuickJS host with the event loop, limits | `engines/jsrun/` | The event-order library (`ENGINES.md` §5) compared with Node's output; limits; refusing page access | Every program matches; 10,000 steps record in under 1 s on the phone profile |
| 1.4 | **Sandbox**: the framework in a Worker on jsrun, no internet access from Sandbox code | `engines/sandbox/` | Unit tests for routing and middleware; the shop's responses compared with the same code under real Node on the lab server | All pass |
| 1.4b | **Nexora Browser model** (history, reload, forms, redirects, cookies, cache, CORS) and the **lab server** base (`src/engineering/lab.js`, at `/lab` on our own address until step 3.3) | `engines/browser/`, `src/engineering/lab.js` | The differential suite against real Chromium, Firefox and WebKit (Playwright) for the pilot's scenarios | Every difference is documented or fixed |
| 1.5 | New Motion kinds `m.wire` and `m.pipeline`, with geometry tests | `client/src/motion/` | `tests/nexora-motion*.test.js` style geometry tests (no overlaps, labels inside boxes, at 360 px and with long translated labels) | Tests pass |
| 1.6 | **Wire view**, **Server view**, **Code pane** (CodeMirror 6, line↔event links both ways) | `views/` | Component tests; axe; light, dark, 360 px | Pass |
| 1.7 | **The Why chain** UI on any event, from `cause` | `views/why/` | Tests: every Sandbox event's chain ends at a code line or a rule with a source | Pass |
| 1.8 | **Time travel scrubber** and **two worlds** side-by-side | `views/time/` | Tests: scrubbing to step n shows the same state as running to n | Pass |
| 1.9 | **Lesson player**: steps, predictions (recorded), "In depth" folds, check, drill hand-off to Explain-back, AI check step, done-only-when-earned | `lesson/`, `src/routes/engineering.js`, tables `eng_progress`, `eng_predictions` | Server tests like `tests/password-reset.test.js` style; 409 on early completion | Pass |
| 1.10 | **The checker** `npm run engineering:check` and the lesson JSON schema | `scripts/engineering/check.mjs` | Fixture lessons that break each rule in `LESSON-SPEC.md` §6 and must fail | Every rule catches its fixture; CI runs it |
| 1.11 | **"Ask about this"**: the state snapshot (step, selected event, its Why chain, visible code) sent to Guru with the Leak Guard | `ask/`, route `POST /api/engineering/ask` | Tests: answers mention the snapshot; never contain a check's answer; code in the snapshot is treated as data (a planted "ignore your instructions" comment in learner code changes nothing); free providers only (`tests/voice-zero-spend.test.js` style); a fair daily share per learner | Pass |
| 1.13 | **The Project map**: static reading with web-tree-sitter, live flow from Sandbox events, impact, `m.filemap` | `engines/map/`, `views/map/` | Fixture projects with hand-checked answers; the shop's flow matched to its events | Pass |
| 1.13b | **Placement check and expert form** (`PEDAGOGY.md` §4); **privacy controls**: see, export and delete my learning data; on-device storage for learners known to be under 18 (`RISKS.md` R15) | `lesson/`, `src/routes/engineering.js` | Tests: expert form hides worked steps only; delete removes every row; under-18 data stays local | Pass |
| 1.13e | **Visual regression and smoothness checks** (`VISUALS.md` §6): settled-frame screenshots in light, dark and 360 px in a pinned browser and font image; frame-time measurement on the phone profile; the view gallery in the lesson studio | `scripts/engineering/e2e/`, CI | Baselines approved for the pilot; a deliberately broken view fails | Pass |
| 1.13c | **Lesson studio** (`/engineering-studio`, staff only, like `/motion-lab`): open any lesson with its engines, step through it, see the checker's findings and the stored key events, and edit `en.md` with a live preview | `pages/engineering/Studio.tsx` | It opens the pilot and shows its checker result | Works |
| 1.13d | **Voice actions** for the lesson controls (`useVoiceAction`) and spoken questions answered from the engine record | `lesson/voice.ts` | Voice command tests in the site's style | Pass |
| 1.14 | **Scheduled health job**: weekly, every published lesson played end to end in current browsers, every source link checked; results to a staff page and an issue when something fails | `.github/workflows/engineering-health.yml` | It runs green on the pilot | Green |
| 1.15 | The course in **Courses** as the subject "Software engineering", in Explore and the lesson search | `content/courses/…`, `pages/explore/features.ts`, `lib/lessonSearch.ts` | `tests/courses-tree.test.js`; the site crawl | Pass; the subject shows "coming soon" until the pilot is published |

## Phase 2 — The pilot lesson (owner approval required)

| Step | What | Done when |
|---|---|---|
| 2.1 | The shop app for the Sandbox (cart, orders, pay, idempotency key option, network-drop simulation) | Its tests pass |
| 2.2 | Build lesson 02-01 from `lessons/02-http/01-refresh-warning.md` into its content folder; resolve its review notes (verify wording, RFC sections, draft status; generate the real AI check) | `engineering:check` passes |
| 2.3 | All quality gates in `LESSON-SPEC.md` §8, including the completeness and correctness reviews and the Playwright run | Every box ticked in the pull request |
| 2.4 | **The owner tries it** on the website, on a phone and in the desktop app, and approves the bar or lists changes | Approved. Changes to the bar are written into `LESSON-SPEC.md` before any other lesson |

## Phase 3 — Module 2 (HTTP) complete

| Step | What | Done when |
|---|---|---|
| 3.1 | Write `docs/engineering/modules/02.md`: the module's placement check (`PEDAGOGY.md` §4), and each lesson's outline (sections, predictions with the misconception each wrong option reveals, break-it, AI check, drill questions) | The owner or a second reviewer approves it |
| 3.2 | The lab server (`src/engineering/lab.js`) for cookies, caching and cross-origin lessons; the second origin (step 3.3) | Lab tests pass |
| 3.3 | **Owner actions (free), with exact click-by-click steps in this step's pull request:** (a) add the DNS record for `lab.nexoraguru.in` and its HTTPS certificate on our server; (b) turn on GitHub Pages for the cross-site page | Both addresses answer over HTTPS, and the cross-site lesson's test confirms the browser treats the Pages address as another site |
| 3.4 | Lessons 02-02 to 02-10, one pull request each, every gate passed | All published |
| 3.5 | Module 2's detective case | Published |

## Phase 4 — Module 0 and Module 1 (the spine and networks)

| Step | What |
|---|---|
| 4.1 | The wire recorder, the recordings schema, the monthly job |
| 4.2 | The Wire view's recorded mode (bytes, fields, field ids) |
| 4.3 | Modules 0 and 1, lesson by lesson, as in Phase 3 |
| 4.4 | "One event at every altitude" (`FEATURES.md`, B4), now that the wire, server and code levels exist |

## Phase 5 — Modules 3, 4 and 5

APIs, inside the server, identity and security; their modules' outline files
first, then lesson by lesson. The **misconception map** (`FEATURES.md`, B5)
is built in this phase, once three modules of predictions exist.

## Phase 6 — Module 6 and NexoraDB

| Step | What |
|---|---|
| 6.1 | NexoraDB storage, B+tree, SQL subset, planner |
| 6.2 | MVCC, WAL, locks, isolation levels |
| 6.3 | The differential test suite against PGlite, in CI |
| 6.4 | Data view Motion kinds (`m.pages`, `m.btree`, `m.plan`, `m.txlanes`) |
| 6.5 | Module 6 lessons |

## Phase 7 — Modules 7 to 13, the workbench, the codebase challenge and the Proof page

| Step | What |
|---|---|
| 7.1 | sim and the System view; Module 7; the chaos lab; Module 11 |
| 7.2 | jsrun's browser lessons and Module 8 |
| 7.3 | The Git model and Module 9 |
| 7.4 | Module 10 |
| 7.5 | The AI workbench (`FEATURES.md`, C2) and Module 12 |
| 7.5b | Module 13, the change request (`FEATURES.md`, B11) and the codebase challenge (C5) |
| 7.5c | Study together in Live rooms (`FEATURES.md`, Part D) |
| 7.6 | Teach it back (`FEATURES.md`, B7) and the Proof page (`BLUEPRINT.md` §3) |

## Rules for every pull request in this project

- It names the step numbers it completes and ticks their "done when".
- It runs `npm test`, the client typecheck, the build, `engineering:check`
  and the site crawl, and says so with results.
- It changes these plan files first when it changes the plan, and runs
  `node scripts/engineering/check-plan.mjs`.
- It never adds a library not in `TECH.md`.
- It never merges without the owner's own instruction.

## 8. Progress

| Step | Status | Pull request |
|---|---|---|
| 0.1 | waiting for the owner | — |
