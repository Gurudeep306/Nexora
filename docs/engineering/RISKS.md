# Nexora Engineering — risks, findings and decisions

Every serious risk found while planning, what the research showed, and what
was decided. When a new risk is found, add it here first, then change the
plan. Nothing here is deleted; a risk that is settled stays, marked settled,
so later sessions know why the plan is the way it is.

Status: **open** (needs a Phase 0 spike or more evidence), **settled**
(decided, and the plan changed), **watch** (accepted, with a check that
catches it if it gets worse).

---

## R1. The in-browser server cannot set real cookies — settled

**Finding.** A response made inside the browser (by a Service Worker) cannot
carry `Set-Cookie`: it is a forbidden response header in the Fetch standard,
so browsers drop it (W3C ServiceWorker issue #837; MDN, Set-Cookie). Every
session, login and cookie lesson would have failed on the original design.

**Decision.** The Sandbox no longer depends on the real browser's hidden
machinery. Lessons use the **Nexora Browser model** (`ENGINES.md` §2): a
visible browser that implements cookies (RFC 6265 and its update), the HTTP
cache (RFC 9111), redirects, history and reload, and CORS checks (the Fetch
standard), with every cookie and cache entry shown on screen. Real-browser
behaviour is shown separately, on the lab server, in the learner's own
browser (R2).

## R2. A real browser's refresh warning is not the same everywhere — settled

**Finding.** Reloading a page that came from a POST inside an embedded frame
behaves differently by browser: Chrome resends without asking, Safari asks
(WHATWG HTML issue #6600). The pilot lesson relied on the real dialog
appearing.

**Decision.** The lesson's main path uses the Browser model, which follows
what the standard asks for (user agents should make the user aware before
repeating an unsafe request; RFC 9110, §9.2.1) and is the same for everyone.
"**Try it in your real browser**" opens the shop on the lab server in a new
tab (top level, not a frame), where the learner sees their own browser's
real dialog. The lesson says plainly that browsers differ in some cases and
shows how. Phase 0 records each major browser's real behaviour (spike S6) so
the lesson's statements are exact.

## R3. Service Workers in the desktop app — settled

**Finding.** WebKit (the Mac app's web view) refuses Service Worker
registration on custom app schemes such as `tauri://`; it allows them on
`http://localhost`. Our app serves pages from `http://127.0.0.1:47821`, which
should work, but it adds a moving part to the core of every lesson.

**Decision.** Removed from the core: with the Browser model (R1), no lesson
needs a Service Worker. The site's existing worker (push alerts) is not
touched by this course.

## R4. Recording HTTP/3 (QUIC) with full decryption — open

**Finding.** Wireshark can decrypt QUIC from Chromium when key logging is on
(Chrome 89 and later), but users report cases where the handshake decrypts
and later packets do not.

**Decision.** Spike S4 must produce one complete, fully decrypted HTTP/3
recording in CI, using Chromium driven by Playwright with `SSLKEYLOGFILE`
set. If it can't be done reliably, the HTTP/3 parts of 01-05 use a Model
view (labelled), built from the QUIC standard (RFC 9000 and RFC 9114), and
TLS and HTTP/2 stay Recorded.

## R5. The JavaScript engine's speed and async code — settled, measured in S1

**Finding.** quickjs-emscripten's "asyncify" build is about twice the size
and runs at about 40% of the plain build's speed; ordinary `async` functions
and promises work in both builds. Crossing between the engine and the page is
the expensive part.

**Decision.**

- Use the plain (sync) build only. Our host never makes QuickJS wait
  synchronously for the page; promises, timers and the event loop are run
  inside the engine by our host.
- Instrumentation writes its events into an array inside the engine, which
  the host collects in batches (not one crossing per step).
- `Date`, `Math.random` and timers are replaced by seeded, deterministic
  versions, so every run can be replayed exactly.
- Spike S1 measures the 10,000-steps-in-under-a-second target on a phone
  profile.

## R6. Drawing busy scenes smoothly — settled, measured in S5

**Finding.** No rigorous recent benchmark exists, but reports agree that SVG
slows down once a few hundred elements animate at once, and that canvas holds
up much longer.

**Decision.**

- Nexora Motion (SVG) draws lesson scenes, which have fewer than about 200
  moving items.
- Busy simulations (the chaos lab, thousands of requests) draw traffic as
  flows on a canvas layer (as the site's `effects/Specks.tsx` does), with
  counts and rates as numbers, never one element per request.
- Spike S5 measures both on a mid-range phone profile and records the real
  limit in `TECH.md`.

## R7. Building our own database is large — watch

**Risk.** NexoraDB is the biggest engine. If it slips, Module 6 slips.

**Decision.** It is built in two stages (storage, B+tree and planner first;
then MVCC, the log and isolation), each tested against Postgres, and Module 6
lessons are split to match, so the first half can ship before the second.
The rest of the course doesn't depend on it.

## R8. Writing about 100 complete lessons — watch

**Risk.** The standard is high and the count is large. Rushing would lower
quality; going slowly could stall the course.

**Decision.** The authoring workflow in `LESSON-SPEC.md` §8: each lesson is
drafted from its outline by an agent, reviewed for completeness and
correctness by a reviewer from a different model family, checked by the
machine gates, and spot-checked by the owner. The owner's approval of the
pilot sets the bar once. Module order puts the most interview-valuable
modules first (2, 0, 1, 3, 4, 5, 6).

## R9. Free AI providers run out or answer badly — watch

**Risk.** "Ask about this", Teach it back, the drill scoring and the
workbench all use free AI providers, which have daily limits and vary in
quality.

**Decision.**

- Every lesson is complete without AI (`BLUEPRINT.md`, rule 6).
- AI features use a fair daily share per learner and say plainly when it is
  used up.
- Scoring uses the existing Explain-back (which quotes the learner's words
  for every point) rather than a free judgement.
- The Why chain, the checks and the views never use AI, so the core can't be
  wrong because a model was.

## R10. Prompt injection through code shown to the AI — settled

**Risk.** "Ask about this" sends the learner's code to Guru. A comment in
that code could try to give the AI instructions.

**Decision.** The snapshot is sent as data, clearly fenced, and Guru's
instructions say code is never an instruction. A test plants such a comment
and checks nothing changes (`BUILD-PLAN.md`, 1.11).

## R11. The model browser drifting from real browsers — watch

**Risk.** Browsers change. A model that was right could become wrong.

**Decision.** Differential tests run every scenario of the Browser model
against real Chromium, Firefox and WebKit (Playwright) on the lab server, in
CI and in the weekly health job. A difference is either a known,
documented browser difference (shown to learners as such) or a bug to fix.

## R12. Large recordings of runs (time travel) — settled

**Risk.** Recording every step of long runs could use a lot of memory.

**Decision.** Runs are capped (steps and time, per engine), and stored as
seed plus inputs plus knob settings; anything not on screen is replayed from
those rather than kept. Saved runs go to IndexedDB, with a size cap.

## R13. The lab server is a public part of the live server — settled

**Risk.** The lab's real shop accepts requests from anyone's browser (and,
for the cross-site lessons, from our GitHub Pages page). Done carelessly, it
could be abused, fill the server, or touch real accounts.

**Decision.**

- Lab data lives only in memory, per visitor, keyed by a lab-only cookie, and
  expires after one hour; there is a cap on visitors and orders, and the
  oldest are dropped first. Nothing is written to the database.
- Strict rate limits per address. No real payments, emails or external calls,
  ever: "pay" only records a pretend order.
- The lab never reads or sets the site's sign-in cookie. On
  `lab.nexoraguru.in` it is a different host; under `/lab` on the main
  address its cookies are scoped to the `/lab` path and have their own names.
- The lab's paths pass the site's private mode (like `/reset/<token>` and
  `/pad/<token>` do), and only those paths.
- The cross-site page on GitHub Pages only ever targets the lab, and says on
  the page that it is a teaching demonstration.

## R14. Lessons that become wrong when the world changes — watch

**Risk.** A browser, a standard or a common practice changes, and a lesson
quietly becomes wrong.

**Decision.** The `verified` date on every lesson, the citation checker,
the browser differential suite, the monthly recordings and the weekly health
job (`FEATURES.md`, Part A). A lesson not verified for 12 months is flagged
on the staff page for review.

---

## Phase 0 spikes (each answers a risk with numbers)

| Spike | Question | Pass |
|---|---|---|
| S1 | QuickJS (plain build) with our batched instrumentation: speed on a mid-range phone profile | 10,000 steps recorded in under 1 s |
| S2 | CodeMirror 6 on a real phone and in the desktop app's web views (WebKit, WebView2) | Typing, selection and the on-screen keyboard work |
| S3 | PGlite in Node (the reference for NexoraDB's tests) and in the browser for real-SQL lessons: download size, start time | Recorded in `TECH.md`; loads only when a data lesson opens |
| S4 | One fully decrypted HTTP/3 recording from Chromium with key logging, in CI | Every packet decrypted, or the fallback in R4 is chosen |
| S5 | Motion (SVG) vs a canvas layer on a mid-range phone profile | The real element limit recorded |
| S6 | The real refresh-after-POST behaviour in current Chrome, Firefox and Safari, top-level and in a frame | Recorded with screenshots; the pilot's wording matches |
| S7 | dagre vs ELK on the Module 11 diagrams and the Project map | The clearer one chosen, with screenshots |
| S8 | web-tree-sitter grammars: size and parse speed on a 200-file project in the browser | Under 3 s on a mid-range laptop profile |

## Sources for these findings

- W3C ServiceWorker issue #837, "Support modifying cookies on an intercepted
  fetch": https://github.com/w3c/ServiceWorker/issues/837
- MDN, Set-Cookie header:
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
- WHATWG HTML issue #6600 (reloading pages that came from a POST):
  https://github.com/whatwg/html/issues/6600
- WebKit refusing Service Workers on a custom scheme in a Tauri app:
  https://github.com/monochrome-music/desktop-app/issues/14 and
  https://bugs.webkit.org/show_bug.cgi?id=206741
- Decrypting QUIC from Chromium in Wireshark:
  https://groups.google.com/a/chromium.org/g/proto-quic/c/ipE8nq8MSgc and
  https://ask.wireshark.org/question/27348/quic-decrypt-problem
- quickjs-emscripten build variants (asyncify size and speed):
  https://github.com/justjake/quickjs-emscripten
- SVG vs canvas reports: https://www.yworks.com/blog/svg-canvas-webgl,
  https://apexcharts.com/blog/svg-vs-canvas-charts
- PGlite's single-transaction design: https://github.com/electric-sql/pglite/issues/323
  and the Zeta-Lite paper, https://arxiv.org/html/2609.01818v1
