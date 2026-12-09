# Nexora Engineering — what ships when

The course ships in **releases**. Each release is a complete, finished slice
that people can use and share on its own, built to the full standard: no
"beta" lessons, no half-built views. Nothing is announced until it is
excellent. Phases (`phases/README.md`) are the work; releases are what
learners get.

Why: a project that only ships at the end risks never shipping and learns
nothing from real learners on the way (`RISKS.md` R31). A thin slice through
the whole system, used by real people, shows real problems early.

## Release 1 — "Your request, live"

**The smallest slice that shows what makes this course different.**

What learners get:

- **The hub** with the live panel: their own visit to the page, hop by hop,
  with their real timings, their browser's real TLS hello, and a live DNS
  lookup they can run on any name (`PRESENTATION.md` §3).
- **Lesson 00-00**, "The words you need", for anyone new to client, server
  and request.
- **Lesson 00-01**, "What happens between pressing Enter and seeing a page?",
  on their own request.
- **The pilot, lesson 02-01**, "Why does refreshing a payment page warn you?",
  with the shop, the visible browser, the server view, the Why chain, time
  travel and the AI check.
- **Lessons 02-02 and 02-03** (what is inside a request; PUT, PATCH or POST),
  so Module 2 has a real start.
- **Interview practice** for these four lessons.
- **"My connection report"**, a share link that opens live.
- **"What if…" on the learner's own request**, and the fresh-connection
  probe.
- Try before signing up, if the owner allowed it.

Phases needed: P00, P01, P28, P02, P03, P04, P05, P06, P07, P08, P09, P10,
P12, P29, P30, P39 (launch readiness), and from P37 the share link and
"Report a mistake".

Not in Release 1: NexoraDB, the simulator, the Git model, the Project map,
seeded variants, the classroom, the interview simulator, the Build track.

**Must, should, could** (`PREMORTEM.md` F1). If time runs short, "could" is
cut first, then "should"; the quality bar is never cut.

| Must | Should | Could |
|---|---|---|
| The hub's live panel (timings, TLS hello, DNS lookup); lessons 00-01 and 02-01 to the full bar; the Why chain; launch readiness (P39) | Lessons 00-00, 02-02, 02-03; time travel and two worlds; interview practice for these lessons; "What if…" on your own request | The fresh-connection probe; "My connection report" share link; try before signing up; Ask about this by voice |

**Launch:** one post showing the live panel with real numbers ("this page
shows your own connection, live"), in places where developers and students
gather; the owner decides where.

**Measured:** how many visitors try the live panel; how many finish 00-01;
prediction accuracy before and after the explanations; how many share their
report; every "Report a mistake".

## Release 2 — "HTTP, all of it"

- Module 2 complete (P13), with its placement check, module check and
  detective case.
- Module 15, "Start from zero" (P42): the course's first module, for learners
  who have never programmed.
- Modules 0 and 1 complete (P14): the whole path and networks, live.
- The Project map (P11) and lesson 00-05, "How do a project's files work
  together?".
- Seeded variants and the daily incident (P33).
- **X-ray any website** (P38).
- **Be the system** (P40): play the server in Module 2's lessons.
- Embeds and public concept pages (P37), if the owner allowed them.
- The owner decides about open-sourcing the engines (`PRESENTATION.md` §7).

## Release 3 — "APIs, servers and security"

- Modules 3, 4 and 5 (P15) and the misconception map with spaced review.
- The interview simulator's fundamentals mode (P34, first part).
- Teach it back and the Proof page (P27).
- **Your next best step** (P41), now that three modules give enough data.

## Release 4 — "Data"

- NexoraDB (P16, P17) and Module 6 (P18): indexes, plans, transactions and
  isolation, live.

## Release 5 — "Scale and design"

- The Design Studio (P43): design anything, run it, review it.
- Module 16, distributed systems (P45), right after Module 11.
- The code design view (P44) ships with Module 13 (P26): classes drawn from
  the code and alive while it runs.
- The simulator (P19), Modules 7 and 11 (P20): the chaos lab and system
  design capstones.
- The interview simulator's system-design mode (P34).

## Release 6 — "Browsers, shipping and devices"

- Module 8 (P21), the Git model and Module 9 (P22, P23), Module 10 (P24).

## Release 7 — "Building with AI, and building anything"

- Module 12 and the AI workbench (P25), Module 13 with the change request
  and the codebase challenge (P26), App preview and export (P31), Module 14,
  the Build track (P32).
- The interview simulator's machine-coding mode (P34).

## Release 8 — "For colleges and employers"

- The classroom (P35) and replayable proof with readiness by role (P36).
- Study together in Live rooms (P27).

## Every release

- Passes every gate; the owner approves it before it is announced.
- Has one launch moment that shows something live, never a video.
- Publishes what it measured (in aggregate) on the outcomes page once the
  numbers mean something (`VALUE.md` §3).
- Ends with a short review: what learners struggled with (from predictions,
  reports and "Ask about this"), written into `RISKS.md` or the plan before
  the next release starts.
