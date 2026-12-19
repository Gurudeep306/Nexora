# Nexora Engineering — the curriculum

Every module and every lesson. A lesson's full text is written (as in
`lessons/02-http/01-refresh-warning.md`) only when its module is being built;
this file fixes **what** each lesson teaches so nothing drifts.

How to read a row:

- **Question**: the real situation the lesson opens with.
- **You see**: the main view, and whether it is **Live** (really running),
  **Recorded** (a real connection replayed) or **Model** (our teaching engine,
  tested against the real thing). See `BLUEPRINT.md`, rule 3.
- **Interview**: the questions its drill covers.

Lesson ids are `<module>-<number>` (`02-01`). Addresses are
`/engineering/<id>-<slug>` (`BLUEPRINT.md` §5).

**The order of study is Module 15 (Start from zero) first, then Modules 0 to
11, then Module 16 (distributed systems), then Modules 12 to 14.** Module 15 is numbered last only so that every existing lesson id stays
the same. A learner who already knows its ideas passes its placement check
and starts at Module 0.

The order is the order of study. Every module also has a **placement
check** at its start, and ends with a **module check** and a **detective
case** (the module procedure in `phases/README.md`). Modules 6, 7 and 9 add a
**famous incident, recreated** (`FEATURES.md` B16): a database and backup
incident (Module 6), runaway pattern matching taking a network's CPUs to 100%
(Module 7), and a maintenance command that removed far more servers than
intended (Module 9), each checked against the company's own public report. Each module's first lesson links back to the
spine (Module 0), so the learner always knows where on the path they are.

---

## Module 15 — Start from zero (studied first)

**Purpose:** for someone who has never programmed: what a computer, a
program, data, the operating system, the internet and an app really are,
each shown running. No syntax and no HTML or CSS: every idea is introduced by
what it does before its name. It ends exactly where Module 0 begins.

| Id | Question | You see | Interview |
|---|---|---|---|
| 15-01 | What does a computer actually do? | A toy machine (`ENGINES.md` §11) running a five-instruction program step by step: memory cells, the instruction it is on, one value changing at a time; the learner steps it, predicts, and changes one instruction (Model) | What a CPU and memory do |
| 15-02 | How is everything stored as numbers? | Type your name and watch it become bytes (UTF-8, with a Hindi name too), then a colour and a tiny image as numbers; what happens when a number is too big for its bytes (Live) | Bits and bytes, ASCII vs Unicode and UTF-8, overflow |
| 15-03 | What is a program, and how does code become something running? | One short program read by the computer: words, then its tree, then steps run one by one in jsrun; an interpreter and a compiler doing the same job differently (Live) | Compiled vs interpreted |
| 15-04 | What happens inside a program while it runs? | The same program's variables as boxes, a function call stacking up and returning, an object living on after its function ends (Live, jsrun) | Stack vs heap, what a variable is |
| 15-05 | What is the operating system for? | Several programs sharing one computer: processes taking turns, files in folders, a program refused a file it has no permission for (Model) | Process vs program, what an OS does, permissions |
| 15-06 | What is the internet, physically? | Your message cut into packets, through Wi-Fi, a router, your provider and undersea cables to another country and back, with real distances (Model) | What the internet is, packets, routers |
| 15-07 | What is an app, really? | NexoraGuru itself taken apart: the program in your browser or phone, the files it downloads, the server it talks to and the database behind it; the same shape for a website, a phone app and a desktop app (Live) | Client and server, frontend and backend |
| 15-08 | How do people build software together? | The map of a developer's tools, each shown doing its one job: the editor, the terminal, version history, tests, and putting a change live; where Module 0 picks up (Model) | The development workflow |

## Module 0 — The whole path (the spine)

**Purpose:** one picture of everything that happens for one action, which
every later module zooms into.

| Id | Question | You see | Interview |
|---|---|---|---|
| 00-00 | What are a client, a server, a request and a database, in plain words? | "The words you need": a short interactive primer where the learner sends one request to the shop and names each part as it lights up (Live) | — |
| 00-01 | What happens between pressing Enter and seeing a page? | Your own visit to this page, followed hop by hop with your real timings (Live) | "What happens when you type a URL" |
| 00-02 | Why is one page made of 60 requests? | The page's real request waterfall, what each file is for (Live) | Critical path, render-blocking |
| 00-03 | Where does the time go? | Your own requests' timings, then the same request on a simulated slow connection beside it; where each millisecond went (Live and Model) | Latency vs bandwidth, the latency numbers |
| 00-04 | What happens when you press a button that saves something? | A save followed from tap to database row and back (Live, sandbox) | Request lifecycle overview |
| 00-05 | How do a project's files work together? | The shop's Project map: its layers, what imports what, and one request lighting up the files and functions it passes through; the same shop as one file vs split into layers (Live) | Project structure, separation of concerns, layered architecture, "walk me through your project" |

## Module 1 — Networks

**Purpose:** what the network does under every request, and why it costs
what it costs.

| Id | Question | You see | Interview |
|---|---|---|---|
| 01-01 | How does your computer find nexoraguru.in? | Your own DNS lookup, done live by our lab step by step: root, top-level-domain and authoritative servers, caching and TTL (Live) | How DNS works, TTL, A vs CNAME |
| 01-02 | What is an IP address and a port, really? | Packets with their addresses, NAT at home, ports on one server (Model) | IP, ports, NAT, public vs private |
| 01-03 | Why does a connection start with a handshake? | The TCP three-way handshake, sequence numbers, a lost packet and its retransmission (Recorded and Model) | TCP handshake, reliability, TCP vs UDP |
| 01-04 | Why can't the café Wi-Fi read your password? | Your own browser's TLS hello, read live by our lab, then the whole TLS 1.3 handshake step by step with what each message proves and the certificate chain (Live; the encrypted packets themselves Recorded) | HTTPS, TLS handshake, certificates |
| 01-05 | Why did HTTP need versions 2 and 3? | The same page over HTTP/1.1, 2 and 3: connections, multiplexing, head-of-line blocking (Recorded and Model) | HTTP/1.1 vs 2 vs 3, QUIC |
| 01-06 | Why is a server in Mumbai faster for us? | Round trips across the world with real distances and the speed of light (Model) | Latency, CDNs, regions |

## Module 2 — HTTP in depth

**Purpose:** the language every web request speaks, exactly as the
standard defines it (RFC 9110, 9111, 6265 and the Fetch standard).

| Id | Question | You see | Interview |
|---|---|---|---|
| 02-01 | **Why does refreshing a payment page warn you?** (the pilot) | GET and POST to a live shop; the refresh warning; a double order; two fixes (Live) | GET vs POST, safe and idempotent methods, PRG, idempotency keys |
| 02-02 | What is actually inside a request and a response? | Every line of a real request and response, sent and changed by the learner (Live) | Request structure, headers, body |
| 02-03 | PUT, PATCH or POST? | The same change done three ways, and what each means when repeated (Live) | PUT vs PATCH vs POST, idempotency |
| 02-04 | What is the server telling you with 200, 301, 404 and 500? | Status codes caused on purpose, with what the browser does for each (Live) | Status code classes, 401 vs 403, 301 vs 302 vs 307 |
| 02-05 | How does a website remember you? | Cookies set and sent, their attributes, a session that survives a refresh (Live, lab server) | Cookies, HttpOnly, Secure, SameSite |
| 02-06 | Why didn't my page change after I updated it? | Cache-Control, ETag and 304, the browser cache filling and being checked (Live, lab server) | HTTP caching, ETag, Cache-Control |
| 02-07 | Why does the browser block my request to another site? | Two origins, a blocked request, the preflight OPTIONS request, the headers that allow it (Live, two origins) | CORS, preflight, simple vs non-simple requests |
| 02-08 | What does a redirect really do? | Redirect chains, method changes on 301/302 vs 307/308, HTTPS upgrade (Live) | Redirect codes, HSTS |
| 02-09 | How is a file upload different from a form? | URL-encoded vs multipart bodies, byte by byte (Live) | Content-Type, multipart |
| 02-10 | How does compression make pages smaller? | The same response gzip/brotli-compressed, sizes and negotiation (Live) | Content negotiation, compression |

## Module 3 — APIs

**Purpose:** how programs talk to each other, and how to design that well.

| Id | Question | You see | Interview |
|---|---|---|---|
| 03-01 | What makes an API "REST"? | Resources and their URLs, the same actions done badly and well (Live) | REST principles, resource design |
| 03-02 | How should an API say something went wrong? | Error bodies, status codes, a client that handles them (Live) | Error design, problem details (RFC 9457) |
| 03-03 | How do you return a million rows? | Offset vs cursor pagination; a row inserted mid-way breaking offset pages (Live) | Pagination, cursor vs offset |
| 03-04 | How do you stop a client from hammering your API? | Token bucket rate limiting, 429 and Retry-After (Live) | Rate limiting algorithms |
| 03-05 | What if the network fails halfway through a payment? | Retries, timeouts, idempotency keys, exactly-once illusions (Live) | Idempotency keys, retries with backoff |
| 03-06 | How do you change an API without breaking apps? | Versioning by URL, header and evolution, an old client kept working (Live) | API versioning |
| 03-07 | How does one service tell another that something happened? | Webhooks, signatures, retries and duplicates (Live) | Webhooks, signing, at-least-once delivery |
| 03-08 | REST, GraphQL or gRPC? | The same data fetched three ways: requests, sizes, round trips (Live and Model) | REST vs GraphQL vs gRPC |
| 03-09 | How does a chat app get messages instantly? | Polling vs long polling vs server-sent events vs WebSockets on the wire (Live) | WebSockets, SSE, polling |

## Module 4 — Inside the server

**Purpose:** what a server program does with a request, step by step.

| Id | Question | You see | Interview |
|---|---|---|---|
| 04-01 | What does a server do from the first byte to the response? | The request moving through parsing, routing, middleware and the handler, with the code lit (Live) | Request lifecycle |
| 04-02 | What runs before and after your code? | The middleware chain: logging, auth, body parsing, errors; order changed and broken (Live) | Middleware, pre and post processing |
| 04-03 | How does one server handle 1,000 users at once? | The event loop with waiting requests, a blocking call freezing everyone (Live, sandbox) | Event loop, blocking vs non-blocking |
| 04-04 | Threads, processes or async? | The same load on three models, with memory and waiting shown (Model) | Concurrency models |
| 04-05 | Where does a logged-in user's data live between requests? | Sessions in memory vs a store vs tokens, a server restart (Live) | Sessions, stateless servers |
| 04-06 | What happens when your code throws? | Errors travelling up the chain, a crash vs a handled error, logs (Live) | Error handling, graceful failure |
| 04-07 | How do you check what comes in? | Validation at the edge, a malformed body stopped (Live) | Input validation |
| 04-08 | Where is my server spending its time? | A slow endpoint profiled while it runs: a flame graph built from the real call stacks (from the call events of `ENGINES.md` §8), with time counted in executed steps because jsrun's clock is deterministic, said on screen; the hot function found and fixed, the graph redrawn; then the same idea on the real site with the browser's own profiler (Live) | Profiling, finding bottlenecks |
| 04-09 | **Proposed (P46, waiting for the owner):** why does my server run out of memory? | The server's process drawn as its memory: code, stack and heap; objects created per request and collected afterwards, then a cache that only grows until the process is stopped; virtual memory and the operating system's limit shown beside it (Model, jsrun's objects) | Memory leaks, garbage collection, virtual memory, out-of-memory kills |
| 04-10 | **Proposed (P46, waiting for the owner):** what does the operating system do when your code reads a file or a socket? | One `readFile` and one socket read followed down through the system calls: user mode to kernel mode, file descriptors, the page cache, `fsync` and why a write is not on disk until it is flushed (Model) | System calls, file descriptors, buffering, durability |

## Module 5 — Identity and security

**Purpose:** proving who someone is, deciding what they may do, and the
attacks every developer must stop.

| Id | Question | You see | Interview |
|---|---|---|---|
| 05-01 | How should a password be stored? | Plain, hashed, salted and slow-hashed; a leaked table attacked each way (Model) | Hashing vs encryption, salts, bcrypt/argon2 |
| 05-02 | Session or token? | A session cookie vs a JWT: what each carries, logout, theft (Live) | Sessions vs JWT, stateless auth |
| 05-03 | What is inside a JWT, and what does its signature prove? | A token taken apart, changed, and rejected (Live) | JWT structure, signing vs encryption |
| 05-04 | How does "Sign in with Google" work without giving the site your password? | The OAuth authorisation-code flow with PKCE, every redirect, and NexoraGuru's own desktop-app hand-off as a real case (Live and Recorded) | OAuth 2, OIDC, PKCE, state |
| 05-05 | Authentication or authorisation? | Roles and permissions checked per request, a missing check exploited (Live) | AuthN vs AuthZ, IDOR |
| 05-06 | How can another site make you do things? | A CSRF attack from a really separate site (our GitHub Pages page) on a practice bank, then SameSite and tokens stopping it (Live, two sites) | CSRF |
| 05-07 | How can a comment steal your account? | Stored XSS on a practice board, then escaping and CSP stopping it (Live) | XSS, CSP |
| 05-08 | How can a search box delete a table? | SQL injection on a practice shop, then parameters stopping it (Live) | SQL injection |
| 05-09 | Where do secrets go? | Keys in code vs environment vs a vault, a key leaked in a repository (Model) | Secret management |
| 05-10 | What does the law ask of your app's data? | One sign-up followed through: what is collected, why, where it is kept, who can see it, how a user deletes it; India's Digital Personal Data Protection Act and its rules on consent and children, cited (Model) | Privacy by design, data minimisation |

## Module 6 — Data

**Purpose:** how data is stored, found, changed safely, and kept correct when
many people change it at once.

| Id | Question | You see | Interview |
|---|---|---|---|
| 06-01 | What does a database do with a query? | A query parsed, planned and executed, rows flowing (Live, real Postgres) | Query lifecycle |
| 06-02 | Why is finding one row in a million fast? | A full scan vs a B+tree index walk, pages read counted (Model, checked against Postgres) | Indexes, B-trees |
| 06-03 | Why didn't my index help? | Plans that skip an index: functions, low selectivity, column order (Live and Model) | Composite indexes, selectivity |
| 06-04 | How does a database join two tables? | Nested loop, hash and merge joins on the same data (Model, plans checked against Postgres) | Join algorithms, EXPLAIN |
| 06-05 | What does a transaction promise? | A transfer crashing halfway, with and without a transaction; the write-ahead log replaying (Model) | ACID, WAL |
| 06-06 | What can go wrong when two people change the same row? | Two transactions racing: lost update, dirty, non-repeatable and phantom reads (Model, the only engine that can show this live) | Isolation levels, anomalies |
| 06-07 | How does Postgres let readers and writers not block each other? | Row versions (MVCC), snapshots, cleanup (Model) | MVCC, vacuum |
| 06-08 | Why is my page making 101 queries? | The N+1 problem in an API, then a join and batching (Live) | N+1, ORMs |
| 06-09 | How do you change a table without downtime? | A migration, a lock, and a safe multi-step change (Model) | Migrations, schema changes |
| 06-10 | When is SQL the wrong choice? | The same data as rows, documents and key-value, with the queries each makes easy or hard (Model) | SQL vs NoSQL, CAP basics |
| 06-11 | How does search find a word in a billion documents? | An inverted index built from a handful of documents, a query walked through it, ranking by how rare and how frequent each word is (Model, NexoraDB) | Inverted index, full-text search |
| 06-12 | Why are analytics databases built differently? | The same table stored by rows and by columns; one report reading every row vs only the columns it needs, and compression on a column (Model, NexoraDB) | OLTP vs OLAP, columnar storage |
| 06-13 | **Proposed (P46, waiting for the owner):** how should data be split into tables? | One wide table with repeated data; an update that changes one copy and not the other; keys and functional dependencies drawn as arrows; the table split into normal forms and the same update made safe; then when to denormalise on purpose (Model, NexoraDB) | Keys, normalisation, update anomalies, denormalisation |

## Module 7 — Speed and scale

**Purpose:** what changes when many people use a system, and the trade-off
behind every fix.

| Id | Question | You see | Interview |
|---|---|---|---|
| 07-01 | Where can an answer be cached? | Browser, CDN, server and database caches along the path, hits and misses (Model) | Caching layers |
| 07-02 | How do you keep a cache from lying? | TTL, invalidation, cache-aside vs write-through, a stale read (Model) | Cache strategies, invalidation |
| 07-03 | What does a load balancer decide? | Round robin vs least connections vs hashing, a server dying (Model) | Load balancing |
| 07-04 | Why put a queue between two services? | A spike absorbed by a queue, workers, retries and a dead-letter queue (Model) | Message queues, async processing |
| 07-05 | How do you read faster without one database melting? | Replicas, replication lag, a read that misses its own write (Model) | Replication, read-your-writes |
| 07-06 | What if the data no longer fits one machine? | Sharding by key, a hot shard, resharding (Model) | Sharding, partitioning |
| 07-07 | What happens when everything is slow at once? | Timeouts, retries piling up, circuit breakers and back-pressure (Model) | Cascading failure, circuit breakers |

## Module 8 — Inside the browser

**Purpose:** what the browser does with the bytes it receives.

| Id | Question | You see | Interview |
|---|---|---|---|
| 08-01 | How do bytes become pixels? | Parsing, DOM, CSSOM, layout, paint and compositing for a small page (Model, checked against the real browser) | Rendering pipeline, reflow vs repaint |
| 08-02 | In what order does JavaScript really run? | The call stack, task queue and microtask queue for real code (Live, our runtime) | Event loop, microtasks vs macrotasks |
| 08-03 | What do async and await actually do? | Promises suspended and resumed, step by step (Live) | Promises, async/await |
| 08-04 | Why does a framework redraw what it redraws? | A component tree, state changes, what re-renders and why (Live) | Virtual DOM, reconciliation, re-renders |
| 08-05 | Server or browser: who should build the page? | Client rendering vs server rendering vs static, timelines compared (Model) | CSR vs SSR vs SSG, hydration |
| 08-06 | Where can a website keep data on your device? | Cookies, localStorage, IndexedDB, Cache Storage, limits and eviction (Live) | Web storage |
| 08-07 | How do hundreds of source files become a few files the browser loads? | The Project map of a small app, then bundling: following imports, splitting into chunks, loading a chunk only when it is needed (Model, checked against a real build) | Bundlers, code splitting, tree shaking |
| 08-08 | Who can't use your page, and how do you fix it? | A real page in a sandboxed frame: read aloud from the names and roles the browser computes for it, used with the keyboard only, at large text and with low vision; each barrier found by its WCAG rule and fixed (Live; tools chosen in P21, `TECH.md` §6) | Accessibility, WCAG, semantic HTML |

## Module 9 — Shipping software

**Purpose:** how code goes from a laptop to millions of people safely, and
how failures are found.

| Id | Question | You see | Interview |
|---|---|---|---|
| 09-01 | What does Git actually store? | Blobs, trees, commits and branches as a growing graph (Live, our Git model) | Git internals |
| 09-02 | What happens in a merge conflict? | Two branches changing the same line, merge vs rebase (Live) | Merge vs rebase |
| 09-03 | What does CI check before anything ships? | A pipeline running tests and builds on a change, failing and passing (Model, with NexoraGuru's real pipeline) | CI/CD |
| 09-04 | What is a container, really? | Image layers, a process with its own view of the system (Model) | Containers vs VMs, Docker |
| 09-05 | How do you deploy without downtime? | Rolling, blue-green and canary releases, a bad version rolled back (Model) | Deployment strategies |
| 09-06 | How do you know what a running system is doing? | Logs, metrics and traces for one slow request (Live) | Observability |
| 09-07 | Something is broken at 2 a.m. Where do you start? | An incident case: symptoms, graphs, logs, the cause, the fix, the test that guards it (Model, built from NexoraGuru's real incidents) | Debugging, incident response |
| 09-08 | What is "the cloud" actually renting you? | VMs, managed databases, object storage and serverless functions; what each costs and when it scales (Model) | IaaS vs PaaS vs serverless, cold starts |
| 09-09 | Who restarts your server when it crashes at night? | An orchestrator scheduling containers, health checks, restarts and scaling (Model) | Kubernetes basics, health checks, autoscaling |
| 09-10 | How reliable is reliable enough? | A service's real success rate over a month against its target; the error budget spent by an outage; what the team does when it runs out (Model, sim) | SLIs, SLOs, error budgets |
| 09-11 | How do teams change software safely together? | One change through code review, a feature flag that turns it on for 1% of users, then everyone, then off again when it misbehaves (Live, the Git model and the Sandbox) | Code review, feature flags, trunk-based development |
| 09-12 | **Proposed (P46, waiting for the owner):** who answers for what your software does? | A project's dependencies checked for their licences (MIT, GPL and others) and what each lets you do; three short real cases (a data leak, an inaccessible form, a costly always-on server) weighed with a professional code of ethics (Live, the Sandbox) | Licences, professional ethics, responsibility, sustainability |

## Module 10 — Apps on devices

**Purpose:** what changes when software runs as an app on a phone or
computer.

| Id | Question | You see | Interview |
|---|---|---|---|
| 10-01 | What is an app's life on a phone? | Start, foreground, background, killed, restored (Model) | App lifecycle |
| 10-02 | How does an app work offline? | Local storage, a queue of changes, syncing and conflicts (Live) | Offline-first, sync |
| 10-03 | How does an app update itself safely? | Signed updates and NexoraGuru's own desktop updater as the case (Model and Recorded) | Updates, code signing |
| 10-04 | Web, native or cross-platform? | The same app as a web page, a desktop app and a phone app, what each layer does (Model) | Native vs cross-platform vs web |
| 10-05 | How does a notification reach a closed app? | Push services, tokens and delivery (Model) | Push notifications |

## Module 11 — Designing real systems

**Purpose:** put it all together, and defend every decision under load and
failure.

Each capstone is run in the **chaos lab**: the learner designs, then the lab
sends real load patterns and failures and reports what broke.

| Id | Design | What is tested |
|---|---|---|
| 11-00 | How do you design any system? The method, step by step, on one small example, in the Design Studio (`FEATURES.md` B18) | The eight steps, the numbers, writing decisions down, running and reviewing a design |
| 11-01 | A URL shortener | IDs, storage, caching, redirects at scale |
| 11-02 | A chat app | Real-time delivery, ordering, offline users |
| 11-03 | A news feed | Fan-out on write vs read, ranking, caches |
| 11-04 | An online judge (NexoraGuru's own) | Queues, isolation of untrusted code, fairness |
| 11-05 | A payment flow | Idempotency, consistency, failure recovery |
| 11-06 | A video platform | Uploads, processing pipelines, CDN delivery |
| 11-07 | Your own design: anything you choose, through the whole method, run, reviewed and defended; then taken to Module 14 if you want to build it | The whole method without help; defending trade-offs |

## Module 16 — Distributed systems (studied after Module 11)

**Purpose:** why many machines working together fail in ways one machine
never does, and the ideas that tame it. Every lesson runs on the simulator
(`ENGINES.md` §6) and feeds the Design Studio (`FEATURES.md` B18). Studied
right after Module 11; numbered 16 so that no existing id changes.

| Id | Question | You see | Interview |
|---|---|---|---|
| 16-01 | Why is "it worked on one machine" not enough? | One request across three machines: a slow reply that looks exactly like a dead machine, and a retry that does the work twice (Model, sim) | Partial failure, timeouts |
| 16-02 | How do copies of data stay in step? | A leader and two followers, writes flowing to each, a follower falling behind and catching up (Model, sim) | Replication, leader-follower, lag |
| 16-03 | What does "consistent" actually promise? | The same reads under strong, read-your-writes and eventual consistency, side by side, with the moment each one shows old data (Model, sim) | Consistency models |
| 16-04 | What does CAP really say, and what does it leave out? | A network split: one side refuses writes, the other accepts them and must reconcile later; then the latency cost when there is no split (Model, sim) | CAP, PACELC |
| 16-05 | How do machines agree on one leader? | Raft electing a leader, a leader crashing, a new term, the log copied and committed (Model, sim's Raft) | Consensus, Raft, quorums |
| 16-06 | Why can't you trust a machine's clock? | Clocks drifting apart, two events in the wrong order by timestamp, then ordered correctly with logical clocks (Model, sim) | Clock skew, Lamport and vector clocks |
| 16-07 | How do you keep a payment consistent across services? | One order across three services with two-phase commit, then as a saga with undo steps; what each does when one service fails halfway (Model, sim) | Two-phase commit, sagas |
| 16-08 | Why is "exactly once" so hard? | A message delivered twice, lost once, then made safe with an idempotency key and de-duplication (Model, sim) | Delivery guarantees, idempotent consumers |
| 16-09 | What is an event log, and why does everyone use one? | Every change written to one ordered log; several services reading it at their own pace; a new service rebuilt by replaying it (Model, sim) | Event logs, streaming, event sourcing |

## Module 12 — Building with AI

**Purpose:** use AI to build software well: specify precisely, verify with
evidence, and never ship what you can't explain. The full lesson table and
the AI workbench are in `FEATURES.md`, Part C. Every earlier lesson also
has its own **AI check** step (`LESSON-SPEC.md`, §2).

| Id | Question |
|---|---|
| 12-01 | What is a language model actually doing when it writes code? |
| 12-02 | Why does AI sound sure when it is wrong? |
| 12-03 | What does the model know about your project? |
| 12-04 | How do you write a specification AI can't misread? |
| 12-05 | How do you split a big job for AI? |
| 12-06 | How do you review code you didn't write? |
| 12-07 | Tests first: how do you make AI prove its work? |
| 12-08 | What new security risks does AI bring? |
| 12-09 | AI agents: what happens when AI runs commands itself? |
| 12-10 | When should you not use AI? |

## Module 13 — Designing and testing code

**Purpose:** design code that is easy to change and prove it works: the
low-level design and machine-coding rounds that many Indian product companies
use to filter candidates, and the testing every job needs.

Every lesson uses the **change request** (`FEATURES.md`, B11): after the
learner's design works, the lab adds a new requirement, and the Project map
shows how many files and lines the change touches. Every lesson is taught in
the **code design view** (`FEATURES.md` B19): the classes drawn from the
code, then alive while it runs. Lesson code is TypeScript, run live; the same
design in Java is shown beside it, because many Indian interviews use Java.

| Id | Question | You see | Interview |
|---|---|---|---|
| 13-00 | How do you approach any low-level design problem? | One small problem taken through the method in the code design view: the things and their jobs, how they relate, the interfaces between them, the states they can be in, what may run at the same time, what will change later, and the tests that prove it (Live) | The LLD answering method, explaining a class diagram |
| 13-01 | What makes code easy or hard to change? | The same feature built two ways, then a change request; the Project map counts what each must touch (Live) | Coupling and cohesion, separation of concerns |
| 13-02 | What do classes and objects really buy you? | Data and behaviour together vs apart; objects in memory and their links (Live, jsrun) | OOP pillars: encapsulation, abstraction, inheritance, polymorphism |
| 13-03 | Why do people keep saying SOLID? | Each principle broken, the change request that hurts because of it, then fixed (Live) | SOLID with real reasons |
| 13-04 | When is a design pattern the answer, and when is it noise? | Strategy, Observer, Factory, Builder, Singleton on real cases; the same problem with and without each (Live) | Common patterns, overuse |
| 13-05 | How do you turn a problem statement into classes and tables? | A requirements list becoming entities, relations, a class diagram and a schema, step by step (Live) | Class diagrams, schema design, entities |
| 13-06 | How do you finish a working app in 90 minutes? | A machine-coding problem (a parking lot) built in stages: core model, commands, edge cases, a change request, all running in the Sandbox (Live) | The machine-coding round |
| 13-07 | What can go wrong when two threads share an object? | A race on a shared counter, then locks, atomic operations and their costs (Live, jsrun with simulated threads) | Thread safety, locks, deadlock |
| 13-08 | What should you test, and how? | Unit, integration and end-to-end tests on the shop; what each catches and misses; the test pyramid (Live) | Testing levels, test pyramid |
| 13-09 | What is a mock, and when does it lie to you? | A test passing with a mock while the real service fails (Live) | Mocks, stubs, fakes |
| 13-10 | Why does a test pass on your laptop and fail in CI? | Flaky tests from time, order and shared state, each made visible and fixed (Live) | Flaky tests, test isolation |
| 13-11 | You're given someone else's codebase and one hour. Where do you start? | The codebase challenge (`FEATURES.md`, C4): read the map, find the bug, add the feature, with an AI assistant available (Live) | The 2026 "existing codebase with AI" round |

## Module 14 — Build anything: from an idea to a running product

**Purpose:** build a real product end to end, by hand or with AI, judged by
the same checks either way (`FEATURES.md`, Part E). The learner's own
product grows through the module and ends on the internet.

| Id | Question | You see | Interview |
|---|---|---|---|
| 14-01 | How do you turn an idea into something buildable? | An idea becoming a spec: users, what they can do, what must never happen, acceptance tests (Live) | Requirements, user stories |
| 14-02 | What data and API does the spec need? | The spec becoming tables and endpoints, checked against each requirement (Live, NexoraDB and the Sandbox) | Data modelling, API design |
| 14-03 | Which tools should you build with? | The same feature in two stacks; what changes and what doesn't (Live) | Choosing a stack |
| 14-04 | Build the server, by hand or with AI | The server built step by step either way, the hidden checks running (Live) | Backend structure |
| 14-05 | Build the pages, by hand or with AI | Screens from the spec in the App preview, talking to the server; state, forms, errors (Live) | Frontend structure, state |
| 14-06 | Is it safe? | The security checklist run on the product; a planted AI-style flaw found and fixed (Live) | OWASP basics in practice |
| 14-07 | Will it still work tomorrow? | Tests guarding the spec; a change that breaks one (Live) | Testing strategy |
| 14-08 | How do you put it on the internet for free? | Export, then deploy to a free host; what each free plan allows and forbids (Live, the learner's own deployment) | Deployment, hosting choices |
| 14-09 | It's live. How do you know it works? | Logs, errors and uptime for the learner's product; a real bug found from them (Live) | Monitoring, debugging in production |
| 14-10 | Users want a change. Now what? | A change request on the learner's own product, planned with the Project map (Live) | Maintaining software |
| 14-11 | Can it be an app too? | The same product as an installable web app and a desktop app; NexoraGuru's desktop app as the case (Model) | PWA, packaging |
| 14-12 | Capstone: your product | The learner's product, complete, with its spec, tests and Proof page entry (Live) | "Walk me through something you built" |

---

## Foundations already on NexoraGuru

This course does not repeat theory the site already teaches. Lessons link
to it at the point of need:

- **Operating systems** (processes, threads, scheduling, memory): the OS
  subject in Courses, linked from 04-03, 04-04 and 13-07.
- **Computer networks** (layers, IP, TCP, routing): the CN subject, linked
  from Module 1.
- **Databases** (relational model, normal forms, SQL): the DBMS subject,
  linked from Module 6.
- **Data structures and algorithms**: the DSA course, linked wherever a
  structure appears (B+trees in 06-02, queues in 07-04).

Links use `subjectHref` and the course addresses (`AGENTS.md`), never
hand-written paths.

---

## Running cases used across modules

So the learner meets the same systems again and again, each grows with them:

- **The shop, from first file to large system** (every module from 0 on;
  `FEATURES.md` B20): one small online shop that grows with the course. It
  starts as one file on one machine; each module adds what a real problem
  forced (caching when it got slow, sign-in when it got users, a queue when
  emails slowed checkout, replicas and sharding when it outgrew one database,
  a phone app, monitoring after its first outage). The learner inspects,
  attacks and fixes each version, and can step through its whole history.
- **NexoraGuru itself** (Modules 0, 5, 9, 10): real cases from this site, such
  as its sign-in hand-off, its desktop updater and its CI pipeline.
- **The chat** (Modules 3, 7, 11): from polling to a scaled real-time system.
