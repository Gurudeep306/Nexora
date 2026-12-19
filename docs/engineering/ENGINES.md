# Nexora Engineering — the engines we build

Nine engines and tools, each built once and used by many lessons. For each: what it is
for, its interface, what it reports to the views, its limits, how it is
tested, and its honesty label (`BLUEPRINT.md`, rule 3).

**Rules common to all engines:**

- **Deterministic.** Given the same input and seed, an engine produces the
  same events. This makes lessons reproducible and tests exact.
- **Events, not drawings.** An engine never draws. It emits a list of typed
  events (`EngineEvent`); the views turn events into Nexora Motion scenes.
  This keeps engines testable without a browser.
- **No text inside an engine.** Events carry codes and values
  (`{ kind: 'mw.enter', name: 'auth' }`), never sentences. Words come from
  the lesson's language files (`LESSON-SPEC.md`, §5), so everything can be
  translated.
- **Written to the code rules of `CONTRACTS.md` C1** (strict TypeScript with
  erasable syntax only, explicit `.ts` import extensions, no DOM or clock in
  engine cores), in `client/src/engineering/engines/<name>/`, with unit tests
  in `tests/engineering-<name>*.test.js`. Node runs these TypeScript files
  directly (its built-in type stripping), as `tests/gate-report.test.js`
  already does with `report.ts`.
- **Causes recorded.** Every event says what caused it (`cause`), so the Why
  chain can explain any event from the engine's own record, never a guess.
- **Replayable.** A run can be saved as its seed, inputs and knob settings,
  and replayed exactly (time travel, two worlds and what-if knobs depend on
  this).
- **Stoppable.** Every run has a step limit and a time limit, and reports
  cleanly when it hits one (never freezes the page).

The event, cause, run record and engine interfaces are defined once, in
`CONTRACTS.md` C2. Every engine implements `Engine` from there.

---

## 1. Nexora Sandbox: the in-browser server

**For:** Modules 0, 2, 3, 4, 5, and the shop.

**What it is:** a small server framework of our own, with routing,
middleware, request and response objects modelled on how real Node frameworks
work. Its handler code runs in **jsrun** (§5), inside a Web Worker. Requests
reach it from the **Nexora Browser model** (§2), as real HTTP messages (the
exact bytes a browser would send), so both sides of every exchange are
visible: what the browser decided to send, and what the server did with it.
No Service Worker is involved (`RISKS.md`, R1 and R3).

**Interface:**

```ts
const app = await Sandbox.app({ files: { 'server.js': src, 'pages.js': …, 'catalog.js': … }, entry: 'server.js', seed: 1 })
app.handler            // a SiteHandler (CONTRACTS.md C3) the Browser model sends requests to
app.events()           // the server-side events (an Engine, C2)
await app.setFile('server.js', newSrc)   // the learner's edit
app.stop()
```

**Lesson server code** uses our framework, written like ordinary server code:

```js
import { server, store } from 'nexora:server'
const app = server()
const orders = store('orders')
app.use(logRequests)
app.post('/orders', requireLogin, (req, res) => {
  const order = orders.insert({ item: req.body.item })
  res.status(303).header('Location', `/orders/${order.id}`).send()
})
export default app
```

The full API is `CONTRACTS.md` C4.

**Events:** `http.request` (the full request as received), `route.match`,
`mw.enter` / `mw.exit` (each middleware, with time), `handler.enter`,
`code.line` (from jsrun), `db.*` (from the shop's store or NexoraDB),
`http.response`, `error.thrown`, `error.handled`. Each points at its cause
(the request, the route match, the middleware's entry). The store's are
`db.insert`, `db.get`, `db.list`, `db.update`, `db.remove` and `db.set`, and
`http.response` carries the exact bytes. Each request is one jsrun action
with its own step budget. A handler that runs past it is stopped: the
request gets a 503 with no body, and `limit.hit` says why. `setFile`
restarts the server, with empty stores, as a real restart does.

**One framework, two places.** The framework is plain JavaScript with no
browser-only or engine-only parts, so the same file runs inside jsrun (for
lessons, every step recorded) and in real Node on the lab server (for the
real-browser step, and as a test that the two always answer the same).

**Compatible with everyday code.** The framework's surface follows the
widely used Express style (`app.get/post/use`, `req.params/query/body/headers`,
`res.status/header/json/send/redirect`), written by us from its public
documentation, so code learners or AI write in that style runs unchanged.
Anything outside that surface fails with a clear message naming what is not
supported.

**Limits (stated in the lesson where they matter):** it is a teaching
framework, not Node. Code in the Sandbox has **no internet access**: it can
reach only the Sandbox's own apps and stores, so learner or AI code can never
call other sites. Handler speed is measured in **steps**, not milliseconds,
because QuickJS is far slower than a real server; lessons never present
Sandbox timings as real-world speed. Where a lesson must show what **your
real browser** does (its own refresh dialog, its own cookie storage), it uses
the lab server's real shop in a new tab instead (`TECH.md`, §2).

**Tests:** routing and middleware order; every event sequence for the shop's
routes; the same shop code giving the same responses when run on the lab
server under real Node (so the Sandbox never teaches something Node wouldn't
do); a runaway handler stopped by the step limit.

Built in P04 (`client/src/engineering/engines/sandbox/`, with its README).
Every fixture app answers the same, byte for byte, in the Sandbox, in plain
Node, and in Chromium, Firefox and WebKit through jsrun's Worker. The
framework does its own UTF-8, decoding exactly as the WHATWG Encoding
Standard does, because QuickJS has no `TextEncoder` or `URL`.

**Label:** Live.

## 2. Nexora Browser: the browser, made visible

**For:** Modules 0, 2, 3, 4, 5 and 8 (with the Sandbox), and the Wire view.

**What it is:** a browser model of our own, shown in the lesson as a small
browser window (address bar, back, forward, refresh, page area), with its
insides open beside it. It does what the standards say a browser does, and
shows each decision:

- **Navigation and history:** each history entry keeps its method and body;
  reload repeats the entry's request; back and forward; forms (GET and POST,
  URL-encoded and multipart bodies).
- **Asking before repeating an unsafe request**, as RFC 9110 §9.2.1 asks of
  user agents.
- **Redirects:** following 301, 302, 303, 307 and 308, changing the method
  exactly as RFC 9110 §15.4 describes.
- **Cookies:** a visible cookie jar following RFC 6265 and its update
  (Domain, Path, Expires and Max-Age, Secure, HttpOnly, SameSite), showing
  which cookies are attached to each request and why.
- **The HTTP cache:** a visible cache following RFC 9111 (Cache-Control,
  freshness, ETag and Last-Modified validation, 304).
- **Origins and CORS:** several simulated sites in one lesson; the Fetch
  standard's CORS checks, including the preflight, with the reason for every
  block.
- **The page:** the model keeps the HTML each response produced and finds
  its links and forms, which become the learner's possible actions. The
  Browser window view shows the page in a sandboxed `<iframe srcdoc>` with
  scripts turned off, so no page can run code; the model, not the frame,
  follows links and submits forms.

**Where real browsers differ** from each other or from the standard (as with
reload inside a frame, `RISKS.md` R2), the model follows the standard, and
the lesson shows the real browsers' behaviour as recorded facts.

**Interface:**

```ts
const browser = NexoraBrowser.create({ sites: { 'shop.example': sandboxApp }, seed: 1 })
await browser.navigate('https://shop.example/cart')
await browser.submit('#pay')          // a form, by its selector in the page
await browser.reload()                // asks first when the entry was a POST
browser.on('event', …)
```

**Events:** `nav.start`, `history.push`, `reload.confirm` (with the rule that
required it), `request.build` (the headers chosen and why, including each
cookie attached), `redirect.follow` (with the method change), `cookie.set` /
`cookie.reject` (with the reason), `cache.hit` / `cache.miss` /
`cache.revalidate`, `cors.preflight`, `cors.block` (with the reason). Built
in P05 with these and the rest of what a view needs: `form.submit`,
`http.send` / `http.receive`, `cache.bypass` / `cache.store`,
`history.replace` / `history.traverse`, `page.load`, `reload.answer`,
`fetch.start` / `fetch.done`, `cors.allow`, `nav.error`, `time.advance`
(the full table is in `engines/browser/README.md`).

**How we know it is right:** a **differential suite** runs every scenario
both in the model and in real Chromium, Firefox and WebKit (Playwright),
against the same server code on the lab server, and compares what was sent,
stored and shown. Each difference is either a documented browser difference
(shown to learners) or a bug. It runs in CI and in the weekly health job
(`RISKS.md`, R11). The model also runs the relevant **web-platform-tests**
and the HTTP **cache tests** through an adapter, and must pass every test it
claims to cover (`RISKS.md`, R18). As built in P05: the WPT cookie tests
that set cookies over HTTP (228 cases; the `document.cookie` ones are not
claimed, as pages run no scripts) and the whole cache-tests suite (no
required test fails). The WPT Fetch, CORS and navigation tests need
wptserve's Python handlers and a page that runs scripts, so CORS and
navigation are checked by unit tests and by the differential suite in the
three real browsers instead.

**As built (P40, browser 1.1.0):** a host can be *played* (`played: [host]`):
no code answers it. Each request to it emits `role.ask` and waits; the
learner's answer is the `respond` action (status, headers, body), checked as
a real browser would (a status outside 100–599 or a header name that is not
a token is refused, rules `http-status-range` and `http-field-name`), and
emits `role.answer`. An action out of turn emits `role.refuse`
(`answerFirst`, `nothingAsked`). The answers are actions in the record, so a
role-play replays like any run (`roles/`, `tests/engineering-roles.test.js`).

**As built (P12, browser 1.2.0):** a page `fetch` action may carry `lose: true`:
the request reaches the site and the site does its work, but the connection
drops before the answer arrives. The engine emits `http.lost` (rule
`http-idempotent-methods`, with the status the site answered) instead of
`http.receive`, and the page's fetch ends in `fetch.fail` (a network error:
no status, no body). The next request is ordinary, so a retry is a new
request the site handles again. The pilot uses it to show why a retry after
a lost answer makes a second order, and how an idempotency key stops it. The
Wire view draws the lost answer cut, in the error colour.

**As built (P12, browser 1.3.0):** the `raw` action (`{ type: 'raw', url,
text }`) sends a request typed by hand, exactly as written, to the site at
`url`, the way a terminal tool does: the browser adds nothing (no Host,
User-Agent, cookies or cache) and the page and history stay as they were.
The site's HTTP/1.1 layer (`core/h1.ts`, RFC 9112) reads the text first: the
request line, the field lines, the Host field and the content's length
(Content-Length in bytes, or chunked). A broken message never reaches the
site's code: the engine emits `http.reject` (rules `h1-request-line`,
`h1-version`, `h1-field-line`, `h1-host`, `h1-length`, `h1-transfer-coding`,
`h1-incomplete`; `why` names the exact fault) and the answer is 400, 408,
501 or 505 with `Connection: close`. Bytes after the end of the message are
reported as `http.extra` (rule `h1-extra`: the next request on the
connection). `http.send` carries the typed `start` line and `raw` text, so
the message view shows the request as typed, even when it is broken.
Lesson 02-02 uses it for "send your own".
Browser 1.3.0 also writes the two fields every real browser sends that 1.2
left out, as the Fetch standard sets them: `Accept` (the page's own, else
`text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8` for a
navigation and `*/*` for `fetch()`) and `Content-Length` (the content's
length in bytes; `0` for a POST or PUT with none). Stored runs were
re-recorded; nothing else changed.

**Label:** Model ("how a browser works, following the standards; checked
against Chrome, Firefox and Safari").

---

## 3. NexoraDB: the teaching database

**For:** Module 6, and the shop's data in Modules 2–5. Lessons 06-11 and
06-12 add two small, labelled models to it in phase P18, built first by the
module procedure: an **inverted index** with ranking (search), and **column
storage** with simple compression (analytics), each tested against
hand-checked results and, for ranking, against the formula it implements.

**What it is:** a database engine in TypeScript, built to show its insides,
following how PostgreSQL works:

- **Storage:** fixed-size pages (4 kB in the model), a heap of rows per table,
  a buffer pool with hits and misses counted.
- **Indexes:** B+tree indexes with node splits and merges.
- **Row versions (MVCC):** each row version carries the transaction ids that
  created and ended it, as Postgres does, so readers see a snapshot.
- **Transactions:** a write-ahead log, commit, rollback, crash and recovery.
- **Isolation levels:** Read Committed, Repeatable Read and Serializable, with
  row locks and waits; two or more sessions really overlap, step by step.
  Serializable follows PostgreSQL's serializable snapshot isolation (it
  detects dangerous read-write patterns and aborts one transaction); any
  simplification is written in the engine's notes and shown to learners in
  an "In depth" section.
- **SQL subset:** CREATE TABLE and INDEX, INSERT, SELECT (WHERE, ORDER BY,
  LIMIT, JOIN, GROUP BY with common aggregates), UPDATE, DELETE, BEGIN,
  COMMIT, ROLLBACK, SET TRANSACTION ISOLATION LEVEL, EXPLAIN.
- **Planner:** sequential scan, index scan, nested loop, hash and merge
  joins, chosen by a simple cost model, shown by EXPLAIN.

**Interface:**

```ts
const db = NexoraDB.create({ seed: 1 })
const s1 = db.session(), s2 = db.session()
await s1.exec('BEGIN ISOLATION LEVEL REPEATABLE READ')
await s2.exec("UPDATE accounts SET balance = balance - 100 WHERE id = 1")
db.on('event', …)
```

**Events:** `db.parse`, `db.plan` (the plan tree), `db.page.read` /
`db.page.write` (with hit or miss), `db.btree.visit` / `db.btree.split`,
`db.row.version` (created or ended, by which transaction), `db.lock.wait` /
`db.lock.grant`, `db.wal.append`, `db.commit`, `db.rollback`,
`db.crash`, `db.recover`.

**How we know it is right (the most important part):** SQLite's
**sqllogictest** scripts (for query results, in the subset of SQL we support)
and a **differential test suite** runs hundreds of SQL scripts (every lesson's scripts plus generated
ones) on both NexoraDB and real Postgres (PGlite, in Node, in CI), and
requires the same results. Two exceptions are compared differently: query
plans, where the plan *shape* must match for each lesson's queries; and
concurrency, which is compared with PostgreSQL's documented behaviour for each
isolation level (the "Transaction Isolation" chapter of its documentation),
written as tests, because PGlite cannot overlap transactions.

**As built, stage 1 (P16):** both sqllogictest files pass in full (2,062
records); the differential scripts and generated scripts agree with PGlite
statement by statement, errors by SQLSTATE; all 10 lesson queries in
`tests/fixtures/engineering/db/plans.json` get PostgreSQL's plan shape,
which needed bitmap heap scans and index-only scans as well as the plan
nodes listed above. Where the model is simpler than PostgreSQL is listed in
`engines/db/README.md`.

**As built, stage 2 (P17):** row versions with PostgreSQL's visibility rule,
sessions whose statements pause while they wait and go on inside a later
action, Read Committed's re-check of a changed row, 40001 in Repeatable Read
and Serializable, SSI's read/write dependencies checked at COMMIT,
deadlocks, the write-ahead log with CHECKPOINT, crash and recovery, and
VACUUM. The tests follow the "Transaction Isolation" chapter's Table 13.1
and examples. The model refuses CREATE and DROP inside a transaction block
(PostgreSQL's DDL is transactional), as `engines/db/README.md` lists.

**Label:** Model ("how a real database works inside, tested against
PostgreSQL"). Lessons that need real Postgres output show PGlite's own
result, labelled Live.

---

## 4. Wire: live probes, the recorder and the player

**For:** Modules 0 and 1, and parts of 2 and 5.

**What it is:**

- **Live probes** (on the lab server, `src/engineering/lab-net.js`), so
  learners see their own connection (`FEATURES.md` B13):
  - an **iterative DNS resolver** of our own: it sends real queries over UDP
    to a root server, follows the referrals to the top-level-domain and
    authoritative servers, and streams each question and answer (parsed by
    our own DNS message parser) with its timing; names are validated, queries
    rate-limited, and nothing is cached across learners;
  - a **TLS hello reader**: a lab address whose connections reach our own
    code first; it reads the browser's first TLS message (the ClientHello)
    and parses it with our own parser (versions, cipher suites, groups,
    ALPN, server name), then completes the handshake normally;
  - **timings** from the learner's browser (Resource Timing), allowed by the
    lab's `Timing-Allow-Origin` header.
- **Recorder** (`scripts/engineering/record-wire.mjs`, run in a GitHub
  Actions job on Linux): it makes real connections (DNS lookups, a TCP
  connection, a TLS 1.3 handshake, HTTP/1.1, HTTP/2 and HTTP/3 requests to
  nexoraguru.in for what our server supports, and to public test hosts for
  the rest). It captures them with `tshark`,
  writes TLS session keys with `SSLKEYLOGFILE` so the handshake can be
  decrypted, and turns the dissection (`tshark -T json`) into our recording
  format.
- **Annotator**: our script attaches stable ids to each message and field
  (`tls.client_hello.key_share`), so lessons can point at them and explain
  them in any language.
- **Player**: the Wire view replays a recording step by step: who sent what,
  when, the bytes, the fields, and what each proves.

**Recording format** (`content/engineering/recordings/<name>.json`): the
messages, their timing, their fields (with byte ranges), and the field ids.
No prose. Personal or secret data is never recorded: the recordings use
connections made only for the recording, and session keys are discarded after
decryption.

**Tests:** each recording validates against its schema; each field id that a
lesson uses exists; the recorder runs monthly to catch protocol changes (and
opens a pull request when a recording changes).

**Label:** Live for the probes; Recorded ("a real connection, recorded on
<date>") for packet captures.

### As built (P29, 2026-12)

The probes are built: `src/engineering/dns-message.js`, `lab-net.js`
(`/lab/net/dns`, `/lab/net/ping`, `/lab/net/panel`) and `tls-hello.js`, with
the page side in `client/src/engineering/engines/wire/` (its README says how
each part works, is tested and is extended). The resolver streams C2 events
(`dns.query`, `dns.answer`, `dns.fail`, `dns.done`); the page adds
`tls.hello` and `net.timing`. "What if…" (cold DNS cache, a far server,
HTTP/1.1, packet loss) is `engines/wire/core/whatif.ts`, each world B built
from named rules with sources. The server's Caddy with the layer-4
pass-through and the wildcard certificate is `deploy/lab-net/`, run for real
weekly by the "Engineering live probes" workflow, which also runs the
resolver against the real root servers and reads real browsers' hellos. The
recorder, annotator and packet-capture player stay for the modules that need
raw packets.

---

## 5. jsrun: JavaScript with every step recorded

**For:** the Sandbox's handlers, Module 8's event loop and async lessons, and
learners' own code.

**What it is:** we parse the code with **acorn**, add a recording call before
each statement and around each function call, await and promise callback
(our own instrumentation pass), print it back with **astring**, and run it in
**QuickJS** (WebAssembly, the plain build, not the slower "asyncify" one)
inside a Worker. Recorded events collect in an array inside the engine and are
read out in batches, because each crossing between the engine and the page is
costly. `Date`, `Math.random` and timers are replaced by seeded versions, so
every run replays exactly (`RISKS.md`, R5). Our own small host provides the
event loop (task queue, microtask queue, timers) **inside** the engine, so
every scheduling step is visible and deterministic. A module loader serves
the lesson's own files by name (`import { pages } from './pages.js'`) and the
host modules other engines register (`nexora:server`), so multi-file projects
run unchanged.

**Interface:**

```ts
const run = JsRun.start({ files: { 'main.js': code }, entry: 'main.js', maxSteps: 50_000, maxMs: 2_000 })
for await (const batch of run.batches()) …      // events in batches, as recorded
const all = await run.done                       // every event once the run has finished
await run.act({ type: 'call', module: 'main.js', export: 'handle', args: [] })   // one more task
run.stop()                                       // ends the Worker at once
```

As an engine (`CONTRACTS.md` C2) its record holds `inputs: { files, entry,
module?, hostModules?, setup? }`, `knobs: { maxSteps?, maxMs?, read? }` and the seed.
With `read` (1.3.0, lesson 15-03) the entry file's reading is recorded before
it runs: `code.words` (each token and its kind) and `code.tree` (each
top-level statement as the parser groups it), from `core/read.ts`.

**Events** (registered in `engines/kinds.ts`): `code.line` (each statement,
at its line) and `var.set` (each value a statement stores, captured on its
way in, never read back); `call.enter` / `call.exit`; `stack` (the call stack,
with an error or a limit); `await.suspend` / `await.resume` (an await or yield
leaving the stack and coming back); `task.queue` / `task.run` /
`timer.set` / `timer.clear`; `microtask.queue` / `microtask.run`;
`promise.state` (a learner `new Promise` created and settled) and
`promise.then`; `console`, `error`, `limit.hit`; with `read`, `code.words`
and `code.tree` first. The engine's README lists
each kind's data and what is not recorded (the settling of promises made by
async functions and built-ins, unhandled rejections, and anything inside
`with`).

**Tests:** a subset of **test262** (the ECMAScript conformance suite) run
both plain and instrumented, which must give identical results, proving the
instrumentation never changes what the code does; and a library of programs
whose exact event order is known from the ECMAScript and HTML standards (promise jobs before timers, and so on), each
also run in Node to compare printed output; the step and time limits; code
that tries to reach the page is refused.

Built in P03 (`client/src/engineering/engines/jsrun/`, with its README):
- all 1,628 tests of the test262 subset give identical results plain and
  instrumented;
- the 14 event-order programs print what Node prints;
- in Chromium, Firefox and WebKit, the Worker's event logs are byte-identical
  to Node's;
- 10,000 steps record in 164 ms on the phone profile.

Version 1.2.0 (P44) adds learner objects and simulated threads: `obj.create`
and `obj.field` (with `race` when a write lost another thread's update),
`call.enter`/`call.exit` with the object a method runs on (`obj`), the
calling object (`from`) and the thread, and `thread.switch`. A program that
imports `nexora:threads` (`spawn`, `join`, `Lock`), or a run with the
`threads` knob, runs its functions as threads that take turns between
statements, drawn from the seed; test262 gives the same results in threads
mode. TypeScript files run too: their types are stripped first by
sucrase (spike S12), line for line. The README has each kind's data.

**Label:** Live.

---

## 6. sim: the scale and failure simulator

**For:** Modules 7 and 11 (the chaos lab), and models in Modules 1, 4 and 10.

**What it is:** a deterministic discrete-event simulator. Parts: clients
(load patterns), DNS, CDN, load balancers (round robin, least connections,
hashing), servers (workers, queues, CPU time), caches (TTL, eviction),
message queues, databases (primary and replicas with lag), network links
(latency, loss), and failure injection (kill, slow, partition). A Raft
module for leader election and log replication.

**Interface:**

```ts
const s = Sim.create({ seed: 7, design })      // design = parts + links, from the learner's diagram
s.inject({ at: 30_000_000, kind: 'kill', part: 'db-primary' })
const report = s.run({ until: 120_000_000, sampleEveryUs: 100_000 })
```

**Events and samples:** per-request spans (for tracing views), per-part
samples (queue length, CPU, hit rate), and failures. The report gives the
latency percentiles (p50, p95, p99), errors, and what broke first.

**Tests:** queueing results compared with closed-form results over many
seeds, each with a stated tolerance: M/M/1 mean wait; M/M/c (Erlang C)
probability of waiting and mean wait; the tail of the wait (for M/M/c, the
wait of a request that queues is exponential with rate cμ − λ, so p95 and
p99 are checked too); Little's law (L = λW) checked on every run, including
learners' runs in the Design Studio; a retry storm reproduces the known
shape (goodput falling as offered load passes capacity); Raft safety
properties checked over many seeded runs (never two leaders in one term;
committed entries never lost); the same seed always gives the same report.
Every default number a part uses is a range with a cited source
(`content/engineering/studio/blocks.json`, `RISKS.md` R43).

**As built (P19):** the parts above, failures, spans, samples and the
report, with Little's law checked on every run; M/M/1, M/M/c (Erlang C, the
mean and the tail of the wait), a retry storm and Raft safety are in
`tests/engineering-sim.test.js`, and the simulator runs in the cross-browser
determinism check. Parts carry no default numbers: every number comes from
the design (the Design Studio's blocks, P43, carry the cited ranges). Raft
can leave out a rule on purpose to show what it protects. What the model
leaves out is listed in `engines/sim/README.md`.

**As built (P40, sim 1.1.0):** a balancer or a DNS part can be *played*
(`played`): each request it gets asks the learner (`sim.ask`: where it goes,
with each server's requests in progress; or how long the answer may be
kept), and the run pauses until the `choose` action answers (`sim.choice`;
a choice that is not on offer is `sim.refuse`). `auto` lets the part's own
policy decide from there. The run is played again from zero with every
choice so far, so it stays deterministic, and only the new events are
emitted.

**As built (P43, sim 1.2.0):** what the Design Studio needed.
- A `curve` load: the rate at each time point with straight lines between
  them (a daily curve, a spike), arrivals drawn as a Poisson process by
  thinning (Lewis and Shedler); a run sends as many requests as the area
  under the curve (checked within 5%).
- A `flush` failure empties a cache or CDN: the next read of every key it
  held is a miss.
- Health checks on a balancer (`healthCheckUs`): a target that has been down
  that long is left out until it is restored (all targets down: it tries
  them anyway). The Studio sets it to the check interval times the failed
  checks in a row the provider needs (`blocks.json`).
The Studio turns a design into a sim design in `studio/design.ts` (`toSim`)
and runs it through `simEngine().replay` only; its records are in the
cross-browser determinism check (`tests/fixtures/engineering/studio-records.ts`,
made by `scripts/engineering/studio-records.mjs`).

**Label:** Model.

---

## 7. The Git model

**For:** Module 9.

**What it is:** Git's object model in TypeScript: blobs, trees and commits
addressed by their real SHA-1 hashes (computed exactly as Git does, so the ids
match real Git), refs, HEAD, commit, branch, checkout, merge (with conflicts),
rebase.

**Tests:** object ids compared with real `git hash-object` and `git
commit-tree` output for the same content; merge results compared with real
Git for a set of histories.

**As built (P22):** blobs, trees and commits with SHA-1 written in plain
TypeScript; add, status, commit, branch, checkout, merge (fast-forward,
three-way with Git's markers, criss-cross histories through a virtual base,
abort) and rebase (continue, abort, already-applied commits dropped).
`tests/engineering-git.test.js` compares ids with `git hash-object`, `git
mktree` and `git commit-tree`, and merges, conflicts and rebases with real
Git on fixture histories and 60 seeded random edits. The line diff is a
longest common subsequence, not Git's histogram diff, so the exact conflict
markers are only promised for files with distinct lines; there is no rename
detection. The full list is in `engines/git/README.md`.

**Label:** Model ("exactly how Git stores your work; ids match real Git").

---

## 8. The Project map: how files talk to each other

**For:** every module with code (first in 00-05, then in every Sandbox
lesson), and learners' own projects.

**What it is:** a map of a project's files and how they depend on and call
each other, at two levels:

- **Static map**, read from the code with web-tree-sitter: each file, what
  it exports, what it imports and from where, the functions inside it, and
  which function calls which across files. Files are grouped into layers
  (pages, routes, services, data, shared), so the shape of the project is
  visible at a glance.
- **Live flow**, from the running engines: when a request runs, the files
  and functions it passes through light up in order on the same map, with
  the data that crossed each boundary (what was passed in, what came back).

**Interface:**

```ts
const map = await ProjectMap.read({ files })   // static: files, exports, imports, calls, layers
map.flow(events)                                // live: engine events placed on files and functions
map.impact('server/orders.js')                  // what depends on this file, directly and indirectly
```

**Events:** `map.file.enter` / `map.file.exit` (a call crossing into a file),
`map.call` (caller, callee, arguments and result, as values), linked by
`cause` to the engine event that produced them.

**Design level** (phase P44, `FEATURES.md` B19): `map.design()` reads
classes, interfaces, fields, methods and their relationships (extends,
implements, has, uses) with their lines, in every language with a grammar;
jsrun adds the runtime kinds `obj.create`, `obj.field`, `call.enter`,
`call.exit` and `thread.switch`, so the same diagram comes alive.

**Limits:** calls decided only at runtime (a function chosen from a variable)
are not in the static map; the live flow shows them when they run, marked as
"found while running".

**Tests:** the static map of fixture projects compared with hand-checked
answers (every import, export and cross-file call); impact results on
fixtures; the live flow for the shop matched against the Sandbox's events.

**Label:** Live (read from the real files; the flow from the real run).

**Built (P11):** `client/src/engineering/engines/map/` (its README says how
it reads, joins calls, decides layers and places the flow), the view in
`views/map/` and Nexora Motion's `filemap` kind. Layers: the nearest folder
that names one decides, then the file's name, otherwise services. jsrun
(1.1.0) records each call's parameters as `var.set` right after
`call.enter`, which the flow shows as the arguments. `map.flow(events)`
returns a new log (every source event kept, with `seqOf` from old to new
seq) with the map's events placed after their causes, plus the numbered
hops for the phone list.

**Built (P44):** the design level, `ProjectMap.design()` in
`engines/map/core/design.ts`, in JavaScript, TypeScript, TSX, Python, Java
and C++, drawn by `views/CodeDesignView.tsx`; the live design is read from
jsrun 1.2.0's object events by `design/live.ts`, and the design checks are in
`design/smells.ts`.

## 9. App preview and export

**For:** Module 14 and the labs, where learners build pages.

**What it is:** the learner's pages (HTML, CSS, JavaScript) run in a
sandboxed frame with scripts allowed but **no shared origin** (`sandbox`
without `allow-same-origin`), so they can't touch the site. Their `fetch`
calls to their own API are passed by message to the Nexora Browser model,
which sends them to the learner's Sandbox server, so the Wire, Server and
Data views show the whole product working together. **Export** downloads the
project as a normal folder (pages, server, a copy of `nexora:server` as a
plain Node file, a database schema, tests, a README with run and deploy
steps) that runs with Node on the learner's own computer.

**Tests:** a fixture product runs identically in the preview and exported
under Node; the frame cannot read the site's storage or cookies.

**As built (P31):** `engines/preview/` (the frame's document, the bridge and
the host) and `export/` (the folder and its ZIP). The frame also carries a
content security policy with no network of its own, so the bridge is its
only way out; links and forms go through the bridge too. In
`tests/engineering-preview.test.js` the fixture product answers a script of
requests identically in the preview and exported under Node, the exported
folder's own tests pass, and a standard tool reads the ZIP back byte for
byte; `scripts/engineering/preview-browser.mjs` proves the isolation in
Chromium, Firefox and WebKit in CI.

**Label:** Live.

## 10. The views (not engines, but built the same way)

Each view follows the visual standard (`VISUALS.md`). Each view takes engine events and produces a Nexora Motion scene. **Drawing
budget:** Motion (SVG) draws scenes with up to about 200 moving items; busier
scenes (the chaos lab's traffic) draw flows on a canvas layer with counts and
rates, never one element per request. The exact limit is measured in
spike S5 (`RISKS.md`, R6). Every view
also provides:

- **A readable step list:** the same events as text (translated), for screen
  readers and for anyone who prefers reading, kept in step with the picture.
  Long runs can have tens of thousands of events, so the list is virtualised
  (only visible rows are drawn) with `@tanstack/react-virtual`, which the
  site already uses.
- **A phone layout:** defined per view (lanes stacked, one panel at a time,
  swipe between them), checked at 360 px. A view without one is not done.

New Motion kinds are added to the library (`client/src/motion/`) with
geometry tests, as `AGENTS.md` requires. Every label is a message id, never
literal text. Views follow `CONTRACTS.md` C5.

| View | Motion kinds added | Draws |
|---|---|---|
| Wire | `m.wire` | Lanes for client, proxies and servers; messages as arrows with their fields; timing ruler |
| Server | `m.pipeline` | The request travelling through the middleware chain to the handler and back |
| Data | `m.pages`, `m.btree`, `m.plan`, `m.txlanes` | Pages and rows, the index walk, the plan tree, transactions on parallel lanes |
| Browser window | (React, with Motion for the panels' changes) | The Nexora Browser: address bar, page (sandboxed frame), history, cookie jar and cache panels, and the decision behind each request |
| Runtime | `m.eventloop`, `m.render` | Module 8: the call stack and queues; the rendering steps |
| System | `m.system` (built in P06) | Parts drawn with their insides and states (`motion/parts.tsx`), links lit while traffic flows |
| Project map | `m.filemap` | Files as boxes grouped by layer, import arrows, cross-file calls lighting up in order with their values |
| Code pane | (React, not Motion) | The code with lines linked to events, both ways |

### As built (P06, 2026-12)

- **The stage** (`views/Stage.tsx`) holds the views of one run: tabs, the
  Live / Recorded / Model label, the step bar (`StepBar.tsx`: first,
  previous, "Step n of N", next, last, speed 0.5×/1×/2×, replay this step,
  showcase), one selected event shared by every view, a step list per view
  and a polite live region. Keys work only while the stage has focus and
  never inside the editor, a field, the tabs or the step list (WCAG 2.1.4).
  Two views sit side by side from 1024 px; on a phone one shows at a time
  (swipe), and the Code pane is a bottom sheet that starts closed.
- **Replay** is a Motion feature (`MotionStage`'s `replay` prop plays the
  change into the current picture again), not a view's own timer.
- **Diagram kinds** (`views/diagrams/diagrams.ts`) are recorded with Motion:
  sequence (the Wire), state machine (`m.graph`), timeline and lanes
  (`m.timeline`, with `scale` so an axis in milliseconds stays readable),
  layers (`m.stack`) and the system map (`m.system`). `DiagramStage.tsx`
  plays one with the same step bar and keys. The state machine and the
  system map turn on their side under 560 px (columns become rows) instead
  of shrinking.
- **Fixture runs** (`tests/fixtures/engineering/events/pilot.json` and
  `busy.json`) are recorded from the real Browser model and Sandbox by
  `scripts/engineering/views-fixtures.mjs`; a test fails while they are out
  of date.
- **Checks**: `tests/nexora-motion-engineering.test.js` (geometry at rest,
  mid-move and over the run, labels; 880 and 330 px; English and the
  pseudo-language; unit tests of the run helpers) and
  `scripts/engineering/gallery-check.cjs` (axe in light and dark at 1280
  and 360 px, and a keyboard-only pass) on the staff gallery
  `/engineering-gallery`.
- How the views work and how to extend them: `client/src/engineering/views/README.md`.

### As built (P07, 2026-12)

- **The Why chain** (`views/why/chain.ts`, `WhyPanel.tsx`) walks an event's
  `cause` back, newest first: an earlier event, a code line (`at`, a cause's
  `line`, or for an error without a place the line running when it was
  thrown), or a rule with its source from `content/engineering/rules.json`.
  When the engines recorded nothing earlier, the chain ends at **the
  learner's own action** (every event carries it, C2 `action`). "Why?" on
  the stage opens it for the selected event (else the step's last) beside
  the views, or as a bottom sheet on a phone; "Show" moves the stage and
  keeps the question.
- **Causes across engines** are recorded by the merge (`views/merge.ts`),
  the only place that sees both sides of a request: the server's
  `http.request` ← the browser's `http.send`, and the browser's
  `http.receive` ← the server's `http.response` (or the send, when another
  site answered).
- **A story record** (`views/time/story.ts`) is a `RunRecord` led by the
  Browser model: the app's files, the host they answer, the actions (a list
  runs them at once) and the knobs. `playStory` plays it on the real
  Browser model and Sandbox; the same record always gives the same run.
- **Time travel**: the scrubber (`time/Scrubber.tsx`) moves through every
  step, placed at its simulated time. Playing only the first n actions gives
  exactly the run's events up to step n (tested on every fixture).
- **Two worlds** (`time/worlds.ts`, `TwoWorlds.tsx`): steps pair by number;
  inside a step, events pair by what they are (kind, data, code place, rule;
  not numbers or times) with the longest common subsequence. Rows are same,
  another time, changed (same kind, other data), or in one world only; the
  first difference is marked and one button goes there.
- **Knobs** (`knobs/knobs.ts`, `KnobLab.tsx`): a knob is a key of the
  record's `knobs` with its allowed values; turning one plays the same record
  again (same seed, same actions) and offers the comparison with the first
  run. The Browser model's are `latencyMs` and `laxByDefault`.
- **Checks**: `tests/engineering-why.test.js` and the P07 part of
  `scripts/engineering/gallery-check.cjs`.

## 11. The toy machine (Module 15)

A deliberately tiny computer, for learners who have never programmed: 16
memory cells holding small whole numbers, one place for "the instruction I am
on", and eight instructions (load, store, add, subtract, jump, jump if zero,
print, stop). Built in phase P42 as a C2 `Engine` (`CONTRACTS.md`): every step
emits `machine.step` with the instruction and the cells it read and wrote.
Numbers wrap at 255 (one byte), so the overflow the learner meets in 15-02 is
the same one the machine shows. It is a model and says so (`BLUEPRINT.md`
rule 3): it teaches what a processor and memory do, not any real processor's
instruction set. Tests: every instruction, wrap-around, an endless loop
stopped after a step limit, and identical events in every browser.

**As built (P42):** an instruction is a number, 16 × what to do + which
cell (`ifzero` is "jump if zero"; a cell from 128 up holds no instruction and
stops the machine there), so a program and its numbers share the same
memory. Besides stepping and running, the learner can put a number in a cell
(past 255 it wraps, `machine.set`) and write text into the cells as UTF-8
bytes (`machine.encode`, for 15-02), which the Bytes view draws. Files and
events: `client/src/engineering/engines/machine/README.md`.
