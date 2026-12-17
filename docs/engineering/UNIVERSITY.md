# Nexora Engineering — the university bar

The owner's rule (2026-12): the course must match the depth of top
university courses, without becoming theory for its own sake. Every idea is
**shown working** (`VISUALS.md` §7), **explained in a clear structure**, and
**taken as deep as a strong university course takes it** for anyone who
wants to go there.

## 1. What we measure ourselves against

- **The international curriculum standard: CS2023**, the ACM, IEEE-CS and
  AAAI curricular guidelines for computer science (17 knowledge areas). The
  areas this course must cover completely, for what an engineer needs:
  networking and communication, systems fundamentals, operating systems
  (the parts a web or app engineer meets), data management, parallel and
  distributed computing, security, software engineering, software
  development fundamentals, human-computer interaction (accessibility), and
  society, ethics and the profession. Phase P46 fetches the official list of
  knowledge units and records each one in the coverage map (§3).
- **Benchmark courses for every module** (topics and depth only; we copy
  nothing: no text, slides, labs or examples). Every row was checked
  against the course's own official page (Sources) on the date given there;
  phase P46 confirmed the last ones on 2026-12-09 and replaced one (MIT
  6.031 is now 6.102). Each course's topics are in the coverage map (§3).

| Our module | Benchmark | Status | What it sets for us |
|---|---|---|---|
| 15 Start from zero | Nand to Tetris (*The Elements of Computing Systems*, taught at 400+ institutions) | confirmed | A computer understood from first principles: how instructions, memory and programs work |
| 0 The whole path | MIT 6.1800 (formerly 6.033), Computer System Engineering | confirmed | Systems seen whole: modularity, client–server, naming, performance |
| 1 Networks, 2 HTTP | Stanford CS144, Introduction to Computer Networking | confirmed | Packet switching, layering, routing, TCP's reliable delivery, flow and congestion control |
| 3 APIs, 4 Inside the server | MIT 6.1800; Berkeley CS162, Operating Systems and System Programming | confirmed (CS162: Fall 2026 schedule) | Client–server design, processes, threads, concurrency, I/O |
| 5 Identity and security | MIT 6.1800 (security and privacy); Stanford CS155, Computer and Network Security | confirmed (CS155: Spring 2026 syllabus) | Authentication, authorisation, web attacks and defences, secure design |
| 6 Data | CMU 15-445/645, Database Systems | confirmed | Storage, buffer pools, indexes, joins, planning, concurrency control, recovery |
| 7 Speed and scale, 11 System design, 16 Distributed systems | MIT 6.5840, Distributed Systems; MIT 6.1800 | confirmed | Fault tolerance, replication, consistency, atomicity, case studies, a long design project |
| 8 Inside the browser | Stanford CS142, Web Applications | confirmed (in the bulletin with this description; its latest public course site is Spring 2023) | How the browser, the DOM, JavaScript and frameworks work; web security |
| 9 Shipping software | Berkeley CS169, Software Engineering; CMU 17-313, Foundations of Software Engineering | confirmed (CS169: the EECS course page; 17-313: the current site) | Version control, CI, testing in teams, deployment, operations |
| 10 Apps on devices | Stanford CS193p, Developing Apps for iOS | confirmed (Spring 2025, the latest offering; one platform, so its topics are generalised) | The app lifecycle, offline data, updates, platform constraints |
| 12 Building with AI | Stanford CS146S, The Modern Software Developer; CMU 17-214, Agentic Software Development (Fall 2026) | confirmed (both appeared since the plan was written; still young, so lessons also cite peer-reviewed research and the providers' published guidance) | Giving agents context and tools, specifications they can't misread, verifying work you didn't write, agent supervision and safety |
| 13 Designing and testing code | MIT 6.102, Software Construction (formerly 6.031); CMU 17-214 (Fall 2026, now taught as Agentic Software Development) | confirmed; 6.031 replaced by 6.102 | Specifications, abstraction, design for change, patterns, concurrency, testing |
| 14 Build anything | Berkeley CS169 (a team product built end to end) | confirmed (the EECS course page) | From requirements to a deployed, maintained product |

## 2. Three layers in every lesson

1. **See it** (everyone): the showcase, picture first, live
   (`BLUEPRINT.md` rule 2, `VISUALS.md` §7).
2. **Understand it** (everyone): the structured explanation of
   `LESSON-SPEC.md` §1: every step of the mechanism, why it was designed
   this way, the trade-offs, the edge cases, the common mistakes.
3. **Go deeper** (optional, one tap, in every lesson): what a strong
   university course adds:
   - **the formal model**: the state machine, the invariant, the formula or
     the algorithm, with its derivation (for example: TCP's states; the
     B+tree's invariants; Little's law and why a queue explodes near full
     load; Raft's safety argument; why two-phase commit blocks);
   - **the primary source**: the standard or the original paper, cited,
     with which part to read;
   - **a problem set**: two to four problems from routine to hard, each
     checked automatically by the engines where the answer is a run (a
     design that must survive a failure, a query that must use an index),
     with a written model answer otherwise.

## 3. The coverage map

`content/engineering/coverage.json` lists every knowledge unit of the
in-scope CS2023 areas and every topic of the benchmark courses above, each
with the lessons that teach it, or `"out": "<reason>"` (for example,
hardware design is not an engineer's job here). Where lessons teach a unit
but leave part of it out, `notTaught` says which part and why. The checker
fails while any unit has neither lessons nor a reason, or names a lesson
that doesn't exist (rule 14, built in phase P46, like the GATE syllabus
check in `AGENTS.md`). The map is reviewed every year against the newest
version of each source.

As built (2026-12-09): the 87 knowledge units of the ten in-scope CS2023
areas (networking, systems fundamentals, operating systems, data
management, parallel and distributed computing, security, software
engineering, software development fundamentals, human-computer interaction
and society, ethics and the profession) and 160 topics of the 14 benchmark
courses. 14 units or topics are out of scope, each with its reason. Four gaps
needed new lessons, proposed in `CURRICULUM.md` for the owner's approval:
04-09 (memory), 04-10 (system calls and files), 06-13 (normalisation) and
09-12 (licences and professional ethics).

## 4. A lab in every module

University courses teach by building. Each module ends with one **lab**: the
learner builds a working piece of the thing the module explains, inside our
engines, judged by hidden tests:

| Module | Lab |
|---|---|
| 15 | A program for the toy machine that adds up 1 to n, then one that multiplies two numbers by adding ("finds the largest number" does not fit in 16 cells, `RISKS.md` R53) |
| 0 | Follow one of your own requests from Enter to pixels and back, naming every hop and where its time went, checked against the real recording |
| 1 | Reliable delivery over a lossy link in sim: numbering, acknowledgements, retransmission |
| 2 | A cache in the Browser model that follows the caching rules of the standard, passing the HTTP cache tests (`TECH.md` §4b) |
| 3 | An API with pagination, rate limits and idempotent payments in the Sandbox |
| 4 | A server that keeps answering under load, measured in sim |
| 5 | Sign-in done right: hashed passwords, sessions, protection from forged requests |
| 6 | A B+tree index in NexoraDB, then a transaction mode that prevents lost updates |
| 7 | A cache with eviction and a consistent hashing ring that survives a node leaving |
| 8 | A page that stays fast and usable: a long list without jank, accessible by keyboard |
| 9 | A pipeline that blocks a bad change, and a deploy that rolls back by itself |
| 10 | An offline-first note app that syncs without losing edits |
| 11 | The learner's own design in the Design Studio, surviving the chaos lab |
| 16 | A replicated key-value store on sim's Raft that never loses an acknowledged write |
| 12 | A feature built with AI, specified and verified with tests first |
| 13 | A machine-coding problem in 90 minutes, then a change request |
| 14 | The learner's own product, live on the internet |

Labs are judged on the server against hidden, seeded variants (`RISKS.md`
R46); the format, the judge and the checker's rule are built (phase P46),
and each module's phase writes its own lab.

## 5. How this stays practical

- The deeper layer never blocks the path: a learner can finish a lesson with
  layers 1 and 2; layer 3 is marked "Go deeper".
- Every formula is also shown running: change a number and watch the system
  follow it.
- Interview questions stay at the end of every lesson (`BLUEPRINT.md` rule 9).

## Sources

- Nand to Tetris: https://www.nand2tetris.org/ and
  https://cacm.acm.org/research/nand-to-tetris-building-a-modern-computer-system-from-first-principles
- CS2023 (ACM, IEEE-CS, AAAI): https://csed.acm.org/knowledge-areas/ and
  https://www.acm.org/articles/bulletins/2024/june/cs2023-curricular-guidelines
- Stanford CS144: https://bulletin.stanford.edu/courses/cs-144
- CMU 15-445/645: https://15445.courses.cs.cmu.edu/fall2025/syllabus.html
- MIT 6.5840: https://pdos.csail.mit.edu/6.824/
- MIT 6.033 / 6.1800: https://ocw.mit.edu/courses/6-033-computer-system-engineering-spring-2018/pages/syllabus
  and the current calendar https://web.mit.edu/6.1800/www/ (Spring 2026)

Checked by phase P46 on 2026-12-09, each on its official page:

- CS2023 Body of Knowledge (the knowledge units):
  https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf
- Berkeley CS162: https://cs162.org/ (Fall 2026) and
  https://www2.eecs.berkeley.edu/Courses/CS162/
- Stanford CS155: https://cs155.stanford.edu/syllabus.html (Spring 2026) and
  https://bulletin.stanford.edu/courses/cs-155
- Stanford CS142: https://bulletin.stanford.edu/courses/cs-142 and
  https://web.stanford.edu/class/cs142/lectures.html (Spring 2023)
- Berkeley CS169: https://www2.eecs.berkeley.edu/Courses/CS169/
- CMU 17-313: https://cmu-313.github.io/
- Stanford CS193p: https://cs193p.stanford.edu/ (Spring 2025) and
  https://bulletin.stanford.edu/courses/cs-193p
- MIT 6.102 (formerly 6.031): https://web.mit.edu/6.102/www/ (Spring 2026);
  the old https://web.mit.edu/6.031/www/ now ends at Spring 2022
- CMU 17-214: https://cmu-17-214.github.io/f2026/ (Fall 2026)
- Stanford CS146S: https://themodernsoftware.dev/ and
  https://bulletin.stanford.edu/courses/cs-146s
- Stanford CS144: https://cs144.github.io/ (Fall 2026)
- CMU 15-445/645: https://15445.courses.cs.cmu.edu/fall2025/schedule.html
- MIT 6.5840: https://pdos.csail.mit.edu/6.824/schedule.html (Spring 2026)
- Nand to Tetris: https://www.nand2tetris.org/course
