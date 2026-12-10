# Nexora Engineering — technology

Every technology this course uses, why, what was rejected, and the rules for
adding anything. **Nothing outside this file may be added** without changing
this file first in a pull request the owner approves.

Licences were checked on 2026-12-08 against each package's published
`license` field in the npm registry. Re-check the licence on every version
bump.

## 1. The dependency rules

1. **Build our own** what is the teaching core: what makes this course unique,
   and where nothing good exists. (Section 3.)
2. **Use the best open-source project** only for enormous, general machinery
   where our own would be worse: a JavaScript engine, a code editor, Python,
   real Postgres. (Section 4.)
3. **Every third-party piece sits behind our own interface**
   (`client/src/engineering/adapters/<name>.ts`). Lessons and engines call
   only the interface, so any library can be replaced without touching a
   lesson.
4. **Exact versions, pinned** in `client/package.json` (no `^` or `~`), with
   the lock file committed.
5. **Served from our own hosts.** WebAssembly, engines and other large
   static files are our own copies, never loaded from a third party's CDN at
   runtime. They are published to **our own static host on Cloudflare Pages**
   (`static.nexoraguru.in`, our account; static requests are free and
   unlimited), so they don't use the VM's bandwidth or memory; the VM keeps a
   copy as the fallback. If a library's site disappears, the course still
   works (`RISKS.md` R36).
6. **Loaded only where needed.** Each heavy piece is its own chunk, loaded by
   the lessons that use it (the site's lag-free rule).
7. **Licences:** MIT, Apache-2.0, BSD, ISC, MPL-2.0, the PostgreSQL licence
   and EPL-2.0 are allowed. For MPL-2.0 and EPL-2.0 we use the library
   unmodified; if we ever change one of its files, that file's changes are
   published, as those licences require. GPL and AGPL code is never shipped.
   A GPL program may be *run as a tool* at recording time (Wireshark's
   `tshark`), because nothing of it is shipped.
8. **No paid services, ever.** No paid APIs, sandboxes, licences or hosts.

## 2. What the course is made of

```
client/src/engineering/
  contracts.ts   C1–C8 as code (CONTRACTS.md)                         (ours)
  engines/
    core/        seeded random, clock and ids, deterministic maths, the event log,
                 canonical JSON (RFC 8785), replay                    (ours)
    kinds.ts     the registry of event kinds                          (ours)
    sandbox/     Nexora Sandbox: the in-browser server runtime        (ours)
    browser/     Nexora Browser: the visible browser model            (ours)
    db/          NexoraDB: the teaching database engine               (ours)
    wire/        the wire recorder and the network recordings player  (ours)
    jsrun/       the JavaScript runner with step recording            (ours, on QuickJS)
    sim/         the discrete-event simulator for scale and failure   (ours)
    git/         the Git object model                                 (ours)
    map/         the Project map: how a project's files connect       (ours, on web-tree-sitter)
    preview/     the App preview frame and the project export         (ours)
  views/         Wire, Server, Data, Browser, System views and the Code pane (ours, drawn by Nexora Motion)
  lesson/        the lesson player: steps, predictions, checks, drill; blocks.ts reads language files (ours)
  ask/           "Ask about this": the state snapshot sent to Guru     (ours)
  i18n/          interface words per language, read through t(id, values) (ours, on intl-messageformat)
  adapters/      the only files that import third-party libraries (intl-messageformat, lucide icons so far)
```

Server side: `src/routes/engineering.js` (progress, checks, drill scoring,
"Ask about this") and `src/engineering/lab.js` (the lab endpoints for cookies,
caching and cross-origin lessons, also answering at `lab.nexoraguru.in`), and
`src/engineering/lab-net.js`, `dns-message.js`, `tls-hello.js` (the live
probes: our own iterative DNS resolver and TLS hello reader).
The cross-site "other website" for CSRF and SameSite lessons is a static
page on GitHub Pages, because only a different registrable domain counts as
another site to a browser. Content: `content/engineering/` (lessons, plus `languages.json`, `rules.json`,
`glossary/`, `misconceptions/` and `superseded.json`, shared by every lesson).
Scripts: `scripts/engineering/` (`check.mjs` behind `npm run
engineering:check`, `lint.mjs`, `lesson.schema.json`, `i18n-xliff.mjs`,
`i18n-pseudo.mjs`, `determinism.mjs`, `check-plan.mjs`).

## 3. What we build ourselves, and why

Each is specified in `ENGINES.md`.

| Engine | Why we build it | What was considered and rejected |
|---|---|---|
| **Nexora Sandbox**: a small HTTP server framework (`nexora:server`, `CONTRACTS.md` C4) running in a Web Worker on jsrun, and the same framework in Node on the lab server | The learner must see every step inside the server (parsing, routing, each middleware, the handler, the response) with the code line lit. Only a runtime made for teaching exposes that | **vivari / OpenContainer** (MIT, real Node in the browser): heavy, young, and they need the page to be cross-origin isolated (COOP/COEP headers), which breaks YouTube embeds and other parts of the site; their internals are not observable. **MSW** (MIT): built to fake answers in tests, not to run and show a server. Kept on the watch list for a later "real Node" lesson |
| **Nexora Browser**: a browser model (history, reload, forms, redirects, cookies, cache, CORS), shown as a small browser with its insides open | Real browsers hide these decisions, a page's own scripts can't set cookies on made-up responses (R1), and real browsers differ in places (R2). A visible model following the standards, tested against real browsers, teaches exactly; the lab server shows the learner's own browser for real | Routing lessons through a Service Worker (the original plan; dropped for R1–R3); browser devtools screenshots (not interactive, not ours) |
| **NexoraDB**: a teaching database engine in TypeScript (pages, B+tree, row versions, write-ahead log, a SQL subset, a planner with EXPLAIN, locks, isolation levels) | No database that runs in a browser can run two overlapping transactions, so none can show isolation anomalies live. Production databases also hide their pages and versions. Ours shows everything, and is tested against real Postgres | **PGlite** (Apache-2.0): real Postgres, but one transaction at a time (its own design). We still use it, for real SQL and as the reference in tests (§4). **sql.js** (SQLite): same limit, different dialect |
| **Wire recorder and player**: a script that records real DNS, TCP, TLS and HTTP/2/3 exchanges with `tshark`, decrypts TLS with our own session keys, and turns them into annotated JSON; and a player view | Browsers cannot show these layers, and no open tool explains a real handshake for teaching | Hand-drawn diagrams (not real); third-party illustrated handshakes (their content is not ours to copy) |
| **jsrun**: our step recorder (instrumenting code with acorn and astring) on top of the QuickJS engine | Handler code, event-loop lessons and learners' own code must run safely (stoppable, no access to the page) and report every step | Running in the page's own JavaScript (unsafe, not stoppable); existing visualizers (toys, unclear licences); the site's server dry-run tracer (needs a server round trip per run; still used for other languages) |
| **sim**: a deterministic discrete-event simulator (clients, load balancers, servers, caches, queues, databases, networks, failures; Raft) | Scale and failure lessons need thousands of requests, reproducible with a seed, drawn live | **RaftScope** (its author calls it "hacky"; licence unclear); cloud labs (paid) |
| **Git model**: blobs, trees, commits, refs, merge | A small, exact model is clearer than running real Git | Real Git in WebAssembly (heavy; the internals are what we want to show) |
| **Project map**: how a project's files import and call each other, statically and while running | No tool shows a project's files *and* a live request moving through them, in a teaching view, for any project | Dependency-graph tools (show imports only, nothing running); IDE call hierarchies (one function at a time, no picture) |
| **Views and the Code pane** | One look, drawn by Nexora Motion; the line↔effect link exists nowhere else | **pev2** (query plans; Vue, not React; another look) |

## 4. What we use, and why

| Need | Library | Version | Licence | Why this one | Rejected |
|---|---|---|---|---|---|
| A safe JavaScript engine for jsrun | **quickjs-emscripten** (as `quickjs-emscripten-core`, the same project without the other builds) with `@jitl/quickjs-wasmfile-release-sync` (the plain build; never the asyncify build, `RISKS.md` R5), behind `adapters/quickjs.ts` | 0.32.0 | MIT | Runs JavaScript inside WebAssembly: isolated from the page, can be stopped (interrupt handler), deterministic. Supports modern JavaScript (ES2023) | The page's own engine (unsafe, unstoppable); a Worker alone (no step control) |
| Parsing and rewriting code for step recording | **acorn** and **astring** | 8.19.0, 1.9.0 | MIT | Small, standard ESTree output, fast; we write the instrumentation pass ourselves | Babel (much larger; we need one small pass) |
| The Code pane, for reading lesson code and editing your own | **CodeMirror 6** (`codemirror` plus `@codemirror/*`), read-only for lesson code and editable for exercises | 6.0.2 (view 6.44.2) | MIT | One component for reading and editing; modular and small (tens of kB vs Monaco's megabytes), works with touch and screen readers, its own highlighting, easy to add our line↔effect marks. (Shiki was considered for read-only highlighting and dropped: one component is simpler and covers both) | **Monaco** (MIT; used elsewhere on the site): about 5 MB and weak on phones. The site keeps Monaco where it is; this course uses CodeMirror |
| Real Postgres for real-SQL lessons and as the test reference for NexoraDB | **@electric-sql/pglite** | 0.6.2 | Apache-2.0 or the PostgreSQL License, our choice (its README; the package's LICENSE file is Apache-2.0) | Real Postgres compiled to WebAssembly; real `EXPLAIN`; 3.9 MB with brotli (S3), loaded only in data lessons after the size is shown | sql.js (SQLite, a different dialect from what interviews assume) |
| Python versions of snippets | **Pyodide** (already on the site, `learn/python`) | the site's version (314.0.8) | MPL-2.0 (its LICENSE at tag 314.0.8) | The standard Python in the browser; already integrated. The site loads it from jsDelivr today; the course serves its own copy (rule 5), and the site can switch to it too | — |
| Reading a project's files for the Project map (imports, exports, functions, calls) in many languages | **web-tree-sitter** with the grammars `tree-sitter-javascript`, `tree-sitter-typescript`, `tree-sitter-python`, and since P44 `tree-sitter-java` and `tree-sitter-cpp` for the code design view (one grammar each) | 0.27.2; 0.25.0, 0.23.2, 0.25.0, 0.23.5, 0.23.4 | MIT | One parser design for every language, made for editors, fast and error-tolerant (it still reads a file with a mistake in it) | A separate parser per language (many tools to maintain); the TypeScript compiler (large, one language) |
| Long lists (step lists, event logs) | **@tanstack/react-virtual** (already on the site) | the site's version (3.14.x) | MIT | Draws only the visible rows, so a 50,000-event run stays smooth | — |
| Translation file exchange | none: our own converter between language files and **XLIFF 2.0** (the OASIS standard most translation tools, including Weblate, read) | — | ours | Translators can use any professional tool without learning our block format | Asking translators to edit our Markdown blocks directly |
| System view canvas | **@xyflow/react** (React Flow, already on the site) | the site's version (13.0.x) | MIT | Already used by Courses; pan, zoom and touch work | — |
| Stripping TypeScript types before jsrun runs Module 13's lesson code (P44; spike S12) | **sucrase** (`typescript` transform only, `disableESTransforms`), behind `adapters/`, loaded only when a TypeScript lesson runs | 3.35.1 | MIT | The only candidate that keeps every line in place for all the TypeScript lessons use, including enums and parameter properties; 39 KB brotli; 4 ms per lesson file on the phone profile (§6 item 7) | TypeScript `transpileModule` (778 KB, lines move), esbuild-wasm (2.6 MB, lines move), ts-blank-space (needs TypeScript; erasable syntax only), amaro (needs Node) |
| Graph layout for the system view, the Project map and the code design view | **elkjs** (`layered`, orthogonal lines, model-order cycle breaking, greedy for class diagrams so inheritance points up; loaded only with those views, run in a Web Worker) | 0.12.2 | EPL-2.0 OR GPL-3.0-or-later; we take EPL-2.0, using it unmodified | Chosen in S7 (§6 item 1): no more crossings than dagre on any Module 11 design, never a line through a box, and with model order it keeps the order a request meets the parts | **@dagrejs/dagre** (MIT, 3.1.3, stays where the site already uses it): drew lines through boxes on two of the six designs and on the Project map |
| Animations | **Nexora Motion** (ours) and **motion** (already on the site) | the site's | ours; MIT | The site's one animation system | — |
| Recording network traffic (a tool, not shipped) | **tshark** (Wireshark) in a GitHub Actions job | the runner's package | GPL-2.0 (run only) | The standard dissector; outputs JSON | — |
| Translation of every learner-facing word | **intl-messageformat** (FormatJS) behind our `t(id, values)` | 12.2.1 | BSD-3-Clause | ICU MessageFormat, the standard professional translation tools read; plurals and genders handled correctly per language | Hand-made string joining (breaks plurals and word order in other languages) |
| AI: "Ask about this" and the drill | **Guru** and **Explain-back** (ours, free providers only) | — | ours | Already built, free-only, with the Leak Guard | Paid AI APIs |

S10 (2026-12-08) read the licence file inside each package at the version
shown, and every row matches it. That covers the QuickJS packages (they also
carry QuickJS's own MIT notice), acorn, astring, codemirror, @codemirror/view,
the tree-sitter grammars (five since P44), web-tree-sitter, intl-messageformat, and the
site's @tanstack/react-virtual 3.14.26, @xyflow/react 13.0.2, @dagrejs/dagre
3.1.3 and motion 13.5.1. Three rows changed:
- elkjs is dual-licensed.
- PGlite also offers the PostgreSQL License.
- Pyodide's version is now named.

## 4b. Used only in tests (never shipped)

| Suite | For | Licence |
|---|---|---|
| web-platform-tests (cookies, Fetch, CORS, navigation subsets) | Nexora Browser | 3-Clause BSD (its LICENSE.md at commit 57e37456, 2026-12-08, is that licence alone; the older dual licence is gone) |
| HTTP cache tests (Mark Nottingham, `http-tests/cache-tests`) | Nexora Browser's cache | BSD-3-Clause (its LICENSE at commit 7e1c8d5c, 2026-12-08) |
| sqllogictest | NexoraDB query results | CC0 / MIT / BSD / GPL, our choice (we take MIT); its COPYRIGHT.md, read from the public git mirror `gregrahn/sqllogictest` at c93ac416 because sqlite.org shows automated readers a robot check |
| test262 | jsrun instrumentation | Ecma's BSD licence (its LICENSE at commit 169bb160, 2026-12-07); confirmed |
| PGlite in Node | NexoraDB differential tests | Apache-2.0 |
| Playwright with Chromium, Firefox, WebKit (already in the site's tooling) | Browser differential tests, lesson runs | Apache-2.0 |
| autocannon (load testing the lab and pages before a launch) | Launch readiness (phase P39) | MIT (autocannon 9.0.0's LICENSE); confirmed |
| Ajv 8.20.0 (a root dev dependency, pinned) | Validating `lesson.json` against its JSON Schema (2020-12) in `npm run engineering:check` | MIT |
| Playwright 1.65.1 (pinned in CI's determinism job only) | The cross-browser determinism test (`RISKS.md` R38) | Apache-2.0 |

## 5. Browser features we rely on

Each one is checked on the current Chrome, Safari, Firefox and the desktop
app's web views (WebKit on Mac, WebView2 on Windows) in phase P00 (spikes S2 and S9):

- **No Service Worker is used by this course** (`RISKS.md`, R1–R3). The
  site's own worker (`client/public/sw.js`, push alerts) is not touched.
- **Web Workers and WebAssembly** (jsrun, PGlite, Pyodide).
- **IndexedDB** (saving a learner's lab state).
- **No cross-origin isolation is needed.** None of the chosen libraries
  requires `SharedArrayBuffer`, so the site keeps its current headers.

## 6. Open items, settled by phase P00's spikes (results recorded here)

1. dagre or ELK for the system view (S7): lay out the six Module 11 diagrams
   with both and keep the clearer one.
   **Settled 2026-12-08: ELK** (elkjs 0.12.2, `layered`, orthogonal lines,
   `cycleBreaking.strategy: MODEL_ORDER` with
   `considerModelOrder.strategy: NODES_AND_EDGES`).
   - On the six designs ELK had no more crossings than dagre in any of them
     (0 against 2 for the news feed and the payment flow), never drew a line
     through a box (dagre did twice), and used fewer turns.
   - ELK's default cycle breaking reversed the reading order of designs with
     a loop: the online judge started at the Scheduler with the Browser in
     the middle (`evidence/p00/s7-11-04-online-judge-elk-default.png`). Model
     order fixes that, so lessons list components in the order a request
     meets them.
   - Cost: 357,419 bytes brotli (dagre 15,683), and 15–25 ms per design
     against dagre's 5–18 ms, so ELK loads only with a system view and runs
     in a Web Worker.
   - Screenshots: `evidence/p00/s7-*.png`. The Project map's finding is
     `RISKS.md` R42.
2. CodeMirror 6 on a real phone and in the desktop app's web views (S2):
   typing, selection, the on-screen keyboard.
   **Waiting on the owner** (real devices; steps in the P00 pull request).
   - The desktop app shows only the site's own pages, so its web views can
     be checked only once a course page exists there (P08).
   - Until then, Safari on a Mac (WebKit) and Edge on Windows (the engine of
     WebView2) are the closest check.
3. QuickJS's step-recording cost (S1): a 10,000-step program must record in
   under one second on a mid-range phone.
   **Settled 2026-12-08: passed.** 10,897 steps in 10.2 ms on the phone
   profile (`RISKS.md` R5).
4. PGlite's real download size and start time on a mid-range phone (S3); it
   must load only after the learner opens a data lesson.
   **Settled 2026-12-08.** PGlite 0.6.2 downloads 3,939,476 bytes with
   brotli. Of that:
   - `pglite.wasm` is 9,465,583 bytes raw (2,653,335 brotli)
   - `pglite.data` is 6,298,042 bytes raw (1,073,607 brotli)
   - `initdb.wasm` is 299,102 bytes raw (108,291 brotli)
   - the code bundle is 671,460 bytes raw

   Start times:
   - Ready in 1.9–2.0 s at full speed and 7.6–8.5 s on the phone profile.
   - 26.1–26.5 s on the phone profile with throttled 4G.
   - In Node: 1.6–1.7 s; 1,000 inserts and an `EXPLAIN` (real
     "Index Scan using t_pkey") take 12 ms.

   It loads only when a data lesson asks, after the lesson shows "This
   lesson downloads 3.9 MB once" (`UX.md` §7).
5. web-tree-sitter for the Project map (S8): **settled 2026-12-08, passed.**
   - 200 real files of this repository (2,426,471 characters, 51,640 lines;
     120 JavaScript, 39 TSX, 21 TypeScript, 20 Python), with no parse errors.
   - Fetching, parsing and reading every import (884, the same as a check in
     Node) takes 2.0–2.6 s on a mid-range laptop profile (CPU 2× slower)
     against the 3 s target.
   - The same takes 1.0–1.2 s at full speed and 4.2–4.8 s on the phone
     profile.
   - The runtime and four grammars weigh 376,166 bytes brotli (TypeScript
     and TSX are 93,152 and 99,258 of that), so a grammar loads only for a
     language the project uses.
6. Licences at the pinned versions (S10): **settled 2026-12-08**, read from
   each package's own licence file; see §4 and §4b.
7. Stripping TypeScript types for Module 13 (S12, `RISKS.md` R45):
   **settled 2026-12-10: sucrase 3.35.1** (MIT), its `typescript` transform
   only, with `disableESTransforms` so modern JavaScript passes through.
   - It is the only candidate that keeps every line where it was for all
     TypeScript a lesson uses: interfaces, generics, abstract classes,
     overloads, `satisfies`, `as`, `!`, enums and parameter properties. A
     thrown error reports the same line as the source.
   - On the phone profile (CPU 4× slower) it loads in 27–33 ms and strips a
     77-line lesson file in 4 ms and a 770-line file in 15–17 ms.
   - It weighs 39 KB brotli and loads only when a TypeScript lesson runs.
   - Rejected: TypeScript's own `transpileModule` (778 KB brotli, 0.6–0.7 s
     to load on the phone profile, and it drops blank lines, so line numbers
     move); esbuild-wasm (2.6 MB brotli WebAssembly, lines move);
     ts-blank-space (keeps lines, but it needs the TypeScript package, 781 KB,
     and handles only "erasable" TypeScript, so no enums or parameter
     properties); amaro (Node's own stripper: its build needs Node, and its
     strip mode refuses parameter properties).
   - The numbers and the scripts that measured them are in
     `evidence/s12/README.md`. Still to do in P44: add the tree-sitter Java
     grammar (and C++ when needed) to §4 at its pinned version and licence.
8. Accessibility checks for lesson 08-08: **open, decided in P21** with
   their licences read at the source (candidates: axe-core, MPL-2.0, used
   unmodified; dom-accessibility-api, MIT, for the names and roles a screen
   reader hears).