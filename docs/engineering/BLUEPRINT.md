# Nexora Engineering — the blueprint

Status: **plan for the owner's approval. Nothing is built yet.** Every later
session that works on this follows this file. Change the plan here first,
then build.

## 1. Purpose

**Make anyone understand how real software works, end to end: what each part
does, why it was designed that way, and what actually happens when it runs,
until they can explain it, predict it, and fix it when it breaks.**

Why this purpose:

- AI now writes the syntax. What companies test, and what people lack, is
  understanding: interviews ask what GET and POST really differ in, what a
  CORS preflight is, why an API should be idempotent, what happens between
  pressing Enter and seeing a page, how an index makes a query fast, what a
  JWT protects and what it doesn't.
- Today this knowledge is spread across RFCs, blog posts, videos and
  interview lists, mostly as text and static diagrams. Nobody lets you
  **watch it happen on real software and test yourself on it.**

What it is not: a syntax course, an HTML/CSS course, or a list of videos.

### Who it is for

1. Students and freshers preparing for software interviews (the main group).
2. Working developers who use tools daily without knowing what is inside.
3. Anyone who builds with AI and needs to judge what it produced.

### What a learner can do at the end (the measurable outcome)

- **Explain** any part of a web or app system in their own words (checked by
  Explain-back).
- **Predict** what a system will do before it runs (checked by predictions).
- **Find the cause** of a failure from its symptoms (checked by incidents).
- **Answer** the standard interview questions on each topic, with reasons.

## 2. The rules every lesson follows

1. **A real question first.** Every lesson opens with something the learner
   has seen and can't yet explain: "Why does refreshing a payment page warn
   you before sending again?" Never "Today we learn POST".
2. **Visible.** Every idea has a live view of the thing happening: the real
   request with its real headers, the real rows, the real query plan, the real
   order of events. No decorative cartoons (the site's rule: animations
   explain an idea).
3. **Real, and honest about what is real.** Where it can run for real in the
   browser, it does. Where it can't (DNS, TCP, TLS on the wire), the view
   replays a **recording of a real connection**, and the page says so.
4. **Predict → see → explain.** At key steps the learner predicts first, then
   the system shows the truth, then the lesson explains why.
5. **Every line of code is explained.** Code in a lesson is short and every
   line is tied to what it does in the view (selecting a line lights its
   effect; selecting the effect lights its line).
6. **AI explains on demand, never instead of the lesson.** The lesson stands
   complete on its own. "Ask about this" sends the exact state on screen to
   Guru, which answers about *that*, and never gives away a check's answer
   (the existing Leak Guard).
7. **Original.** Our own words, our own examples, our own code. Facts come
   from the standards themselves (RFC numbers, official specs and docs),
   cited, never copied. Third-party text, diagrams and course structures are
   not used.
8. **Earned, not ticked.** A lesson is done only after its predictions, its
   check and its interview drill (the same rule as notes lessons).
9. **Interview-ready.** Every lesson ends with the real interview questions on
   its topic, answered by pointing at what the learner just saw.
10. **The site's look and speed rules apply** (AGENTS.md): calm look, solid
    boxes, light, dark and 360 px, reduced motion, no lag.

## 3. What is taught: the map

One spine: **the life of one action**, from a tap to the data and back.
Every module zooms into one part of that path.

| # | Module | What the learner sees happen | Interview topics it covers |
|---|---|---|---|
| 0 | **The whole path** | One click followed through every layer with real timings | "What happens when you type a URL and press Enter" |
| 1 | **Networks** | DNS lookup, TCP handshake, TLS handshake, HTTP/1.1 vs 2 vs 3, real latency | DNS, TCP vs UDP, HTTPS, why HTTP/2 and 3 exist |
| 2 | **HTTP in depth** | Methods, status codes, headers, cookies, caching headers, redirects, CORS and its preflight | GET vs POST vs PUT vs PATCH, safe and idempotent, 401 vs 403, cookies, CORS, Cache-Control, ETag |
| 3 | **APIs** | Designing and calling an API: resources, errors, pagination, versioning, rate limits, idempotency keys, webhooks; REST vs GraphQL vs gRPC; WebSockets and server-sent events | REST design, pagination, retries, idempotency, real-time |
| 4 | **Inside the server** | A request moving through routing and the middleware chain (what runs before and after the handler), the event loop, threads vs async, sessions | Middleware, request lifecycle, blocking vs non-blocking |
| 5 | **Identity and security** | Password hashing, sessions vs tokens (JWT), OAuth and sign-in with Google (our own app's hand-off as the case), CSRF, XSS, SQL injection, secrets | Auth vs authorisation, JWT trade-offs, OAuth flow, OWASP basics |
| 6 | **Data** | SQL running, an index tree being searched, query plans, transactions and isolation anomalies, N+1 queries, migrations; SQL vs NoSQL trade-offs | Indexes, ACID, isolation levels, normalisation, when NoSQL |
| 7 | **Speed and scale** | Caches at each layer, CDN, load balancer, queues, replicas, sharding, under real load | Caching strategies, scaling, consistency trade-offs |
| 8 | **Inside the browser** | Turning bytes into pixels, the JavaScript event loop, how a framework decides what to redraw, server vs client rendering | Rendering pipeline, event loop, virtual DOM, SSR |
| 9 | **Shipping software** | Git's graph, CI, containers, deploying, logs, metrics and traces, an incident from alert to fix | Git internals, CI/CD, Docker, observability |
| 10 | **Apps on devices** | A desktop and a phone app's life: start, background, offline, updates (NexoraGuru's own app as the case) | App lifecycle, offline-first, updates |
| 11 | **System design** | Design a real system and run it under load and failure in the chaos lab | The system design round |

Each module has 6–12 lessons. The exact lesson list per module is written
(in `docs/engineering/modules/<n>.md`) before that module is built.

## 4. The shape of one lesson

1. **The question**: one real situation, one line.
2. **Explore**: the live view, with the learner driving (send the request,
   change a header, run the query).
3. **Predict**: two or three moments where the learner commits to an answer
   before the view continues.
4. **Explain**: short text in plain language, with the code walked line by
   line against the view, and the standard cited.
5. **Break it**: change one thing that real people get wrong and watch the
   failure.
6. **Check**: questions on what was seen (never trivia).
7. **Interview drill**: the real questions, answered in the learner's words
   (Explain-back), with a model answer afterwards.

"Ask about this" (typed or by voice) is available at every step.

### The pilot lesson (built first, judged by the owner)

**"Why does refreshing a payment page warn you?"** (Module 2)

- The learner sends a GET and a POST to a small live shop running in their
  browser, sees both requests in full, and watches the server's handler run.
- They refresh both. They predict which one the browser will warn about.
- They see a double order happen when a POST is repeated, then fix it twice:
  the Post/Redirect/Get pattern and an idempotency key, watching why each
  works.
- It explains safe and idempotent methods (RFC 9110, sections 9.2.1 and
  9.2.2) with the views.
- Interview drill: "Difference between GET and POST?", "Is PUT idempotent?
  Is POST?", "How do payment APIs stop double charges?"

## 5. The instruments: the reusable views

Every lesson is made from a few shared instruments, built once and used
everywhere. All are drawn by **Nexora Motion** (new kinds are added to the
library; no lesson draws by hand).

| Instrument | Shows | Used in |
|---|---|---|
| **Wire view** | Each request and response: method, address, every header, body, timing, in order, with arrows between client, servers and caches | Modules 0–5, 7 |
| **Server view** | The request passing through the router and each middleware, the handler, what runs before and after, with the code line lit | Modules 3–5 |
| **Data view** | Tables and rows, the index tree being walked, the query plan, two transactions side by side on a timeline | Module 6 |
| **Browser view** | The event loop's queues, the rendering steps, a component tree re-rendering | Module 8 |
| **System view** | An architecture diagram with live traffic, queues filling, nodes failing | Modules 7, 9, 11 |
| **Code pane** | Short code; selecting a line lights its effect in the view and back | All |

## 6. Technology: every choice and why

Rule: **free, open licence, pinned version, loaded only on the pages that
need it.** Nothing paid. Everything heavy runs in the learner's browser, so
our server load stays tiny.

| Need | Choice | Why this | Licence and cost |
|---|---|---|---|
| Animations and views | **Nexora Motion** (ours), extended with new kinds | One look site-wide; already tested | Ours, free |
| A real server the learner can watch | **Nexora Sandbox**: our own small HTTP framework running in a Web Worker, reached through a Service Worker that catches the page's real `fetch` calls to `/sandbox/…` | The browser sends real requests with real headers, and the framework reports every step to the views. Written by us for teaching, so every step is visible | Ours, free |
| A real database | **PGlite** (real Postgres compiled to WebAssembly) | Real SQL, real `EXPLAIN` query plans, real transactions; Postgres is what interviews assume | Apache-2.0 or PostgreSQL licence; about 3–4 MB, loaded only in data lessons |
| Database internals (pages, B-tree splits, versions of a row) | **Our own small teaching engine** in TypeScript | A production database hides its internals; ours shows every page and row version. Clearly labelled as a model of how real engines work | Ours, free |
| Running learners' own code | JavaScript in a locked-down Worker; Python through **Pyodide** when a lesson needs it; final checks on our **Judge** | Runs on the learner's computer; the Judge already exists | Pyodide is MPL-2.0; free |
| DNS, TCP, TLS on the wire | **Recordings of real connections**, made by our own script from real traffic, replayed step by step | Browsers cannot show these layers; recordings keep it real, and the page says it is a recording | Ours, free |
| Cross-origin lessons (CORS) | A second test address on our own server | A browser only runs CORS checks between two real origins; a Service Worker can't fake that | Free (our existing server and domain) |
| "Ask about this" and voice | **Guru** with the free providers in Admin → AI models, plus the existing mic | Already built, free-only, with the Leak Guard | Free |
| Explain-back and drills | The existing Explain-back | Already built and tested | Free |
| Content | Lesson files in `content/engineering/<module>/` plus their scene scripts, checked by a new `npm run engineering:check` | Same pattern as the GATE notes pipeline | Ours |
| Progress and proof | Server tables like `gate_notes_progress`; a public "proof" page later | Same "earned, not ticked" rule | Ours |

**Not used, on purpose:**

- StackBlitz WebContainers: commercial use needs a paid licence.
- Paid AI APIs.
- Paid sandboxes or cloud machines.
- Any course's text, diagrams or structure.

## 7. Where it lives on the site

A new subject in **Courses** ("Software engineering", address
`/courses/engineering`), so it shares the reader, progress, search, the Dock
and Explore. The interview drills also appear as their own practice list.
(Owner's decision: see §10.)

## 8. Quality gates

A lesson is published only when:

- [ ] its question and purpose are stated in one line each;
- [ ] it has at least one live view, two predictions, a break-it step, a check
      and an interview drill;
- [ ] every fact cites its standard or official source, and nothing is copied
      (`engineering:check` compares the text against the sources we read);
- [ ] every code line is linked to the view;
- [ ] it works in light, dark and at 360 px, with reduced motion, and has 0
      axe violations (the site crawl);
- [ ] it stays lag-free (views pause off screen, heavy parts load on demand);
- [ ] "Ask about this" answers about the state on screen and never leaks a
      check's answer (tests, like the Guru tests).

## 9. Phases

| Phase | What | Done when |
|---|---|---|
| **0. Plan** (this file) | Purpose, map, rules, technology | The owner approves |
| **1. Foundations** | Nexora Sandbox, Wire view, Server view, Code pane, the new Motion kinds, the lesson format and its checker | Instruments tested on their own |
| **2. The pilot lesson** | "Why does refreshing a payment page warn you?", to full quality | **The owner tries it and approves the bar** |
| **3. Module 2 (HTTP)** | All its lessons | Every gate passed |
| **4. Module 0 (the whole path)** | The spine, using the network recordings | — |
| **5. Modules 3–6** | APIs, the server, security, data (PGlite and the teaching engine) | — |
| **6. Modules 7–11** | Scale, browser, shipping, devices, system design with the chaos lab | — |

One module is finished completely before the next starts (owner's rule).

## 10. Decisions for the owner

1. **Name.** Suggestion: "Nexora Engineering" (the subject "Software
   engineering" in Courses).
2. **Where it lives.** Suggestion: a subject in Courses, as in §7.
3. **The server language shown in lessons.** Suggestion: JavaScript first (it
   runs in every browser at no cost), with Python versions of key snippets
   later.
4. **Languages of explanation.** Suggestion: English text, with "Ask about
   this" answering in English, Hindi or Hinglish, like Guru does now.

## 11. Research notes (to verify before Phase 1)

- What interviews ask: 2026 guides agree the core is APIs, HTTP, databases,
  security, scaling and system design, with JWTs, pagination and caching named
  often (roadmap.sh's backend questions; Nucamp's and GUVI's 2026 lists).
  Idempotency and method semantics will be taken from RFC 9110 itself.
- Existing platforms: CodeCrafters (build Redis, Git, an HTTP server
  yourself; text-based; paid for full access); Boot.dev (backend course; text
  plus code checks; paid). Neither shows the running system. ByteByteGo,
  Brilliant and Educative still need a proper look.
- PGlite: Apache-2.0 or PostgreSQL licence; about 3–4 MB gzipped. It has
  **one connection**, so two truly concurrent transactions may not be possible
  in one PGlite. Verify; otherwise the isolation lessons run on the teaching
  engine and say so.
- In-browser servers through a Service Worker exist as open-source libraries
  (MSW, browser-server). We write our own small one, because the views need
  every internal step and the code must be ours.
