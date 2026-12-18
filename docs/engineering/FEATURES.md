# Nexora Engineering — the signature features

What makes this course different from videos, articles and other platforms,
and what keeps it useful for decades. Every feature here is specified enough
to build; each names the engine or part it needs.

## Part A — Built to last 20–30 years

Tools and frameworks change every few years. What lasts is how things work
and why. So:

1. **Principles first, products second.** Lessons teach mechanisms defined by
   standards that change slowly (HTTP, TCP, TLS, SQL, the event loop, Git's
   model, consensus). A framework or product appears only as a case study, in
   an "In depth" section, never as the lesson's subject.
2. **Every fact carries its source and a "last verified" date.** When a
   standard is replaced (as RFC 7231 was by RFC 9110), it is added to
   `content/engineering/superseded.json`, and the checker lists every lesson
   that still cites the old one.
3. **The course checks itself.** Scheduled jobs:
   - re-record the network recordings monthly and open a pull request when a
     protocol's behaviour changes;
   - re-run NexoraDB's tests against the newest Postgres (PGlite) release;
   - check every source link;
   - re-run every lesson end to end in current browsers.
4. **Our own engines, open formats.** Lessons are Markdown and JSON;
   recordings are JSON; engines are ours. No lesson depends on a third-party
   service still existing.
5. **The course learns where it confuses people.** Anonymous, aggregate
   numbers per step (where learners stop, which predictions most people get
   wrong, which questions they ask most in "Ask about this") go to a staff
   page. The steps that confuse most people are rewritten first. No personal
   data leaves the site; numbers are only shown for steps with at least 20
   learners.
6. **"How it evolved" timelines.** For the big topics (HTTP/1.0 → 1.1 → 2 →
   3, passwords → OAuth → passkeys), a timeline shows each version, the
   problem it fixed, and what it left unsolved, so the learner can reason
   about whatever comes next.

## Part B — Features that make understanding smooth

### 1. The Why chain (the signature)

Select **any** event in any view and ask "why did this happen?". The answer
is the chain of causes, from the engine itself, not from an AI:

> The browser asked before resending **because** the request was a POST
> **because** the form's method is POST (line 8) **and** POST is not safe
> (RFC 9110, §9.2.1).

Engines record a `cause` for every event (the earlier event, code line or
rule that produced it). The view walks the chain backwards and shows each link
on screen. Rules are message ids with their source, so the chain is
translated like everything else. **It is always correct, because it is the
engine's own record.**

### 2. Time travel and two worlds

- Every run is recorded. A scrubber moves backwards and forwards through it,
  and every view follows.
- **Two worlds:** run the same thing twice with one difference (before and
  after a fix, two isolation levels, with and without a cache) and see them
  side by side, lined up, with the first point where they differ marked. The
  difference *is* the lesson.

Built on: every engine is deterministic and event-based (`ENGINES.md`).

### 3. What-if knobs

Each lesson exposes the few conditions that matter (network delay, a dropped
response, the isolation level, cache on or off, number of users). Turning a
knob re-runs the same scenario with the same seed, so the only change on
screen is the one the knob caused.

### 4. One event at every altitude

Zoom smoothly between levels: the **system** (services), the **service**
(the request through middleware), the **files** (the Project map, B10), the
**code** (the line), and the **bytes** (the request on the wire). The same event stays selected at every level, so
the learner sees how "Pay" becomes a line of code becomes bytes on a cable.

### 5. Your misconception map

Every prediction records what the learner expected. Wrong predictions map to
named misconceptions (`"idempotent-means-same-response"`). The learner's map
shows which ones they still hold. Review brings back exactly those, as new
scenarios, on the site's spaced-repetition schedule (the same idea as GATE
review).

### 6. X-ray your own code

The learner pastes or writes their own server handler, SQL or async code
into the Sandbox, NexoraDB or jsrun, and every view, the Why chain and the
knobs work on it just as on the lesson's code. SQL outside NexoraDB's subset
is named clearly and can still be run on real Postgres (PGlite), without the
inside views. This turns the course into a
tool they keep using at work.

### 7. Teach it back

After the drill, the learner explains the topic as if to a junior. Guru plays
a curious student and asks follow-up questions where the explanation has a
gap, using the lesson's completeness list (`LESSON-SPEC.md`, §1). It never
gives the answer; it asks the question that exposes the gap.

### 8. Detective cases (incidents)

A system is broken. The learner gets only what an engineer gets: symptoms,
graphs, logs, traces. They form a hypothesis, test it with the views and the
knobs, find the cause, fix it, and write the test that would have caught it.
Built from real incidents, including NexoraGuru's own. Each module ends with
one.

### 9. Living labels

Every view is labelled Live, Recorded or Model (`BLUEPRINT.md`, rule 3), and a
Model view links to the tests that prove it matches the real thing. The
learner always knows what they are looking at.

### 10. The Project map: how files talk to each other

Most learners can read one file but not a project. The Project map
(`ENGINES.md` §8) shows the whole project as a map and lets them watch it
work:

- **The shape:** every file as a box, grouped into layers (pages, routes,
  services, data, shared), with arrows for what imports what. Select a file:
  its job in one line, what it offers to others, and who relies on it.
- **Follow one request across files:** press Pay and watch the request enter
  the route file, call the orders service, which calls the data layer, then
  come back, each hop lit in order with the values that crossed it. Pause on
  any hop and the Code pane opens that file at that line.
- **What breaks if I change this?** Select a file and the map lights every
  file and test that depends on it, directly or indirectly. This is the
  question every code review and every AI change should start with.
- **Two shapes of one project:** the same shop organised two ways (all in one
  file, and split into layers). The same request runs on both; the learner
  sees why the split version is easier to change and test, and what it costs.
- **Your own project:** upload a project folder (or a public repository
  address on GitHub, fetched by our server within the limits of `RISKS.md`
  R24) and get its map, its
  layers and its impact answers. The files are read **in the learner's own
  browser** and never stored on our server; a repository fetched by address
  is passed through, not kept. Nothing from it is sent to an AI unless the
  learner chooses to ask about it, and the page reminds them not to share
  secrets. With AI writing more code, seeing how a
  project fits together is how a person stays in charge of it.

### 11. The change request

Good design shows its worth when requirements change. In design lessons and
capstones, after the learner's solution works, the lab adds a realistic new
requirement ("orders can now be split across two payments"). The Project map
then shows exactly which files, functions and tests the change touches, and a
**change cost** (files and lines touched, tests broken). The learner sees the
value of a design, not just hears it.

Built so far (P44): `footprint(before, after)` in `design/smells.ts` counts
the files, lines, classes and methods a change touched (and which already
existed), and the code design view's Change mode lights them on the classes,
before and after. The tests broken are counted by the lab that runs them.

### 12. Honest about what others already do

Interactive system-design simulators already exist (for example Vetora,
systemdesignsimulator.org, SyDe, and open-source projects on GitHub), and
pages that show a browser's TLS fingerprint exist too (BrowserLeaks,
tls.peet.ws). We do
not claim the chaos lab is new in itself. What is ours: the same code runs
from the lesson to the simulation; every event has its Why chain; every run
replays exactly and can be compared with another (two worlds); and what the
learner predicted, explained and fixed becomes their record. Our own
features are checked against the field once a year (`RISKS.md`, R20).

**Searched again for B20 (phase P46, 2026-12-09).** One system growing
across a course is not new:
- the open-source System Design Interactive lab has a "System Evolution"
  mode (one system across eight stages, each component appearing because
  the last stage failed) and a "Compare Mode" (four side-by-side designs);
- Box by Box grows one Instagram-like app from one server to millions of
  users across its lessons;
- learn-system-design has an "Evolutions" track (one system, one bottleneck
  at a time).

Deterministic replay of a simulated design exists too: Breakscale runs the
same seed and topology identically, every fault can be undone, and a pinned
run can be compared with the current one.

What we did not find anywhere: one system whose real code runs in every
version (the same code the lessons walk through), where the learner can
rewind to a turning point, take another path and watch both paths run side
by side. Sources: https://github.com/mariusciurea/system-design-learning-platform,
https://github.com/sujalsoni26/box-by-box-system-design,
https://github.com/vibhu-0511/learn-system-design,
https://github.com/xevrion/breakscale (each project's README, read
2026-12-09).

### 13. Your own connection, live

Instead of showing someone else's recorded connection, the course shows the
learner **their own**, as it happens:

- **Timings:** the browser's Resource Timing API gives the real DNS, TCP,
  TLS, waiting and download times of the learner's own requests to our lab
  (which sends `Timing-Allow-Origin`, so the browser exposes them).
- **DNS, step by step:** when the learner asks to look up a name, our lab
  server resolves it **live, iteratively**: it asks a root server, then the
  top-level-domain server, then the domain's own server, and streams every
  real question and answer back, with timings. The learner's address is never
  sent to anyone else; our server does the asking.
- **Their browser's TLS hello:** a lab address terminates TLS in our own
  code, reads the first message the learner's browser sent (its TLS versions,
  cipher suites, key-share groups, ALPN protocols, server name) and shows it,
  field by field, with what each means. Shown only to that learner, never
  stored.
- **What was negotiated:** the TLS and HTTP versions actually used.
- **A fresh connection on request.** Browsers reuse connections and
  remember DNS answers, so a returning visitor's timings often show 0 ms for
  DNS and connecting. The panel explains that (it is a lesson in itself), and
  offers "Make a fresh connection": a request to a never-used address
  (`<random>.probe.nexoraguru.in`, served by a wildcard certificate), which
  forces a real new DNS lookup, TCP connection and TLS handshake every time.
- **What if, on your own request:** the learner's real request is world A;
  the model shows world B with one change (an empty DNS cache, the server in
  another continent, HTTP/1.1 instead of HTTP/2, 2% packet loss), side by
  side (B2). Personal, real, and impossible to fake with a video.
- **In the desktop app** the page comes from the app's own local bridge, so
  the panel measures a direct request from the app's window to the lab
  instead, and says so.

Recorded traffic is kept only for what a browser and our server can't see
(the raw bytes of a full packet capture), labelled as such (`ENGINES.md` §4;
`RISKS.md` R25).

### 14. X-ray any website

The learner types any public web address. Our lab makes one ordinary request
to it, the way a browser would, and shows what came back, live: every
redirect and why, the certificate chain and who signed it, the TLS and HTTP
versions, every response header explained (caching, cookies and their
flags, security headers such as HSTS and Content-Security-Policy, what is
missing and why that matters), and the timings from our server. A shareable
"X-ray of example.com" link opens live. It turns the course's ideas into
something the learner can point at any site they use every day. Limits in
`RISKS.md` R35.

### 15. Be the system

The learner plays one part of the system while the rest runs for real: the
server (choose the status, headers and body; the Nexora Browser reacts as a
real browser would), the DNS resolver, the load balancer, the database
deciding which transaction waits. Role-play has strong evidence for
protocols (`IDEAS.md` N1). Built in phase P40 (`client/src/engineering/roles/`):
the server, the balancer, the DNS server and the database's scheduler; a
lesson step plays the server with `be-the-system` and `play: 'server'`.

### 16. Famous incidents, recreated

Publicly documented outages rebuilt as runnable detective cases, in our own
words and simulation, facts cited from the companies' own reports, told
blamelessly (`IDEAS.md` N2, `RISKS.md` R40).

### 17. Your next best step

After each lesson, one suggested next step (a misconception to review, a gap
to fill, or the next lesson), from an interpretable model of what the
learner knows, always saying why (`IDEAS.md` N3). Built in phase P41.

### 18. The Design Studio: design anything, then run it

Where the whole course comes together: anyone can design **any** system with
one guided method, run it under real traffic and failures, read a review of
its weak points, and turn it into a design document or a real product. Built
in phase P43; Module 11 is taught in it (lessons 11-00 and 11-07), and it
stays open to every learner for good.

**The method** (the steps most system design guides share, in our own words
and order; `RISKS.md` R43): (1) what the system must do and must never do;
(2) the numbers: users, requests per second, data size, growth; (3) the API;
(4) the data model and how it is split; (5) the architecture; (6) deep dives
into the two or three hardest parts; (7) what happens when each part fails;
(8) the trade-offs, each decision with its reason and the alternatives
rejected. Each step is a card that links the lessons it uses ("a cache here?
lesson 07-03") and shows a worked example from Module 11.

**Building blocks that behave like the real ones**: clients, DNS, CDN, load
balancer, servers, cache, database with replicas, queue, object storage and
links. Each is a part of the simulator (`ENGINES.md` §6); its default
numbers are **ranges with a cited source**, shown in its panel.

**Run it end to end**: steady traffic, a daily curve or a spike; failures
(a server killed, a slow database, a network split, a cache emptied);
retries and timeouts as settings. The views show where requests go, where
they queue, what broke first, p50/p95/p99, errors and an estimated cost.

**The design review**: rules that flag single points of failure, missing
timeouts, retries without back-off, hot keys, unbounded queues, writes beyond
what one database can take, payments without idempotency and more. Each rule
names the lesson that explains it and how to fix it. Fix, run again, compare
the two runs side by side (two worlds, `FEATURES.md` B2).

**Everything visible, no code** (`VISUALS.md` §7): blocks are designed
illustrations that show their insides and live state; traffic flows along
the links; what broke first lights up on the canvas; zoom from the whole
system into any block's insides.

**Out of the Studio**: a design document in our own outline, and a hand-off
that becomes the starting spec of the learner's own product in Module 14.
Designs replay exactly, so they can go on the Proof page.

**Honest about others** (`FEATURES.md` B12): browser system design
simulators already exist (for example paperdraw.dev, Breakscale,
systemdesignsimulator.in, SyDe and GraphFlow, all launched 2025–26). We copy
none of them. What is ours: the method linked to lessons that explain every
block, numbers with sources, a simulator checked against queueing theory
(`ENGINES.md` §6), the review rules, exact replays, translation, and the path
from a design to a running product.

**As built (P43, 2026-12).** `/engineering-design` (staff only until P30),
code in `client/src/engineering/studio/` (its README says how a design
becomes a sim run and where the model is simpler), the canvas in
`views/studio/StudioView.tsx`, the page in `pages/engineering/design/`.
- Ten blocks (users, DNS, CDN, load balancer, server, cache, database, read
  replica, queue, object storage) with 43 settings in `blocks.json`, each
  with its default, range, unit and one of 32 cited sources; the panel shows
  the source beside every number.
- The canvas is Nexora Motion's system kind, laid out by ELK in a worker,
  with each block's state per moment of the run and traffic drawn as dots
  moving along the links (denser for a higher rate, red where requests are
  turned away); on a phone it runs top to bottom.
- Guided first: a small design with six steps that point at one thing each.
- Run: steady, daily or spike traffic; kill, slow, cut off, empty a cache;
  p50/p95/p99, errors, goodput, what broke first, cost, Little's law, and
  the run before beside it.
- The review: 15 rules, each naming its lesson and source.
- Export: the design document (Markdown), the Module 14 starting spec
  (JSON) and the design itself (canonical JSON, so it replays exactly).
- Seven reference designs (11-00 and the six Module 11 systems) pass the
  review with their own run.

**Sources:**
- System design interview frameworks (the common steps):
  https://interviewing.io/guides/system-design-interview/part-three,
  https://algomaster.io/learn/system-design-interviews/answering-framework
- Existing simulators: https://paperdraw.dev/,
  https://themenonlab.blog/blog/breakscale-system-design-simulator-distributed-systems,
  https://www.systemdesignsimulator.in/, https://syde.cc/
- Little's law and M/M/c checks against simulation:
  https://asimpy.readthedocs.io/en/latest/tutorial/13_littles/,
  https://metricgate.com/blogs/queueing-theory-mm1-mmc-models/

### 19. The code design view: low-level design made visible

What the Design Studio (B18) does for whole systems, this does for the code
inside one part of them. Built in phase P44; Module 13 is taught in it.

- **Drawn from the real code:** classes, interfaces, fields and methods, and
  how they relate (extends, implements, has, uses), each linked to its line.
  Never drawn by hand, so it can't disagree with the code.
- **Alive while it runs:** objects appear beside their class with their
  field values changing; each method call travels from caller to callee and
  back; a sequence diagram writes itself line by line as the program runs.
- **Threads as lanes:** two threads touching the same object at once light
  up as a race, step by step (lesson 13-07).
- **Design checks:** a class doing too many jobs, dependency cycles, a class
  everything depends on that keeps changing, a subclass breaking its
  parent's promise, long chains through other objects; each names the lesson
  that explains it.
- **The change request, visible** (B11): a new requirement lights up every
  class, method and line it touches, so a good design is seen to touch less.
- **One zoom from top to bottom:** a system in the Design Studio → one
  service → its classes in this view → one method → its line in the Code
  pane → that line running in jsrun. HLD, LLD and code become one picture.
- **Languages** (`RISKS.md` R45): lessons run live in TypeScript (types
  stripped before jsrun runs them); a Java version of the same design is
  shown beside it, and learners' Java, C++ and Python projects are drawn
  from their code (not run).

**As built (P44, 2026-12).** Reading in `engines/map/core/design.ts`
(`ProjectMap.design()`, six languages), the live record in
`design/live.ts` from jsrun 1.2.0's `obj.create`, `obj.field`,
`call.enter`/`call.exit` (with `obj` and `from`) and `thread.switch`, the
checks and the change footprint in `design/smells.ts`, the views in
`views/CodeDesignView.tsx` and `views/SequenceView.tsx` (Nexora Motion's
`classes` kind: class cards, object cards, UML ends). Seen at
`/engineering-gallery?section=design`.
- Three modes: Classes (ELK lays out the cards; a check lights what it
  names, with why, how to fix, where and its lesson), Running (up to three
  objects per class appear beside it with their field values; the latest call
  is an arrow between object cards; a lost update is marked on the field and
  said in words), Change (the footprint before and after, the files, classes,
  methods and lines a requirement touched, so the split design visibly
  touches less).
- Threads: `import { spawn, join, Lock } from 'nexora:threads'`; threads take
  turns between statements, drawn from the run's seed, so a race lands on the
  same step every time.
- Five checks: too many jobs (LCOM4-style groups, 13-03), a dependency cycle
  (Tarjan, 13-01), a hub that keeps changing (fan-in × churn, 13-01), a
  subclass breaking its parent's promise (Liskov, 13-03), a long chain
  through other objects (Demeter, 13-01).
- The zoom from the Design Studio: a server block carries its own code
  (`Block.code`, at most 40 files and 200 KB) and opens it as its classes
  ("See its classes" in the part's settings).

### 20. The shop's life story: one system, the whole course

Most courses teach each idea on a new toy example, so learners never see why
real systems end up shaped the way they are. Here one shop grows from the
first module to the last, and every change is forced by a problem the
learner watches happen.

- **A version per module**, each a complete, running system: v0 one file
  (Module 0), then HTTPS and a domain (1), correct HTTP and caching headers
  (2), a real API with idempotent payments (3), many users at once (4),
  sign-in and the attacks it must survive (5), a real database with indexes
  and transactions (6), a cache, a load balancer and a queue (7), a fast
  front end (8), CI, containers and monitoring (9), a phone app (10), the
  full design defended under failure (11), replicas, consensus and an event
  log (16), features built with AI (12), its code redesigned for change
  (13); and in Module 14 the learner builds their own product the same way.
- **Why each change happened:** every version opens with the incident that
  forced it (a slow sale, a leaked password, a lost order), shown running in
  the previous version, so the learner sees the problem before the fix.
- **Accessible like every view:** the timeline reads as a list of versions
  with what changed and why, by keyboard and screen reader (`UX.md` §5).
- **The timeline view:** step through the versions; the Design Studio
  (B18) shows the architecture changing, the code design view (B19) the
  classes, the Project map (B10) the files, and the diff between any two
  versions in each.
- **Rewind and choose differently:** at each turning point the learner can
  take another path (a bigger server instead of a cache, say) and watch the
  consequences in the chaos lab, beside the path the course took.

Every version is a set of lesson files built with the module that introduces
it, and checked by the same gates. One system growing through a course, and
simulated designs that replay and compare, already exist elsewhere (P46's
search, `FEATURES.md` B12), so the course never claims either is new. What
is ours is the combination: the real code of every version runs, and the
learner can rewind to any turning point, take another path and compare both
running.

## Part C — Building with AI, correctly

Most code is now written with AI, and most people hand the whole job to it.
AI is fast and often right, and also confidently wrong in ways that look
right. The skill that matters is **directing AI and verifying its work**.
This course teaches that skill everywhere, not in one corner.

### The principle taught throughout

**You own the result. AI drafts; you specify, check and decide.** The loop:

1. **Understand** the problem yourself first (this course).
2. **Specify** precisely: inputs, outputs, edge cases, constraints, what
   must never happen.
3. **Generate** with AI.
4. **Verify** with evidence: run it, test it, read it, watch it in the views.
5. **Fix and decide.** Never ship what you can't explain.

### 1. The AI check, in every lesson

A step in every lesson (`LESSON-SPEC.md`, §2): an AI-written answer or piece
of code about the lesson's topic, containing a real, typical mistake (a POST
handler without an idempotency key, a CORS setting that allows every site,
an index on the wrong column). The learner finds the mistake, and the
lesson's engine **proves** it by running the AI's version in the views.

- Examples are generated with free models, kept only when the mistake is
  real and typical, and verified by a person. They are labelled "written by
  an AI model".
- The lesson then shows the corrected version and the prompt that would have
  avoided the mistake.

### 2. The AI workbench

The learner asks a free AI model (through the site, Admin → AI models, free
providers only) to build or change something in the Sandbox. The workbench
then:

- uses a **fair daily share** of the free AI providers per learner (as voice
  recognition does), and says plainly when today's share or the providers'
  free limits are used up, rather than switching to anything paid;
- runs **hidden checks** written for that task (behaviour, edge cases,
  security, speed);
- shows, in the views, what the AI's code actually does;
- scores **the learner's process**, not the AI's output: how precise the
  specification was, what they checked, which faults they caught before
  running the hidden checks.

The learner improves the specification and the review, and sees the result
improve. This teaches the real skill: spec, generate, verify, fix.

### 3. Module 12 — Building with AI

A full module (in `CURRICULUM.md`), with the same standard as every other:

| Id | Question | You see |
|---|---|---|
| 12-01 | What is a language model actually doing when it writes code? | Text becoming tokens, the next token chosen from probabilities, why the same prompt can give different answers (Model) |
| 12-02 | Why does AI sound sure when it is wrong? | Confident answers with invented functions and outdated facts, and how to catch each kind (Live, workbench) |
| 12-03 | What does the model know about your project? | The context window filling: what fits, what is cut, what it never saw (Model) |
| 12-04 | How do you write a specification AI can't misread? | The same task with a vague and a precise spec, outputs compared by the hidden checks (Live, workbench) |
| 12-05 | How do you split a big job for AI? | A feature broken into steps, each specified and verified before the next (Live, workbench) |
| 12-06 | How do you review code you didn't write? | A review checklist applied to AI code: behaviour, edge cases, security, speed, readability (Live) |
| 12-07 | Tests first: how do you make AI prove its work? | Writing the tests before asking for the code; the AI's code failing, then passing (Live) |
| 12-08 | What new security risks does AI bring? | Prompt injection through a web page or file, leaked secrets in prompts, invented packages that attackers register (Model) |
| 12-09 | AI agents: what happens when AI runs commands itself? | An agent's steps and tool calls shown; where to put limits and approvals (Model, using Hive as a real case) |
| 12-10 | When should you not use AI? | Cases where it costs more than it saves: security-critical code, unfamiliar systems you can't verify, licensing questions (Model) |

### 4. The codebase challenge

A 2026 interview format hands the candidate an unfamiliar multi-file
codebase and an AI assistant, and asks them to read it, fix a bug, add a
feature and speed something up. The codebase challenge is that, as practice:

- a realistic project (several layers, tests, a known bug, a slow path) opens
  with its Project map;
- the learner may use the AI workbench; every action is recorded;
- scoring rewards **understanding first** (did they find the right files from
  the map before asking AI to change them?), **verification** (did they run
  the tests and read the diff?), and the result (hidden checks).

Each challenge ends with a replay of the learner's own session next to a
model session, step by step.

### 5. Rules for AI inside this course

- AI never replaces a lesson's text, view or check. The lesson is complete
  without it.
- AI answers about the state on screen ("Ask about this") and never gives a
  check's answer (the Leak Guard).
- Only free providers. AI-written material is labelled.
- AI output is never used as training data for our own models
  (`docs/voice/TRAINING.md`).

## Part E — Build anything, from scratch, with or without AI

Building a website or an app is now "one chat away", and many people do it
with prompts alone. That gets a demo; it doesn't get a product that is
correct, safe and maintainable, and it leaves the builder unable to fix what
breaks. Studies of AI-written code back this up: in Veracode's 2025 tests of
over 100 models, the model chose an insecure way of writing the code in about
45% of tasks, and failed to prevent cross-site scripting in 86% of the
relevant ones. The Build track teaches the learner to build a real product
end to end **either way**, and to own the result.

**Two paths, one standard.** Every step of the build can be done:

- **By hand:** guided steps, starter files, the views showing what the code
  does.
- **With AI:** the learner writes the spec and the prompt, the AI drafts,
  and the learner verifies with the Project map, the views, the tests and the
  security checklist before accepting anything.

**The same hidden checks judge both paths**, so neither is a shortcut. A
learner can switch path at any step.

**The method taught** (current practice, often called spec-driven
development): a written spec per feature; tests as its acceptance criteria;
generate or write the code; run the deterministic checks (tests, types,
lint, security scan) as the final safety net; review the diff; only then
accept. The security checklist names the failures AI makes most (escaping
output, parameterised queries, secrets, authorisation on every route).

**What the learner builds:** their own product, from an idea to a running
site with a server, a database, sign-in, tests and monitoring, inside the
course's tools (the Sandbox for the server, NexoraDB or real Postgres for
data, the App preview for the pages, `ENGINES.md` §9), then **exported** as a
normal project and **put on the internet for free** (Module 14, 14-08), with
the free hosts' real limits and terms explained honestly (for example, some
free plans forbid commercial use).

**AI tools, honestly:** the course teaches the workflow, which works with any
assistant; inside the course it uses the site's free providers. Paid tools
are named only as facts about the field, never as requirements.

## Part D — Working with the rest of NexoraGuru

The course uses what the site already has, so it feels like one product:

- **Voice** (`AGENTS.md`, Voice and the Action Graph): every lesson control is
  a voice action through `useVoiceAction` ("next step", "previous", "first
  step", "why", "replay", "show the server"; built in P09). Jumping to a named
  event ("go to the redirect") and knobs by voice ("turn the network drop
  on") come with the knobs' own phases. Spoken questions about the stage are
  answered from the engine's record, like Scene Voice, before any AI is used
  ("Ask about this", P09).
- **The virtual teacher** can narrate a lesson's steps on request, using the
  lesson's own text (never inventing).
- **Live rooms**: "Study together" shares one lesson stage in a Live room;
  everyone sees the same step and knobs, and the host drives (later phase;
  the stage state is small and replayable, so this is a state sync, not a
  video).
- **The desktop app**: engines are cached after first use, so lessons work
  offline in the app, except the real-browser steps and AI.
- **Explore and search**: every lesson is listed in Explore and found by the
  site's lesson search.
- **Review**: the misconception review uses the same spaced scheduler as GATE
  review, and shows in the site's review queue.
