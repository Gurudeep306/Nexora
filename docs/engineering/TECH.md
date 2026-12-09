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
  engines/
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
  lesson/        the lesson player: steps, predictions, checks, drill (ours)
  ask/           "Ask about this": the state snapshot sent to Guru     (ours)
  i18n/          interface words per language, read through t(id, values) (ours, on intl-messageformat)
  adapters/      the only files that import third-party libraries
```

Server side: `src/routes/engineering.js` (progress, checks, drill scoring,
"Ask about this") and `src/engineering/lab.js` (the lab endpoints for cookies,
caching and cross-origin lessons, also answering at `lab.nexoraguru.in`), and
`src/engineering/lab-net.js`, `dns-message.js`, `tls-hello.js` (the live
probes: our own iterative DNS resolver and TLS hello reader).
The cross-site "other website" for CSRF and SameSite lessons is a static
page on GitHub Pages, because only a different registrable domain counts as
another site to a browser. Content: `content/engineering/`. Scripts:
`scripts/engineering/`.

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
| A safe JavaScript engine for jsrun | **quickjs-emscripten** with `@jitl/quickjs-wasmfile-release-sync` (the plain build; never the asyncify build, `RISKS.md` R5) | 0.32.0 | MIT | Runs JavaScript inside WebAssembly: isolated from the page, can be stopped (interrupt handler), deterministic. Supports modern JavaScript (ES2023) | The page's own engine (unsafe, unstoppable); a Worker alone (no step control) |
| Parsing and rewriting code for step recording | **acorn** and **astring** | 8.19.0, 1.9.0 | MIT | Small, standard ESTree output, fast; we write the instrumentation pass ourselves | Babel (much larger; we need one small pass) |
| The Code pane, for reading lesson code and editing your own | **CodeMirror 6** (`codemirror` plus `@codemirror/*`), read-only for lesson code and editable for exercises | 6.0.2 (view 6.44.2) | MIT | One component for reading and editing; modular and small (tens of kB vs Monaco's megabytes), works with touch and screen readers, its own highlighting, easy to add our line↔effect marks. (Shiki was considered for read-only highlighting and dropped: one component is simpler and covers both) | **Monaco** (MIT; used elsewhere on the site): about 5 MB and weak on phones. The site keeps Monaco where it is; this course uses CodeMirror |
| Real Postgres for real-SQL lessons and as the test reference for NexoraDB | **@electric-sql/pglite** | 0.6.2 (0.6.3 exists; P16 re-checks before moving) | Apache-2.0 | Real Postgres compiled to WebAssembly; real `EXPLAIN`. Spike S3: about 5.7 MB compressed, 8 s to start at 4× CPU, so it loads only on demand with its size shown | sql.js (SQLite, a different dialect from what interviews assume) |
| Python versions of snippets | **Pyodide** (already on the site, `learn/python`) | the site's version | MPL-2.0 | The standard Python in the browser; already integrated. The site loads it from jsDelivr today; the course serves its own copy (rule 5), and the site can switch to it too | — |
| Reading a project's files for the Project map (imports, exports, functions, calls) in many languages | **web-tree-sitter** with the grammars `tree-sitter-javascript`, `tree-sitter-typescript`, `tree-sitter-python` (more languages later, one grammar each) | 0.27.2; 0.25.0, 0.23.2, 0.25.0 | MIT | One parser design for every language, made for editors, fast and error-tolerant (it still reads a file with a mistake in it) | A separate parser per language (many tools to maintain); the TypeScript compiler (large, one language) |
| Long lists (step lists, event logs) | **@tanstack/react-virtual** (already on the site) | the site's version (3.14.x) | MIT | Draws only the visible rows, so a 50,000-event run stays smooth | — |
| Translation file exchange | none: our own converter between language files and **XLIFF 2.0** (the OASIS standard most translation tools, including Weblate, read) | — | ours | Translators can use any professional tool without learning our block format | Asking translators to edit our Markdown blocks directly |
| System view canvas | **@xyflow/react** (React Flow, already on the site) | the site's version (13.0.x) | MIT | Already used by Courses; pan, zoom and touch work | — |
| Graph layout | **elkjs** (layered, orthogonal) for system diagrams; **@dagrejs/dagre** (already on the site) stays for Courses | 0.12.2; the site's version (3.1.x) | EPL-2.0 (elkjs is offered as EPL-2.0 or GPL-3.0; we take EPL-2.0, unmodified); MIT | Spike S7: ELK gave fewer or equal crossings on all six Module 11 designs and straighter, aligned lines. It is large (479 KB compressed), so lesson diagrams are laid out at build time and ELK loads in a worker only when a learner builds their own design | dagre for system diagrams (more crossings, curved routing) |
| Animations | **Nexora Motion** (ours) and **motion** (already on the site) | the site's | ours; MIT | The site's one animation system | — |
| Recording network traffic (a tool, not shipped) | **tshark** (Wireshark) in a GitHub Actions job | the runner's package | GPL-2.0 (run only) | The standard dissector; outputs JSON | — |
| Translation of every learner-facing word | **intl-messageformat** (FormatJS) behind our `t(id, values)` | 12.2.1 | BSD-3-Clause | ICU MessageFormat, the standard professional translation tools read; plurals and genders handled correctly per language | Hand-made string joining (breaks plurals and word order in other languages) |
| AI: "Ask about this" and the drill | **Guru** and **Explain-back** (ours, free providers only) | — | ours | Already built, free-only, with the Leak Guard | Paid AI APIs |

## 4b. Used only in tests (never shipped)

| Suite | For | Licence |
|---|---|---|
| web-platform-tests (cookies, Fetch, CORS, navigation subsets) | Nexora Browser | W3C 3-clause BSD (chosen from its dual licence) |
| HTTP cache tests (Mark Nottingham, `http-tests/cache-tests`) | Nexora Browser's cache | BSD-3-Clause (read 2026-12-09) |
| sqllogictest | NexoraDB query results | CC0 / MIT / BSD / GPL, our choice (we take MIT); the `select1` file passes 1,000 of 1,000 queries on PGlite (S10) |
| test262 | jsrun instrumentation | BSD licence (Ecma International; read 2026-12-09) |
| PGlite in Node | NexoraDB differential tests | Apache-2.0 |
| Playwright with Chromium, Firefox, WebKit (already in the site's tooling) | Browser differential tests, lesson runs | Apache-2.0 |
| autocannon (load testing the lab and pages before a launch) | Launch readiness (phase P39) | MIT (version 9.0.0; read 2026-12-09) |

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

1. dagre or ELK for the system view (S7): **settled, ELK** (see §4 and
   `RISKS.md` R42 for the Project map).
2. CodeMirror 6 on a real phone and in the desktop app's web views (S2):
   **waiting for the owner's devices**; the steps are in
   `phases/P00-evidence.md`. P02 may start; P06's Code pane must not be
   marked done until S2 passes.
3. QuickJS's step-recording cost (S1): **settled, passed** (10,674 steps in
   35 ms warm and 241 ms cold at 4× CPU).
4. PGlite's real download size and start time (S3): **settled**: about
   5.7 MB compressed and 8 s to start at 4× CPU, so on demand only
   (`UX.md` §7).
5. Every licence in §4 and §4b was read at the source on 2026-12-09 (S10);
   all are allowed by §1.
