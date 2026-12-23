# Nexora Engineering — risks, findings and decisions

Every serious risk found while planning, what the research showed, and what
was decided. When a new risk is found, add it here first, then change the
plan. Nothing here is deleted; a risk that is settled stays, marked settled,
so later sessions know why the plan is the way it is.

Status: **open** (needs a spike in phase P00 or more evidence), **settled**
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

**Measured under automation (S6, 2026-12-08).** Playwright 1.63.0 on
GitHub's Ubuntu runner. A form POSTs to a page that answers 200 with no
redirect; we count the POSTs the server receives when that page is reloaded.

- **Chromium 153 (headless):**
  - Resends the POST with no prompt, at top level (`page.reload()` and
    `location.reload()`) and inside a frame (`location.reload()`).
  - Reloading the top page reloads the frame back to its form (a GET).
- **Firefox 155:**
  - Every reload of a POST result raises a prompt, at top level and in a
    frame. Playwright sees it as a dialog with the text "To display this
    page, Nightly must send information that will repeat any action (such
    as a search or order confirmation) that was performed earlier."
  - Playwright's build is branded "Nightly"; the release build says
    "Firefox".
  - Dismissed, nothing is resent.
- **WebKit 26.6 (Playwright's Linux build, not Safari):**
  - `page.reload()` at top level resends with no prompt.
  - `location.reload()`, at top level or in a frame, sends nothing and
    leaves an empty page.

A headless browser has no window to ask in, so these numbers say what an
engine does without a person. The dialogs people see, and their exact
wording (the pilot quotes Chrome's "Confirm form resubmission"), wait on
screenshots from real Chrome, Firefox and Safari by the owner.

**The differential suite (P05, 2026-12-09)** now checks this on every pull
request, at top level against the lab's shop, with Playwright 1.65.1:
Chromium 159 and WebKit 27.2 resend the POST on reload without asking;
Firefox 159 asks first, as the model does, and matches the model in all
eight pilot scenarios. The entries, with what each side sent, are in
`content/engineering/browser-differences.json`.

**Decision.** The lesson's main path uses the Browser model, which follows
what the standard asks for (user agents should make the user aware before
repeating an unsafe request; RFC 9110, §9.2.1) and is the same for everyone.
"**Try it in your real browser**" opens the shop on the lab server in a new
tab (top level, not a frame), where the learner sees their own browser's
real dialog. The lesson says plainly that browsers differ in some cases and
shows how. Phase P00 records each major browser's real behaviour (spike S6) so
the lesson's statements are exact.

## R3. Service Workers in the desktop app — settled

**Finding.** WebKit (the Mac app's web view) refuses Service Worker
registration on custom app schemes such as `tauri://`; it allows them on
`http://localhost`. Our app serves pages from `http://127.0.0.1:47821`, which
should work, but it adds a moving part to the core of every lesson.

**Decision.** Removed from the core: with the Browser model (R1), no lesson
needs a Service Worker. The site's existing worker (push alerts) is not
touched by this course.

## R4. Recording HTTP/3 (QUIC) with full decryption — settled, measured in S4

**Finding.** Wireshark can decrypt QUIC from Chromium when key logging is on
(Chrome 89 and later), but users report cases where the handshake decrypts
and later packets do not.

**Decision.** Spike S4 must produce one complete, fully decrypted HTTP/3
recording in CI, using Chromium driven by Playwright with `SSLKEYLOGFILE`
set. If it can't be done reliably, the HTTP/3 parts of 01-05 use a Model
view (labelled), built from the QUIC standard (RFC 9000 and RFC 9114), and
TLS and HTTP/2 stay Recorded.

**Measured (S4, 2026-12-08): passed; HTTP/3 stays Recorded.**
- Setup: Chromium 153 (Playwright 1.63.0) with `SSLKEYLOGFILE`, forced
  onto QUIC, captured by dumpcap and read by tshark 4.2.2 on GitHub's Ubuntu
  runner.
- Six page loads (`cloudflare-quic.com` three times, `www.google.com` three
  times), all over HTTP/3 (`nextHopProtocol: "h3"`).
- Every QUIC packet decrypted, in every capture: 42–45 and 1,161–1,164
  packets, 0 decryption failures, 0 undecrypted payloads, frames read in
  every packet, and HTTP/3 HEADERS frames read (2 and 56–59).
- Without the key log, only 5–16 packets per capture show frames (the
  handshake's first packets).
- The capture must run as the runner user (dumpcap with capture rights):
  tshark run as root could not write the file.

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

**Measured (S1, 2026-12-08): passed.** A bubble sort of 86 numbers
(10,897 recorded steps) records in 10.2 ms (median of 7; worst 11.2 ms) in
Chromium on the mid-range phone profile (CPU 4× slower), 3.5 ms at full
speed; the engine starts in 64 ms on the phone profile. Batching matters:
one crossing per step takes 119.3 ms on the same profile, eleven times as
long. Keeping three values per step (what a recording needs) takes 35.7 ms
(worst 134.4 ms). Download: the QuickJS WebAssembly file is 503,134 bytes
(231,409 gzip), the instrumentation code (acorn, astring and ours)
321,708 bytes (68,670 gzip). Method and numbers: "Spike results" below.

**Found by test262 (S10).** Our instrumentation must never put a step call
inside a directive prologue: placing `__r()` before `"use strict"` turns the
directive into a plain string, so strict mode silently switches off. The
first version did this and failed 24 of the 57 runnable test262
`directive-prologue` tests that pass without instrumentation; skipping
directives fixed all 24 (57 of 57, and 372 of 372 `statements/for`). The
jsrun phase keeps this rule and these test262 folders in its tests.

**Found by a second test262 run with step recording (S10).** A separate P00
run (Gurudeep306/Nexora#345, closed as a duplicate) recorded steps on 910
test262 tests (`for`, `while` and assignment). Plain QuickJS passed 901; a
naive recorder changed the result of 45 of them, for three reasons the real
recorder (P03) must avoid:

- **Re-reading a value to record it changes behaviour.** Recording `x`
  after `x = …` by reading `x` again runs getters, `with` scopes and proxies
  a second time. The recorder captures the expression's own value instead
  (it wraps the expression).
- **Parse with the program's own strictness** (`"use strict"`, modules), or
  the recorder accepts code the engine rejects.
- **Generated nodes need source positions**, or the Code pane lights the
  wrong line.

Two engine settings were also needed:

- Without `setMaxStackSize`, a deeply recursive test crashed the host.
- Freeing a runtime whose program left reference cycles aborted (a QuickJS
  teardown assertion), so teardown must be guarded or runtimes reused.

**Built (P03, 2026-12-09).** jsrun keeps every rule above. It also found,
and now keeps, three more:
- **An anonymous function assigned to a name** (`const f = () => {}`) must
  stay the direct right-hand side, or it loses its name.
- **Nothing inside `with` is recorded**: there, even looking up the
  recorder's names goes through the object, and a Proxy sees it.
- **QuickJS's stack limit must be below what the WebAssembly host can bear**:
  256 KiB. At 1 MiB, test262's deep-recursion tests crashed Node.

Results:
- **test262**: 1,628 tests (statements for, while, do-while, async-function;
  expressions assignment, compound-assignment, prefix and postfix
  increment, await; directive-prologue), every one with the same result plain
  and instrumented. 19 fail both ways: QuickJS's own gaps, 6 proper tail calls
  and 13 old assignment-order cases.
- **Event order**: 14 event-order programs print exactly what Node prints.
- **Browsers**: in Chromium (and in CI, Firefox and WebKit), the Worker's
  event logs are byte-identical to Node's.
- **Speed**: 10,000 steps record in 164 ms on the phone profile (CPU 4×
  slower), well inside S1's 1-second target.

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

**Measured (S5, 2026-12-08).** Each item is a Motion-style block (`<g>`
with a rounded `rect` and a label) plus its connecting line. N items move
every frame for 4 s in Chromium on a 412×915 phone viewport at 2× pixel
density, with the CPU 4× slower. Frames per second:

| Moving items | SVG, Windows | Canvas, Windows | SVG, no GPU (Linux) | Canvas, no GPU (Linux) |
|---|---|---|---|---|
| 50 | 60 | 60 | 60 | 58 |
| 200 | 59 | 60 | 54.9 | 17 |
| 500 | 24.6 | 41.2 | 28.2 | 7.3 |
| 2,000 | 5.6 | 19.1 | 7.6 | 3.6 |

- On Windows (GitHub's `windows-2022`) Chromium composites and draws the
  canvas through Direct3D, on Microsoft's basic render driver.
- The Linux column is a container with no graphics at all (SwiftShader
  software): canvas is slowest there, so that column only bounds SVG from
  below.
- **The limit: SVG keeps 59–60 fps up to 200 moving items on the phone
  profile and falls below 30 fps by 500.** Canvas is ahead from 500 items
  wherever it is accelerated.
- The decision above stands: lesson scenes under 200 moving items in
  Motion, busier traffic as canvas flows.
- A run on a real phone is waiting on the owner (the phone check page).

## R7. Building our own database is large — watch

**Risk.** NexoraDB is the biggest engine. If it slips, Module 6 slips.

**Decision.** It is built in two stages (storage, B+tree and planner first;
then MVCC, the log and isolation), each tested against Postgres, and Module 6
lessons are split to match, so the first half can ship before the second.
The rest of the course doesn't depend on it.

## R8. Writing about 100 complete lessons — watch

**Risk.** The standard is high and the count is large. Rushing would lower
quality; going slowly could stall the course.

**Decision.** The authoring workflow in `LESSON-SPEC.md` §7: each lesson is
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
- "Ask about this" (P09) answers from the engine record first; only other
  questions reach Guru. The share is 30 questions a day (`ENG_ASK_DAILY`); an
  off-topic question or one no free model answered is not counted, and the
  answer never names the model.

## R10. Prompt injection through code shown to the AI — settled

**Risk.** "Ask about this" sends the learner's code to Guru. A comment in
that code could try to give the AI instructions.

**Decision.** The snapshot is sent as data, clearly fenced, and Guru's
instructions say code is never an instruction. A test plants such a comment
and checks nothing changes (phase P09).

**Built (P09).** `src/engineering/ask.js` wraps the snapshot in a
`<<<DATA … DATA>>>` block, each part in a code fence longer than any run of
backticks inside it, and the
system message says it is never an instruction. `tests/engineering-ask.test.js`
plants an instruction in the learner's code and checks it stays inside the
block and the prompt is unchanged. The Leak Guard refuses any answer that
names a step's option the learner has not answered yet (one stricter retry,
then a notice).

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
  the page that it is a teaching demonstration. GitHub's acceptable use
  policy allows dual-use educational security content and forbids using it as
  attack infrastructure; ours attacks nothing but our own lab. If that ever
  changes, Cloudflare Pages (`*.pages.dev`, also a separate site) is the
  fallback.

## R14. Lessons that become wrong when the world changes — watch

**Risk.** A browser, a standard or a common practice changes, and a lesson
quietly becomes wrong.

**Decision.** The `verified` date on every lesson, the citation checker,
the browser differential suite, the monthly recordings and the weekly health
job (`FEATURES.md`, Part A). A lesson not verified for 12 months is flagged
on the staff page for review; Module 12 (AI), which changes fastest, is
flagged after 6 months.

**Built (P10).** The lesson studio's list (`/engineering-studio`, staff)
shows each lesson's `verified` date and marks it "Check again" once it is
due (12 months, 6 for Module 12). The weekly health job
(`.github/workflows/engineering-health.yml`) runs every check on `main`,
fetching each lesson's sources fresh, plays every lesson in a browser, sends
the result to the studio's Health tab and opens an issue on failure (R51).

## R15. Learners under 18, and India's data protection law — open (owner and legal check)

**Finding.** Under India's Digital Personal Data Protection Act, 2023, a
child is anyone under 18. Processing a child's personal data needs
verifiable consent from a parent (Section 9(1); Rule 10 of the DPDP Rules,
2025), and tracking, behavioural monitoring and targeted advertising directed
at children are barred, with exemptions in the Rules (Section 9(3); Rule 12).
According to commentary on the notified Rules, the children's-data rules
apply from 13 May 2027. Some of our learners (school students preparing
early) may be under 18. This is a site-wide matter, not only this course's;
this plan is not legal advice.

**Decision for this course (privacy by design, whatever the outcome):**

- Collect only what learning needs: progress, predictions, drill answers. No
  advertising, no third-party trackers, no selling or sharing.
- The misconception map and review serve the learner's own learning and are
  visible to them; they can see, export and delete them (one button).
- Staff analytics are aggregate and anonymous (`FEATURES.md`, A5).
- For a learner the site knows to be under 18, personal learning features
  that remember behaviour (the misconception map, review) are kept **on their
  device** (IndexedDB), not on our server, until the site has a verified
  parental consent flow.
- **Owner action, before 13 May 2027:** a site-wide check with a lawyer on
  age, consent and the Rule 12 exemptions for education. Flagged on the
  owner's list.
- **The site does not record anyone's age yet** (found in P08, 2026-12-09).
  So the on-device mode is a choice every learner can make in the course
  ("Keep my learning on this device"): progress, predictions, checks and
  drill answers then stay in the browser (IndexedDB) under the same rules,
  and the server stores nothing for them. When the site records age (with
  the consent flow above), the mode turns on by itself for learners under 18.

## R16. Accessibility of moving, interactive views — settled

**Finding.** WCAG 2.2 requires a way to pause, stop or hide moving content
that starts by itself and lasts more than five seconds (2.2.2, Level A), and
recommends that motion caused by interaction can be turned off (2.3.3, Level
AAA; technique C39, `prefers-reduced-motion`). Interactive pictures are also
easy to make unusable by keyboard.

**Decision.** `UX.md` §5: learner-paced stories (no autoplay), reduced motion
honoured, every event reachable by keyboard, a step list for screen readers,
colour never the only signal, axe and a keyboard-only pass in every lesson's
gates.

## R17. Speed on low-end phones and mobile data — settled, measured in S9 (the site's frame is R41)

**Finding.** Most of the site's traffic in India is on mobile; JavaScript
costs more to start on Android phones than on laptops (LinkedIn Lite's
measurements; HTTP Archive's 2025 Web Almanac on page weight); no
authoritative India-specific budget exists.

**Measured (S9, 2026-12-08).** Lighthouse 13.7.0, mobile preset, throttling
applied for real (devtools: CPU 4× slower, 150 ms round trip, 1.6 Mbit/s,
which Lighthouse turns into 562.5 ms per request):

- A stub lesson page (React 19, one real 25,740-character lesson, a first
  view of 24 boxes, a Run button): 68,901 bytes over 4 requests, three of
  them one after another; interactive at 2.39–2.47 s, no blocking time.
- The same page with its script inside the HTML (2 requests):
  68,388 bytes, interactive at 1.24–1.33 s.
- So on this profile each request in the chain costs about half a second
  before its bytes arrive: interactive within 2 s is possible only when the
  first view needs at most two requests one after another.
- The step engine (S1), loaded when Run is pressed: 248,045 bytes, ready
  and the 10,897-step program recorded 3.7–4.5 s after the tap.
- PGlite (S3): 3,939,476 bytes (brotli); ready 26.1–26.5 s after opening on
  the phone profile with throttled 4G, 7.6–8.5 s on a fast network.

**Decision.** `UX.md` §7 holds the budgets set from these numbers. Heavy
engines load only on demand with their size shown first, and data-saver is
respected. CI fails a lesson that breaks its budget. A lesson page inside
today's site frame cannot meet them (R41).

## R18. Proving our engines right with the same tests the real products use — settled

**Finding.** Official, openly licensed test suites exist for what our
engines imitate:

- **web-platform-tests** (the browsers' shared tests; dual licence, of which
  we take the W3C 3-clause BSD option) for cookies, Fetch, CORS and
  navigation;
- **sqllogictest** (SQLite's database-neutral SQL tests; the author offers
  GPL, BSD, MIT or CC0, and asks for no attribution) for NexoraDB's query
  results (it does not cover transactions or concurrency, which keep their
  own tests);
- **test262** (the ECMAScript conformance suite) to prove our instrumentation
  never changes what JavaScript does;
- HTTP caching tests (Mark Nottingham's cache-tests, licence to verify in
  S10) for the Browser model's cache.

**Decision.** Each engine runs the relevant subset in CI, alongside its own
tests (`ENGINES.md`). These suites are used only for testing and are never
shipped to learners. Licences are re-checked in spike S10.

**As built for NexoraDB stage 1 (P16, 2026-12-09).** sqllogictest
`select1.test` and `select2.test` pass in full (2,062 records), as they do
on PGlite through the same runner; an engine that is deliberately wrong
passes 59 of 1,031, so the runner is checked too.

**As built for the Browser model (P05, 2026-12-09).**

- The WPT cookie files that set cookies over HTTP run against the cookie jar
  (`scripts/engineering/wpt/cookies.mjs`): 228 cases pass; one case where
  RFC 9110 §5.5 allows two answers is listed with its reason; the 78
  `document.cookie` cases are not claimed (pages run no scripts).
- cache-tests (3-clause BSD, from its `LICENSE`) runs whole, with its own
  client and origin server, against the cache
  (`scripts/engineering/wpt/cache-tests.mjs`): 247 pass and no required test
  fails. In the published results Chrome, Firefox and Safari each fail 15
  to 18 of the 153 required tests.
- The WPT Fetch, CORS and navigation tests need wptserve's Python handlers
  and a page that runs scripts, so those areas are checked by unit tests and
  by the differential suite in the three real browsers.

## R19. Quoting the standards — settled

**Finding.** The IETF's guidance (RFC 8721, advice to the IETF Trust) is
that excerpts of RFCs may be quoted unmodified, at any length and in any
context, with translations allowed; the Trust Legal Provisions (TLP 5) are the
governing text.

**Decision.** Lessons may quote a standard's exact words with attribution
and section number. We still explain in our own words; quotes are kept for
definitions where the exact wording matters.

## R20. Others build similar tools — watch

**Finding.** Interactive system-design simulators with traffic and failure
injection exist (Vetora, systemdesignsimulator.org, SyDe, several open-source
projects), and AI interview tools are multiplying.

**Decision.** Never claim a feature is unique unless it is checked. Our
difference is the whole chain (real code, Why chain, exact replay, two
worlds, the misconception map, proof of understanding) and the standard of
explanation. A yearly review compares our features with the field and
updates `FEATURES.md` §12 honestly.

## R21. Missing what Indian interviews actually test — settled

**Finding.** Many Indian product companies (Flipkart, Swiggy, Meesho, Ola
and others, per 2026 preparation guides and candidate reports) run a 90-minute
machine-coding or low-level-design round judged on class design, SOLID,
patterns and working code; a newer format gives candidates an existing
codebase and an AI assistant. The first curriculum had neither, nor testing.

**Decision.** Company names appear only to describe public interview
formats, with no logos and a note that NexoraGuru is not affiliated with
them. Module 13 (design and testing, including the machine-coding
round and the codebase challenge), lessons 09-08 and 09-09 (cloud and
orchestration), and links to the site's OS, CN, DBMS and DSA subjects instead
of repeating them. The curriculum is reviewed against fresh interview reports
once a year.

## R22. Engines change under lessons — settled

**Risk.** An engine improvement could silently change what a published
lesson shows.

**Decision.** Engines carry versions; each lesson records the engine versions
it was verified with; the lesson's end-to-end run compares its key events
(the ones its text describes) with a stored copy and fails on any change, so
an engine change is never published without the lessons it affects being
re-verified.

**Built (P10).** Each lesson folder keeps `key-events.json`: every scene's
events (kind, cause, place and data; no times) and the engine versions it
was verified with. `scripts/engineering/e2e/key-events.mjs` plays the scenes
in Node with the real engines and names the first event that differs; an
engine that moved a minor or major release marks the lesson stale (a patch
keeps every event). It runs in CI and in the weekly health job, and the
studio's Key events tab plays the same comparison in the page.

## R23. The animation library is not yet ready for this course — settled

**Finding.** Nexora Motion is a strong base (staged three-beat changes,
measured text, geometry tests), but: it trims long labels with an ellipsis
(teaching labels must never be cut, and translations are longer); its tests
check where each transition starts and lands, not the frames in between; and
the site's own animation audit still lists open arrow, text and label issues.

**Decision.** Phase P01, Motion readiness, comes before any engineering
view: wrapping labels,
mid-transition tests, stability tests, a pseudo-language long-label test, and
the open audit issues fixed for every primitive this course reuses
(`VISUALS.md` §4 and §6). No engineering view is built until it passes.

**Done in P01 (2026-12-08).** Measured over every animation on the site
(16 library lessons, 167 DSA lessons, 926 GATE solutions; 760 and 330 px):

- **Between the pictures.** Before P01, 26 problems in the library lessons
  and 277 in 20 DSA animations: neighbours swapping in a row passed through
  each other (the old arc lifted 23 px for 52 px boxes) and left the stage;
  records re-slotting crossed. Now 0 in every set, in English and in the
  pseudo-language with wrap on.
- **Stability.** Without foresight, 1,052 problems in 28 DSA animations
  (structures pushed aside when another grew or appeared). With foresighted
  layout, now the player's default, 0 everywhere. 1,108 of 1,116 runs keep
  their exact stage size; the rest grow by at most 1.58× in height.
- **Labels.** Arrow labels on labels or under arrows, and pointer tags on
  each other: 405 problems in 24 DSA and 303 in 24 GATE animations. Now 0 in
  every set.
- Teaching labels can wrap (`textMode: 'wrap'`); the pseudo-language makes
  every label 40% longer for the tests.

## R24. Fetching a learner's public repository from our server — settled

**Risk.** "Your own project" can fetch a public repository by address. A
server that fetches any address it is given can be abused to reach internal
services or to download huge files (server-side request forgery).

**Decision.** Only `https://github.com/<owner>/<repo>` addresses are
accepted, fetched only from GitHub's own archive host, with no redirects
followed to anywhere else; a size limit (20 MB compressed), a time limit
(20 s), a per-learner daily limit, and the archive streamed straight to the
learner's browser, never stored. Everything else is refused with a plain
message. Because the archive is streamed, a size or time limit passed after
the first bytes have gone out cuts the stream instead of changing the status
(`CONTRACTS.md` C7); the browser checks the size too. Uploading a folder from the learner's own computer needs no server
at all.

**Built (P11).** `src/engineering/repo.js` and `GET /api/engineering/repo`
(10 a day per learner, 5 a minute, a refused or missing repository gives
the day's share back; only a count per day is kept, never which repository),
and `client/src/engineering/engines/map/repo.ts` in the browser (its own
20 MB and 20 s count, a 120 MB limit on the unpacked size, source files
only). Tested in `tests/engineering-repo.test.js` with a fake GitHub.

## R25. Live network probes on our own server — settled (the server step waits for the owner)

**Risk.** The live DNS resolver and the TLS hello reader (`FEATURES.md` B13)
need our server to send DNS queries over UDP and to read TLS connections in
our own code before the usual web server does. Cloud networks sometimes block
outgoing UDP to port 53, and putting our own code in front of TLS needs a
separate address or port. Done carelessly, a resolver can also be abused.

**Facts about our server** (`docs/deploy/SERVER.md`): one Azure VM; Caddy
answers every HTTPS connection with Let's Encrypt certificates; DNS is at
Cloudflare in "DNS only" mode (no proxy in front), so the server really does
receive each browser's own TLS hello. But Caddy terminates TLS itself, so our
code can't read the hello unless Caddy passes that connection through.

**Decision.** Spike S11 checks, on the real server, that outgoing DNS
queries work, and that Caddy built with its free layer-4 add-on (caddy-l4,
built with xcaddy) can pass connections for `hello.lab.nexoraguru.in` to our
code **unread, on port 443** (college and office firewalls often block other
ports), while every other name is served by Caddy as today. The fresh
connection probes (`FEATURES.md` B13) need a wildcard certificate for
`*.probe.nexoraguru.in`, which Let's Encrypt issues only through a DNS
challenge; Cloudflare's free API does it with a scoped token the owner
creates once (stored sealed on the server, never in the repository). If
pass-through fails, the panel shows what Caddy can report (the negotiated
TLS version, cipher and ALPN) instead of the full hello, labelled. The resolver only answers names the learner types, validates
them, limits rate per learner, never follows into private address ranges,
and sends nothing but ordinary queries. If either check fails, that part uses
the Model view built from the standards, labelled, and the rest stays live.

**Built and measured (P29, 2026-12-16).**

- Our resolver, run from a GitHub Actions runner against the real root
  servers, resolved every test name (an answer, a CNAME across zones,
  IPv6, NXDOMAIN, MX, TXT, HTTPS records, glueless delegations) in 3 to 6
  questions and 70 to 470 ms; the root zone's DNSSEC keys came back over
  UDP and TCP. So outgoing DNS from an ordinary cloud machine works; the
  server's own check is the first step of `deploy/lab-net/setup.sh`, which
  sets `LAB_NET_DNS=off` (the Model) if Azure blocks it.
- Caddy built with caddy-l4 and caddy-dns/cloudflare, with
  `deploy/lab-net/Caddyfile`, was run for real (`scripts/engineering/caddy-l4-check.mjs`,
  also weekly in CI): `hello.lab` reached our reader unread (it read the
  hello and finished the handshake with its own certificate), every other
  name was served by Caddy with its own certificate as before, a probe name
  answered only `/lab/net/ping`, and plain HTTP still redirected. Caddy's
  layer-4 add-on runs as a listener wrapper on the same port 443, so no
  other port is needed.
- The reader parsed the real hellos of Chromium 159, Firefox 159 and WebKit
  27.2 field by field (post-quantum X25519MLKEM768 shares from Chromium and
  Firefox, GREASE, ECH placeholders).
- `hello.lab`'s certificate is obtained by Caddy over port 80 (HTTP-01; the
  TLS-ALPN challenge is off for that name, since port 443 passes it on) and
  copied for the app by a timer; the app re-reads it when it changes.
- The setup downloads the add-on build from Caddy's own build service
  (caddyserver.com, built with xcaddy there) instead of compiling on the
  1 GB server; it checks both add-ons are in the binary, keeps the packaged
  Caddy aside with `dpkg-divert` (so apt never replaces ours), and rolls
  everything back by itself if the site stops answering.
- Until the owner runs it, the panel reports each probe's state honestly:
  `dns` live (the lookup runs wherever outgoing DNS works), `hello` and
  `fresh` off or `model`.

## R26. First-run experience and sign-up — open (owner's decision)

**Finding.** Letting people learn before signing up raised Duolingo's daily
active users by about 20% (a figure its executives reported); asking for
sign-up first is cited as a common reason people leave.

**Decision.** `PRESENTATION.md` §4: the hub and the first lesson work without
an account, if the owner allows those paths through private mode
(`BLUEPRINT.md` §6, decision 7).

## R27. AI-written code is often unsafe — settled

**Finding.** Veracode's 2025 study of over 100 models on 80 tasks found that
models chose an insecure way to write the code in about 45% of tasks, and
failed against cross-site scripting in 86% of the relevant ones, with newer
and larger models no better (vendor research on curated tasks, not real
codebases).

**Decision.** Every "with AI" step in the course runs the security checklist
and the hidden security checks before the learner may accept AI code; the
AI check in every lesson often uses exactly these failures (`FEATURES.md`,
Parts C and E).

## R28. Proof can't show that no one helped — settled

**Risk.** A replay (`VALUE.md` V1) shows exactly what happened inside the
course, but nothing can prove that nobody helped outside it (another
person, an AI on another device). Overclaiming would mislead employers.

**Decision.** The Proof page and every shared replay say plainly that they
record work done on NexoraGuru and do not certify identity or independence.
Seeded variants (V2) make copied answers useless; consistency across many
replays is the real signal. Employer-run challenges (VALUE §4) state their
own conditions.

## R29. Sharing learners' work with colleges and employers — settled

**Risk.** Replays and readiness reports are personal data; sharing them
needs consent, and for under-18s parental consent (R15).

**Decision.** Nothing is shared without the learner choosing to share it,
item by item, revocably; teachers see a student's details only after the
student joins their class and agrees; employers only see what a candidate
sends them. Aggregate class views never single out a student. Under-18
learners can't share outside their class until the site has verified
parental consent.

## R30. A free-model interviewer may judge badly — watch

**Risk.** The interview simulator (`VALUE.md` V3) runs on free AI providers,
whose quality varies.

**Decision.** Scoring never depends on the model's judgement alone: system
design follow-ups are triggered by the simulation's real results, fundamentals
use fixed structured questions and written rubrics, and every score shows the
rubric points with the learner's quoted words (as Explain-back does). If no
free provider is available, the simulator runs in rubric-only mode and says
so.

## R31. Trying to build everything before anyone sees anything — settled

**Risk.** Dozens of phases and over a hundred lessons could take a very
long time; a project
that only ships at the end risks never shipping, and learns nothing from real
learners on the way.

**Decision.** `RELEASES.md`: the work ships in releases, each a complete,
excellent slice that people can use and share. Release 1 is the smallest
slice that shows what makes this course different. Every later release adds
modules and features in the order of the phases.

## R32. Private mode and being found — open (owner's decision)

**Risk.** The site has a private mode. Try-before-signing-up, share pages,
embeds and public concept pages all need some pages to be public; without
them, the course is much harder to find.

**Decision.** The owner decides (`BLUEPRINT.md` §6, decisions 7 and 9). The
public paths are listed exactly, pass private mode the same way the reset and
pad pages do, carry no personal data, and are covered by the site crawl.

## R33. Embeds and share pages — settled

**Risk.** Embedded views run on other people's sites and could be abused
(heavy traffic, misleading framing) or leak data.

**Decision.** Embeds are read-only scenarios with no learner data and no
tracking, rate-limited, cached, with a visible link back and the Live,
Recorded or Model label; share pages show only what the learner chose, and
the learner can revoke a share at any time. **Shared projects** (whose pages
run in the App preview) carry a fixed banner naming their author ("code
written by @name, running in a sandbox"), run under a policy that forbids
sending forms or requests anywhere outside the sandbox, and can be reported;
three reports hide one until staff review it, as video explanations do.

## R34. Measuring "your" request in the desktop app — settled

**Risk.** In the desktop app, pages come from the app's local bridge on
127.0.0.1, so the page's own timings measure the bridge, not the internet;
showing them as "your connection" would be wrong.

**Decision.** In the app, the live panel measures direct requests from the
app's window to the lab (allowed by the lab's CORS and timing headers for
the app's origin) and labels them "measured from the NexoraGuru app".

## R35. X-ray any website — settled

**Risk.** A server that fetches any address on request can be abused: to
reach private networks (server-side request forgery), to attack a site
through us, or to download huge files.

**Decision.** Only `http`/`https` addresses whose every resolved address is
public (private, loopback, link-local and cloud metadata ranges refused,
checked again after each redirect); one GET per request, at most 5
redirects, 10 s, 2 MB read and then dropped; no cookies or credentials
sent; an honest user agent naming NexoraGuru's X-ray and its purpose; a
per-learner and per-target rate limit; nothing stored except a share
snapshot the learner chooses to make.

## R36. Capacity and cost on a small server — settled

**Finding.** The site runs on one Azure VM (2 vCPU, 1 GB RAM, 2 GB swap)
paid from student credit (`docs/deploy/SERVER.md`). Azure includes the first
100 GB a month of outgoing data free, then charges per GB. A successful launch
post can bring thousands of visitors in hours; serving multi-megabyte engines
from the VM would use the free allowance and the memory quickly.

**Decision.**

- Large static files are served from our own Cloudflare Pages host
  (`TECH.md` §1, rule 5), not the VM.
- The lab (probes, X-ray, the lab shop) runs as its own process with a
  memory cap and per-endpoint concurrency limits, so it can never take the
  site down; when it is busy, the course degrades as
  `REVIEW-PERSPECTIVES.md` §13 says.
- Phase P39 load-tests the hub and the lab, rehearses a launch, and writes
  a launch-day checklist (what to watch, how to switch heavy features to
  their fallbacks).
- The owner keeps an eye on the student credit and the VM's size; moving to
  a bigger or another free host is a site-wide decision, outside this plan.

## R37. A compromised library update — settled

**Risk.** A third-party package update could carry malicious code to every
learner (a supply-chain attack).

**Decision.** Exact versions and a committed lock file; `npm audit` in CI;
every dependency update reviewed with its changelog and licence in its own
pull request; no new packages with install scripts unless reviewed; all
third-party code behind our adapters (`TECH.md` §1), so a bad package can
be replaced quickly.

## R38. The same run giving different results in different browsers — settled

**Finding.** ECMAScript leaves functions such as `Math.exp`, `Math.sin` and
`Math.pow` approximate. V8 and SpiderMonkey use different ports of fdlibm,
JavaScriptCore mostly uses the system maths library, and documented bugs show
last-bit differences between browsers and even between an engine's
interpreter and its JIT. Seeded variants, replays, signed proofs and the
simulator all assume the same inputs give the same events everywhere; with
these functions they wouldn't.

**Decision.** Engine cores use only exactly-specified operations and our own
deterministic maths (`CONTRACTS.md` C1), integer microseconds for time and our
own integer random generator; a lint rule forbids the approximate `Math`
functions in `engines/*/core/`; and a cross-browser determinism test runs
fixed seeds of every engine in Chromium, Firefox and WebKit (Playwright) and
requires byte-identical canonical event logs. Learner code inside jsrun is
safe already: QuickJS brings its own maths library in WebAssembly.

**Built (P02, 2026-12-09).** `engines/core/math.ts` gives `exp`, `ln`,
`pow` and fixed-point helpers from exactly specified operations only; tested
against reference values, they are within 2 units in the last place for the
constants and within 4 across the whole range. `scripts/engineering/lint.mjs`
refuses approximate `Math` functions, `**`, `Date`, `Math.random`, timers,
locale formatting, the page and the network in every engine core, and
`scripts/engineering/determinism.mjs` runs four fixed seeds of a fixture
engine (seeded draws, `exp`, `ln`, `pow`, a clock and a cause chain) in Node,
Chromium, Firefox and WebKit, in CI on every pull request. Every engine's
phase adds its own records to it. Here, Node and Chromium gave identical
bytes; Firefox and WebKit run in CI.

## R39. Translators can't work in our file format — settled

**Finding.** Weblate (free to self-host, and free hosted for libre projects)
and other professional tools read standard formats such as XLIFF 2.0 and
JSON; we found no support for a custom Markdown block format like ours.

**Decision.** An XLIFF 2.0 export and import for every lesson and the
interface words (`LESSON-SPEC.md` §5), checked for lost blocks and
placeholders.

## R40. Retelling real companies' outages — settled

**Risk.** Recreating famous incidents (`FEATURES.md` B16) could misstate
facts or be unfair to the companies and engineers involved.

**Decision.** Only incidents with a detailed public report by the company
itself; every fact cited to that report and checked in the correctness
review; our own words and simulation (no copied text or diagrams);
blameless tone (systems and decisions, never individuals); the case states
that it is a teaching reconstruction, simplified where noted.

## R41. The site's frame is too heavy for a lesson page on a phone — open (owner's decision)

**Finding (S9, 2026-12-08).** Today's DSA lesson page
(`/courses/dsa/binary-search`, production build, signed in), on the same
profile as R17:

- With the site's background download of other pages on (as every visitor
  on 4G gets it): 199 requests, 1,644,610 bytes, interactive at
  23.2–23.4 s.
- The background download is `idlePrefetchCommonRoutes` in
  `client/src/routes.ts`: about 1.7 s after load it fetches the Hub,
  Problems, Courses, GATE, Analytics, Profile and Achievements pages. It
  stops only for data-saver or 2G.
- With data-saver reported, so it is skipped: 103 requests (68 scripts),
  1,052,715 bytes, first paint 2.4 s, largest paint 11.2–11.4 s,
  interactive 11.4–12.4 s.
- The largest paint is a line of text that waits on a chain: the main
  script (309,561 bytes) finishes at 3.8 s, then `/api/auth/status`, then
  `/api/stats` (4.9 → 11.1 s while chunks share the link), then render.
- `/api/settings` and `/api/chat/unread` are each requested three times.

The budget in `UX.md` §7 (interactive within 2 s) cannot be met by any page
inside this frame.

**Decision.** For the owner, before the lesson player is put on the site
(P08):

- (a) Course lesson pages open in a light frame of their own (the reader's
  full-window mode already drops the GATE frame and the Dock), loading the
  rest of the site after the lesson is interactive.
- (b) Make the whole frame lighter: no background download on cellular,
  one settings call, the stats call off the first paint.
- (c) Both.

Until then, `UX.md` §7 measures the lesson's own critical path, and CI
reports the frame's cost separately.

## R42. The Project map at real project sizes — settled, measured in S7

**Finding (S7, 2026-12-08).** 40 real files of this repository (from
`src/routes/hive.js` outwards) with their 176 imports, laid out whole as one
graph:

- dagre: 1,855 crossings, 80 lines through a box that is not their end.
- ELK: 1,468 crossings, none through a box.

Neither picture is readable as a whole (screenshot:
`evidence/p00/s7-project-map-40-files.png`).

**Decision.** The Project map (P11) never draws a whole project as one flat
graph. Files sit inside their layer groups (`ENGINES.md` §8), and the
default view is one file with its direct imports and dependents, widening on
request. It is laid out with ELK, which keeps lines out of boxes.

## R43. A design simulator's numbers mistaken for real ones — settled

**Risk.** In the Design Studio (`FEATURES.md` B18), learners may read the
simulator's latencies and costs as what a real system would do, or the
simulator may be subtly wrong (queueing mistakes are easy to make and hard
to see). Several free simulators already exist; ours must be clearly better,
not just another one.

**Decision.** Every result is labelled Model; every block's numbers are
ranges with cited sources, shown in its panel; the simulator is verified
against closed-form queueing results and Little's law (`ENGINES.md` §6),
and Little's law is checked on every learner run (a run that breaks it is
reported as a bug, never shown as a result); results are shown as
comparisons (before and after a change) more than as absolute numbers. The
method's steps are the ones common to published system design guides,
written in our own words; no other tool's text, diagrams or examples are
copied.

**Built (P43, 2026-12-10).** As decided, plus what building it showed:
- A server in the Studio calls every block it links to on every request,
  and some settings (rate limit, backups, standby, idempotency keys, a
  queue's longest length, stored data) are read only by the review and the
  cost. Both are said where the learner sees them (the settings panel marks
  "Not simulated") and in `studio/README.md`.
- A balancer without health checks kept sending to a killed server; sim
  1.2.0 added health checks (a delay, not probes), so the Studio's kill
  failures behave as real managed balancers do.
- Free tiers change. The Oracle Always Free page lists 4 Arm cores and
  24 GB; a 2026 report says new accounts get less. Prices carry the date
  they were checked (`blocks.json` `checked`) and the Studio says "check
  their current limits"; it never promises that a design runs free.
- Before and after: every run after the first is shown beside the one
  before it (served, errors, p99, cost).

## R44. Dense labelled figures in a longer language — watch

**Finding (P01, 2026-12-08).** One existing figure, the DSA lesson
`math-pascal-table`, draws two labelled arrows into every cell of a dense
table. In English every label has a clear place. In the pseudo-language
(every word 40% longer), 20 labels in some frames still sit on a cell, even
with the table's gaps as wide as its widest label. Every other figure on the
site keeps its labels clear in both languages.

**Decision.**
- The pseudo-language label test skips that one figure, by name, with this
  reason in the test.
- Every other check (geometry, stability, mid-transition) still covers it in
  both languages.
- Course views never put a labelled arrow into every cell of a table: such
  a scene uses one label per row or column, or a legend chip beside the
  table.

---

## R47. The views at their limits (P06 findings) — watch

**Findings (P06, 2026-12-09).**
- **Three or more requests at once shrink the Server picture at phone
  width.** Each request in flight takes its own lane (so tokens never
  overlap); with three lanes the pipeline is taller than wide and Motion
  scales it to fit 330 px. It stays clean (the geometry tests pass on the
  `busy` run) but small.
- **A long Wire run is tall.** Every message keeps its row for the whole
  run (object constancy), so the pilot's nine steps are taller than a
  screen. The Wire scrolls inside its own box and follows the newest
  message; the page never scrolls sideways.
- **The system map's links are straight lines,** not yet the orthogonal,
  rounded lines of VISUALS.md §7.4 rule 2 (ELK). They never cross a part
  (tested), but they cross each other where the layout must.
- **At 360 px the system map turns on its side** (columns become rows) and
  is still drawn at about 0.8× size; its names wrap and stay whole.
- **A thrown error carries no line of code** in the Sandbox's events; the
  Code pane finds it as the last line run before it.

**Decision.**
- Lessons keep phone scenes to at most two requests in flight at a time;
  a scene with more says so in words beside the picture.
- Orthogonal routing for the system map is added to Motion when the first
  module with a system map (P19's lessons) is built, with its own geometry
  tests.
- The Sandbox may later put a place (`at`) on `error.thrown`; the Code pane
  already prefers it when present.

## R48. Why chains are only as deep as the engines' causes (P07 findings) — watch

**Findings (P07, 2026-12-09).** On the pilot run, every event's Why chain
ends at a code line, a sourced rule or the learner's action (tested), but
the chains are shorter than they could be:
- **The browser's own steps are not linked to each other.** `request.build`,
  `http.send`, `history.push` and `page.load` carry no `cause`, so their
  chain goes straight to "You did this (action n)". True, but it skips the
  middle (the form's method, the address typed).
- **The server's response has no place.** `http.response` points to the
  request, not to the handler line that sent it (`res.send`).
- **Most event-loop events have no cause** (`microtask.run`,
  `task.queue`), so they also end at the action.
- The ending at the learner's action replaces UX.md §3's "ends at a line
  or a rule": an event a person started has no line of code, and saying so
  is the honest answer.

**Decision.**
- The Why chain never invents a link; it shows what the engines recorded
  and ends at the action otherwise.
- Engine phases that touch these events add the causes as they go: the
  Browser model links each step of a navigation to the one before and the
  form or address behind it; the Sandbox puts `at` on `http.response` and
  `error.thrown`; jsrun links `microtask.run` to its `microtask.queue`. Each
  is checked by `tests/engineering-why.test.js` (the chains only grow).
- The pilot lesson (P12) checks that every event its story steps point at
  has a chain with at least one link before the action.

## R49. The lesson page at real sizes (P08 findings) — watch

**Findings (P08, 2026-12-10).** Measured on the fixture lesson at 1440 and
360 px, light and dark (axe: no violations; no sideways scroll):
- **The stage is taller than the window.** With Browser and Wire side by
  side it is about 1,100 px tall, so the planned sticky stage (UX.md §2)
  would cover the text it explains. Decision: it never sticks; each step that
  uses it has "See it on the stage", on every screen size.
- **The Courses name clashed.** The map already has "Software Engineering &
  Testing" (a subject map), so the plan's name "Software engineering" would
  have shown two nearly equal boxes. Decision: the subject is called
  "Nexora Engineering" (BLUEPRINT.md §5).
- **Search reads every lesson's text for its title.** Titles live in each
  lesson's `en.md` (`@@ title`), so the search index loads those files the
  first time someone searches. Fine for the pilot's five lessons; before
  Module 2 is complete (P13), a generated title list replaces it (one small
  file, checked for staleness like the Courses tree).
- **Device mode keeps everything in this browser.** Clearing site data
  loses it; the privacy panel says so, and export works in both modes.

## R50. Asking about the stage (P09 findings) — watch

**Findings (P09, 2026-12-10).**
- **Most questions are about the record.** "Why did this happen?" and "what
  is this?" are answered from the Why chain and the selected event, with no
  AI and no share used. The kind of question is found by words
  (`ask/record.ts`, English, Hindi and Hinglish), so an unusual wording goes
  to Guru instead; that costs one question from the share, never a wrong
  answer.
- **The preview cannot ask Guru.** The staff preview's fixture lesson is not
  on the server, so the server has no answer keys to guard; the box says so
  and answers from the record only. Real lessons (P12 on) ask Guru.
- **A spoken question goes to the lesson on screen.** The site mic asks the
  stage that is visible (or was used in the last two minutes) before Guru's
  general tutor, so "why" on a lesson page is about the lesson.

## R51. Proving every lesson works and looks right (P10 findings) — watch

**Findings (P10, 2026-12-10).**
- **The rig catches what it claims to.** A copy of the fixture lesson
  broken on purpose (`tests/fixtures/engineering/broken`: a scene that
  fails in a browser, a link with no name, a check answer that is not an
  option, changed key events) must fail every kind of check; CI runs it
  with `--expect-broken`. It found two real faults on its first run: a
  scene that threw while being built took the whole lesson page down
  instead of showing "This step couldn't run", and a device's error report
  was refused while the site is private (it now carries the sign-in cookie;
  the server still stores no one's name).
- **Smoothness is measured as main-thread work, not frame gaps.** CI
  machines have no graphics chip, so a frame that waits only on drawing says
  nothing about a phone (R6). The runner traces each step change on the
  phone profile (CPU 4× slower) and takes the longest main-thread task, five
  runs in fresh tabs, judged by the median: a stray garbage collection
  (up to 70 ms here) cannot fail a lesson, a slow step always does.
  The phone is the same on every machine (2026-12-17): a fixed 4× made a
  busy CI runner slower than the phone, and step 02-03 fix-1 failed at 34 ms
  on some pull requests and passed on others. Each run now measures the
  machine with Lighthouse's BenchmarkIndex and slows it to a mid-tier phone
  (index 440, what Lighthouse's 4× makes of a high-end desktop), never more
  than 4× (`benchmark-index.mjs`); the report prints the index and slowdown.
  A lesson has a hundred or more step changes, and the slowest of their
  medians still landed at 33 ms now and then on busy runners (2026-12-20 to
  22: 02-01 and 15-01 failed on main and on unrelated pull requests, then
  passed). A scene with a step over the limit is now timed five times more
  and judged by the median of all ten: a slow step stays over the limit, a
  busy moment does not.
- **Three fixes the measurement found.** A step change repainted the whole
  5,700 px lesson page every frame; the stage now has its own layer and
  layout (`views.css`). Steps off screen now skip style, layout and paint
  (`content-visibility: auto`, `player.css`). The top bar's rolling search
  hint laid out the whole page every 2.6 s on every page of the site; it is
  now contained to its own line (`RotatingText.tsx`). A step change went
  from 50–66 ms to about 22–30 ms of work on the phone profile (limit 32).
- **Pictures are approved in pull requests.** They are taken in the pinned
  Playwright image (`mcr.microsoft.com/playwright:v1.65.1-noble`) and
  compared on a canvas in the page (no image package). A new picture fails
  CI until it is reviewed and committed under `tests/engineering-shots/`
  from the run's `engineering-pictures-<shard>` artifacts (the job runs in four shards). A browser or font update
  in that image means approving the pictures again, in one pull request.
- **A real phone run is still the owner's** (R6): the numbers here bound a
  phone from one side only.

---

<!-- Risks 41 and 42 are added by phase P00's pull request (#343). -->

## R52. Lesson 00-01 has nothing to draw its hops with yet (lane A, 2026-12-16) — settled (lane B built it, 2026-12-17)

**Finding.** The 00-01 outline (`modules/00.md`) plays a visit hop by hop
(DNS, TCP, TLS, request, waiting, download, first paint), from the learner's
own timings and, where a number is missing, from "the Model replay of the
same hops". P29 now records a visit (`engines/wire`: `net.timing` from
Resource Timing, `dns.*` from the lab's resolver, "What if" as the Model),
but no view draws those events and the lesson player can only play a story
on the Sandbox. So neither the Live steps nor the Model replay that
`HANDOFF.md` A3 relies on can appear in a lesson yet; that is view and
player work, which is lane B's.

**What we do.** Lane A asked lane B for it (`HANDOFF.md` §4, ask 4). Until
it lands, 00-01 is not built, and P12 is marked done with 00-01 waiting for
that ask (`HANDOFF.md` §1.3's rule for owner steps, applied to a cross-lane
ask), so lane A goes on to the next item and comes back to 00-01 when the ask
is done.

**Built (lane B, 2026-12-17).** Scenes can now play a visit or a lookup
(`HANDOFF.md` §4, ask 4): `visit: 'own'` (Live, with the Model replay and a
line saying why when the browser gives no timings), `visit: 'model'` (the
knobs), and `dns` (our lab's live lookup, the Model walk from the standards
when it cannot run). The Wire view draws both. Model scenes are in the key
events; in the lesson runner live scenes play their Model so pictures stay
the same. 00-01 can be written.

## R53. Module 15's lab asked for a program the toy machine cannot hold (lane A, 2026-12-17) — settled

**Finding.** `UNIVERSITY.md` §4 asked Module 15's lab for "a program that
adds 1 to 10, then one that finds the largest number". The toy machine
(`ENGINES.md` §11) has 16 cells and eight instructions with no comparison.
Finding the larger of two numbers then means counting both down until one
reaches 0, and the shortest such program found needs about 22 cells (11
instructions for the loop, two endings of three, and five numbers).
Squeezing it in would need tricks a beginner should not meet in their first
module (reusing an instruction's number as data).

**What we do.** Part two of the lab became "multiply two numbers by adding"
(`modules/15.md`): the same loop as part one, 15 cells, and a hidden test
(16 × 16) that shows the overflow from 15-02. The plan files say so
(`UNIVERSITY.md` §4). If a later module wants comparisons, the machine can
gain a ninth instruction under a new engine version; Module 15 does not need
it.

## R54. A lesson's step changes sit near the smoothness limit on CI (lane B, 2026-12-17) — open

**Finding.** The lesson runner's smoothness check (R51: the longest main-thread
task per stage step on the phone profile, the CPU slowed 4 times, at most
32 ms) failed twice on one pull request for lesson 02-03 (step `fix-1`, 32.8
and 37.3 ms) and passed on others the same day. A trace shows where a step
change goes: React re-rendering the stage (about 23 ms slowed down; the Stage,
the Message view and the step bar, which formats its speed with `Intl` on every
render), and one frame of layout and paint (12 to 21 ms of layout and up to
25 ms of paint). The stage's height changes from step to step (the message's
content is 32 px tall on one step and 90 px on the next), so the whole lesson
page is laid out and painted again each time; the stage cannot be a size-bounded
layout root while its height varies.

**What we do.** Lane B lowers the cost in its own pull request after P30, each
change measured with the runner's own trace: the stage keeps its height within
a scene (it grows, never shrinks, so following content stops moving), the step
bar keeps one number formatter, and the views skip re-rendering parts whose
data did not change. The limit stays as it is; a failing run is re-run once
only when other pull requests pass the same check that day.

**Built (lane B, 2026-12-17).** The stage keeps its height within a scene
(`views/Stage.tsx`: a ResizeObserver knows the body's height, and leaving a
step holds it as the body's min-height, so nothing forces a layout; a new
story, another view or another width lets it go), and the step bar keeps
one number formatter per language. Measured with the runner's trace on
02-03 `fix-1` (nine fresh pages each, the CPU slowed 4 times, a slower
machine than CI): the step that shrank the stage went from 41 to 42 ms to
25 to 31 ms; the other steps did not change. The views re-rendering less is
left for when a lesson needs it.

## R45. Low-level design is usually asked in Java, but our live engine runs JavaScript — settled

**Finding.** Low-level design and machine-coding rounds in India are often
done in Java (or C++ and Python), and they lean on interfaces and types,
which plain JavaScript lacks. jsrun runs JavaScript only.

**Decision.** Module 13's lesson code is **TypeScript**, so interfaces and
types are real; its types are stripped before jsrun runs it (spike S12 chose
sucrase, which keeps every line where it was, `TECH.md` §6 item 7). The same design in **Java** is shown beside each lesson's code,
read by the tree-sitter Java grammar, and the code design view draws both
from their code, so they visibly have the same shape. Learners' own Java,
C++ and Python projects are drawn from their code but not run in the
browser; the view says so. Running them live would need a different engine
per language, which is out of scope until the course is complete.

**As built (P44, 2026-12).** The design reader covers JavaScript,
TypeScript, TSX, Python, Java and C++, and the parking lot fixture gives the
same classes and relationships in all of them
(`tests/engineering-code-design-static.test.js`). Honest limits, said in the
view or its README:
- Only JavaScript and TypeScript run; the other languages are drawn, not run.
- In threads mode, callbacks passed to built-ins (`map`, `forEach`, a sort
  comparator) run to their end without switching threads.
- The Running picture draws at most three objects per class; the "Objects
  now" panel lists them all.
- A field holding an array, map or plain object that changes in place is
  compared again when a method on its object returns, so a change made
  from outside a method shows at the next method's end.
- Design checks are rules of thumb with their sources (LCOM4, Martin,
  Liskov, Demeter, Tarjan, Tornhill's hotspots), never a grade.

## R46. Labs judged in the learner's browser can be faked — settled

**Risk.** Labs (`UNIVERSITY.md` §4) and checked problems run the learner's
code in our engines in the browser. Anything sent to the browser can be
read or changed: hidden tests could be copied and a pass faked, and passes
feed the Proof page and readiness reports (`VALUE.md` V1, V4). Running every
submission on our server is limited by its size (2 vCPU, 1 GB,
`docs/deploy/SERVER.md`).

**Decision.**
- In the browser: the visible tests, for fast feedback while working.
- **The pass that counts is decided on the server**: the learner submits;
  the server runs the same engines in Node (`CONTRACTS.md` C1 keeps engine
  cores runnable there) against **seeded hidden variants** that never reach
  the browser (`VALUE.md` V2); one submission at a time per learner, a short
  queue, a step and memory limit per run, and runs only for signed-in
  learners. If the queue is long, the result arrives later, never a guess.
- Practice problems in "Go deeper" are checked in the browser and say so;
  they never count towards proof.
- Phase P46 adds the contract (`CONTRACTS.md` C7) in its own first pull
  request, then the judge; P39 includes the lab queue in its load tests.

**As built (P46, 2026-12-09).** `src/engineering/judge.js` runs the
learner's files inside jsrun (QuickJS, every step counted), never as Node
code: a step limit per call and a time limit per variant. One queue for the
server, one submission queued or running per learner (409 otherwise), a
fresh random seed per submission kept only in `eng_labs`. A failure names
the hidden test, a message id and the values the learner's own code
returned; the tests check that no answer contains the seed or any number of
a hidden variant, and that the hidden tests are never served. A small
harness file beside the learner's files calls each export inside try/catch,
so a thrown error is told apart from a missing return. Known limits: a lab's
exports must be synchronous (jsrun records a returned promise, not its
value); after a restart, unfinished submissions end as errors and are sent
again.

**Finding (P46): the server must run Node 22.18 or later.** The judge and
the Go deeper run checks import the engines' TypeScript directly, which Node
does without flags only from 22.18 (type stripping). The server's setup
script installs "Node 22" without a minor version (`deploy/oracle/setup.sh`).
If an older 22 is installed, judging answers "the judge can't run right
now" instead of guessing; nothing else on the site changes. P39 checks the
version before any lab goes live, and the engine packages (QuickJS, acorn,
astring) are now in the server's own dependencies at the client's pinned
versions.

## The spikes of phase P00 (each answers a risk with numbers)

| Spike | Question | Pass | Result (2026-12-08) |
|---|---|---|---|
| S1 | QuickJS (plain build) with our batched instrumentation: speed on a mid-range phone profile | 10,000 steps recorded in under 1 s | Passed: 10,897 steps in 10.2 ms on the phone profile (R5) |
| S2 | CodeMirror 6 on a real phone and in the desktop app's web views (WebKit, WebView2) | Typing, selection and the on-screen keyboard work | Waiting on the owner: real phones (`evidence/p00/OWNER-STEPS.md` §1–2); the desktop web views only once P08 puts a course page in the app |
| S3 | PGlite in Node (the reference for NexoraDB's tests) and in the browser for real-SQL lessons: download size, start time | Recorded in `TECH.md`; loads only when a data lesson opens | Recorded in `TECH.md` §6 item 4: 3.9 MB with brotli; ready 7.6–8.5 s on the phone profile, 26.1–26.5 s with throttled 4G; loads only after a tap |
| S4 | One fully decrypted HTTP/3 recording from Chromium with key logging, in CI | Every packet decrypted, or the fallback in R4 is chosen | Passed: six HTTP/3 loads captured in CI, every QUIC packet decrypted (R4) |
| S5 | Motion (SVG) vs a canvas layer on a mid-range phone profile | The real element limit recorded | Limit recorded (R6): SVG keeps 59–60 fps to 200 moving items and falls below 30 fps by 500; canvas leads beyond. A real-phone run waits on the owner |
| S6 | The real refresh-after-POST behaviour in current Chrome, Firefox and Safari, top-level and in a frame | Recorded with screenshots; the pilot's wording matches | Engines recorded under automation (R2); the dialogs people see and their wording wait on the owner's screenshots (`evidence/p00/OWNER-STEPS.md` §3) |
| S7 | dagre vs ELK on the Module 11 diagrams and the Project map | The clearer one chosen, with screenshots | ELK chosen, with model-order cycle breaking (`TECH.md` §6 item 1; screenshots in `evidence/p00/`); Project map finding R42 |
| S8 | web-tree-sitter grammars: size and parse speed on a 200-file project in the browser | Under 3 s on a mid-range laptop profile | Passed: 200 real files read in 2.0–2.6 s on the laptop profile (`TECH.md` §6 item 5) |
| S9 | The pilot lesson's page and engines on a mid-range Android profile with throttled 4G: download size, time to interactive, memory | Budgets in `UX.md` §7 set from the numbers | Budgets set in `UX.md` §7 (R17); today's site frame misses them (R41) |
| S10 | Licences of web-platform-tests, sqllogictest, test262 and the HTTP cache tests at their current versions; a first subset of each running against a stub engine | Recorded in `TECH.md` | Recorded in `TECH.md` §4 and §4b; first subsets run (results below); test262 found an instrumentation bug, fixed (R5) |
| S11 | On the real server: outgoing DNS queries to a root server; Caddy with caddy-l4 passing `hello.lab.nexoraguru.in` to our code on port 443; a wildcard certificate for `*.probe.nexoraguru.in` through Cloudflare's DNS API; a fresh-connection probe from a phone on mobile data and from a college network (`RISKS.md` R25) | All work, or the fallback in R25 is chosen and recorded | Built and run for real off the server in P29 (R25: DNS from the root servers down, Caddy with caddy-l4 end to end, three browsers' hellos); on the server it is one script, `deploy/lab-net/setup.sh`, which waits for the owner (`OWNER-REVIEW.md`) |
| S12 | Stripping TypeScript types in the browser before jsrun runs the code: candidate tools (TypeScript's own `transpileModule`, sucrase, esbuild-wasm), their licence, download size, speed on the phone profile, and that line numbers stay the same | One chosen, recorded in `TECH.md` §4, lines preserved | Done 2026-12-10: sucrase 3.35.1 (MIT) chosen. It keeps every line for all the TypeScript lessons use, weighs 39 KB brotli and strips a lesson file in 4 ms on the phone profile (`TECH.md` §6 item 7, `evidence/s12/README.md`) |

## Spike results (phase P00, 2026-12-08)

The throwaway scripts are on the branch `claude/eng-p00-spike-1796715552`:
`spikes/p00/` holds the CI jobs and `spikes/p00/local/` the workstation
spikes. Repeat any spike from there.

**Workstation:** a cloud container with an Intel Xeon at 2.10 GHz, 4 CPUs,
no graphics chip (Chromium draws in software, SwiftShader), Chromium
153.0.8010.12 (Playwright 1.63.0), Node 22.23.4.

**Profiles:**
- Phone: Chrome DevTools' CPU slowdown 4×.
- Phone with throttled 4G: Lighthouse 13.7.0's mobile preset with devtools
  throttling (150 ms round trip, 1,638.4 kbit/s down, 750 up; Lighthouse
  applies 562.5 ms per request and 1,474.6 kbit/s).
- Laptop: CPU 2×.

Every browser number is from three or more runs. First runs that included
our test server compressing files for the first time are dropped.

- **S1 (QuickJS).**
  - Setup: `quickjs-emscripten-core` 0.32.0 with the plain release build;
    acorn 8.19.0 and astring 1.9.0 insert a step call before every
    statement. The program is a bubble sort of 86 numbers.
  - Modes compared: steps pushed into an array inside the engine and taken
    in one batch, one crossing to the page per step, and steps that keep
    three values each.
  - Each mode ran 7 times per profile, at 1×, 4× and 6×.
  - Results are in R5. In Node: 2.9 ms batched, 46.5 ms crossing.
- **S3 (PGlite 0.6.2).**
  - Node: ready in 1,558–1,738 ms; 1,000 inserts and an `EXPLAIN`
    (showing "Index Scan using t_pkey") take 12 ms.
  - Browser: the files served with brotli, timed from navigation to
    `waitReady` and `select 1 + 1`. Results are in `TECH.md` §6 item 4.
- **S4 (HTTP/3).** Chromium with `SSLKEYLOGFILE`, forced onto QUIC; dumpcap captures UDP port 443 for 30 s per load; tshark counts QUIC packets, decryption failures, packets with frames and HTTP/3 frames, with and without the key log. Results in R4.
- **S5 (SVG vs canvas).**
  - Setup: the same page in Chromium on this workstation and on GitHub's
    `windows-2022` runner. macOS runners are not offered to this
    repository (the job was cancelled twice).
  - N moving items for 4 s each; frame times from `requestAnimationFrame`.
  - Results are in R6.
- **S6 (refresh after POST).**
  - Setup: Playwright 1.63.0's Chromium 153, Firefox 155 and WebKit 26.6 on
    GitHub's Ubuntu runner, against a local form whose POST answers 200.
  - We count the POSTs received on `page.reload()` and `location.reload()`,
    at top level and in a frame. Results are in R2.
- **S7 (dagre 3.1.3 vs elkjs 0.12.2).**
  - Six Module 11 designs, each drawn as its standard parts and arrows
    (10–13 parts, 11–15 arrows), and the 40-file Project map (R42).
  - Both laid out left to right with the same spacing.
  - Scored by the same code: crossings between line segments, lines passing
    through a box that is not their end, size and time.
  - The arrows are only for laying out; lessons draw their own designs.
  - Results are in `TECH.md` §6 item 1.
- **S8 (web-tree-sitter 0.27.2).**
  - The page loads the runtime and the JavaScript, TypeScript, TSX and
    Python grammars, fetches the 200 files, parses each, and runs one
    import query per language.
  - The browser's count (884 imports) matches the same queries run in Node.
  - Results are in `TECH.md` §6 item 5.
- **S9 (lesson page).**
  - Lighthouse through its Node API on a puppeteer page, against this
    repository's production build of `/courses/dsa/binary-search`, signed
    in. Runs were made with and without data-saver reported, to show the
    background download's share.
  - The stub lesson page (React 19.3.1, built with esbuild) was served with
    brotli. Its Run button times the step engine's download and first run.
  - Results are in R17 and R41.
- **S10 (test suites).** Each suite's own format is read by a small harness:
  - **test262** (commit 169bb160): `language/statements/for` has 385 files.
    372 run (13 need harness files outside the subset), and all 372 pass in
    QuickJS both plain and instrumented.
    `language/directive-prologue` has 62 files, 57 runnable (5 are module or
    raw tests); it found the directive bug in R5. After the fix, 57 of 57
    pass both ways.
  - **sqllogictest** `select1.test` (1,031 records: 31 statements, 1,000
    queries): a stub engine passes 0. PGlite passes all 1,031 in 0.7 s, so
    the harness reads results, sorting and hashes correctly. NexoraDB will
    run the same file.
    A second run (Gurudeep306/Nexora#345) compared PGlite's answers with
    the file's expected results using sqllogictest's own result format and
    md5 hashing: all 1,000 of 1,000 queries matched exactly. That makes
    PGlite a sound reference for NexoraDB.
  - **test262 with step recording** (second run, 910 tests: `for`, `while`,
    assignment): plain QuickJS passes 901; a naive recorder changed 45
    results. The causes and the engine settings it needed are in R5.
  - **HTTP cache tests** (commit 7e1c8d5c): all 26 groups (480 tests:
    182 required, 145 checks, 153 "optimal") load. A stub cache that never
    stores meets 165 of them, the ones that only ask a cache not to reuse.
  - **web-platform-tests** (commit 57e37456): the cookie name (27 cases)
    and value (28 cases) tables are read. An empty cookie jar passes 3 and 1
    of them.
  - Licences are in `TECH.md` §4 and §4b.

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
- DPDP children's data (commentary on the Act and Rules):
  https://www.livelaw.in/articles/dpdp-child-data-rules-demand-edtech-platforms-555317,
  https://ksandk.com/data-protection-and-data-privacy/childrens-data-protection-under-indias-dpdp-rules/
- WCAG 2.2, Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
  and Animation from Interactions: https://w3c.github.io/wcag/understanding/animation-from-interactions
- web-platform-tests licence: https://github.com/web-platform-tests/wpt/blob/master/LICENSE.md
- sqllogictest: https://www.sqlite.org/sqllogictest/doc/trunk/about.wiki and
  https://sqlite.org/sqllogictest/doc/tip/COPYRIGHT.md
- RFC 8721 (quoting IETF documents): https://rfc-editor.org/rfc/rfc8721
- Mobile performance: https://engineering.linkedin.com/blog/2018/03/linkedin-lite--a-lightweight-mobile-web-experience
- Duolingo delayed sign-up: https://taplytics.com/blog/duolingo-ab-test-onboarding
- Veracode 2025 GenAI Code Security Report:
  https://www.veracode.com/press-release/ai-generated-code-poses-major-security-risks-in-nearly-half-of-all-development-tasks-veracode-research-reveals/
- Resource Timing: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/domainLookupStart
- Evidence for VALUE.md: see that file's sources.
- Evidence for the perspectives review: see `REVIEW-PERSPECTIVES.md`.
- Maths differences between JavaScript engines: https://macwright.com/2020/02/14/math-keeps-changing,
  https://bugs.webkit.org/show_bug.cgi?id=62629, https://bugzilla.mozilla.org/show_bug.cgi?id=1380031
- Weblate formats and hosting: https://weblate.org/features
- WCAG 2.2.1 Timing Adjustable: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
- quickjs-emscripten module loader: https://github.com/justjake/quickjs-emscripten
- JSON Canonicalization Scheme: https://www.rfc-editor.org/rfc/rfc8785
- roadmap.sh's growth: https://www.starterstory.com/roadmap-sh-breakdown and
  https://www.flagsmith.com/podcast/roadmap-sh
- Embeddable explainers: https://ncase.me/nutshell/
- Vertical slices: https://en.wikipedia.org/wiki/Vertical_slice
- Resource Timing zeros on reused connections: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/domainLookupStart
- Let's Encrypt challenge types (wildcards need DNS-01): https://letsencrypt.org/docs/challenge-types/
- GitHub acceptable use, active malware or exploits: https://docs.github.com/en/site-policy/acceptable-use-policies/github-active-malware-or-exploits
- TLS fingerprint pages: https://browserleaks.com/tls
- SVG vs canvas reports: https://www.yworks.com/blog/svg-canvas-webgl,
  https://apexcharts.com/blog/svg-vs-canvas-charts
- PGlite's single-transaction design: https://github.com/electric-sql/pglite/issues/323
  and the Zeta-Lite paper, https://arxiv.org/html/2609.01818v1
