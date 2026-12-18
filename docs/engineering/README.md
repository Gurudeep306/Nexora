# Nexora Engineering — start here

**Every session that works on Nexora Engineering reads this file first, then
follows the files below exactly. If something needs to change, change these
files first (in a pull request the owner approves), then build.** Do not
invent a different design, add a library that isn't listed in `TECH.md`, or
skip a quality gate.

## What we are building, in one paragraph

A course inside NexoraGuru that makes anyone understand how real software
works, end to end: what each part does, why it was designed that way, and
what actually happens when it runs. The learner watches it happen on real,
running software, predicts before it runs, breaks it, fixes it, and answers
the interview questions on it in their own words. An AI helper explains
whatever is on screen, on request. No syntax tutorials and no HTML/CSS basics.

## The files, in reading order

| File | What it decides |
|---|---|
| `HANDOFF.md` | **The work split between agents**: which lane takes which phases, in what order, file ownership, the asks between lanes, and the owner's decisions that let agents merge and keep going without asking |
| `OWNER-REVIEW.md` | What waits for the owner (steps only they can do) and what was shipped for review after the fact |
| `START.md` | **How to start**: getting the plan onto `main`, the first three phases, the exact words to give a session, and when the owner will be asked for something |
| `BLUEPRINT.md` | Purpose, who it is for, the outcome, the rules every lesson follows |
| `IDEAS.md` | Every new idea, scored on value, novelty, fit, cost and risk; which were promoted into the plan and why the rest were not |
| `VALUE.md` | Why it is worth building: the problem in numbers, the ideas that make it valuable and hard to copy (replayable proof, seeded variants, the grounded interview simulator, readiness by role, the classroom, the growing library), how outcomes are measured, honest options for sustaining it |
| `UNIVERSITY.md` | **The university bar**: the curriculum standard (CS2023) and a benchmark university course for every module, three layers in every lesson (see it, understand it, go deeper), the coverage map and a lab in every module |
| `PEDAGOGY.md` | The learning research behind the lesson design, and what each finding requires of every lesson |
| `VISUALS.md` | The visual standard: research-based principles, one visual grammar for every view, motion, text, craft, and the seven ways we prove every frame is right |
| `PRESENTATION.md` | How the course appears on the site: everything alive, the hub and its live panel, try before signing up, every page's purpose, and how the interface is proved outstanding |
| `UX.md` | The screens on a computer and a phone, the Why chain and Project map panels, accessibility, scripts and speed budgets |
| `FEATURES.md` | The signature features (the Why chain, time travel, two worlds, what-if knobs, the misconception map, detective cases), how the course stays alive for decades, and building with AI correctly |
| `CURRICULUM.md` | Every module and every lesson: its question, what is seen, the interview questions |
| `CONTRACTS.md` | The exact shared interfaces (events, runs, HTTP messages, the server module, views, lesson content, the server API) that let phases be built independently |
| `TECH.md` | Every technology: what we use, what we rejected and why, licences, the dependency rules |
| `ENGINES.md` | The nine engines and tools we build ourselves, plus the toy machine of Module 15 and the Project map's design level: what each does, its interface, the events it emits, its tests |
| `LESSON-SPEC.md` | The exact lesson file format, the writing style, the quality gates and the checker |
| `RISKS.md` | Every serious risk found, the research behind it, and the decision taken; the spikes of phase P00 that measure the open ones |
| `RELEASES.md` | **What ships when**: Release 1 (the smallest slice that shows what makes this course different) and every release after, each complete and shareable, with its launch and what it measures |
| `PREMORTEM.md` | "It failed. Why?": eight ways the project could fail, and what the plan does about each |
| `REVIEW-PERSPECTIVES.md` | The plan inspected from every side (beginner, expert, cheap phone, screen reader, Hindi speaker, teacher, employer, attacker, lawyer, owner paying, builders, search engine, failures, twenty years, wellbeing), what each found and what changed |
| `BUILD-PLAN.md` | How the build is organised and the rules for every pull request |
| `phases/README.md` | **The 47 phases**: what can run in parallel, the module procedure, and the status of each phase; one file per phase (`phases/P00-…` to `phases/P46-…`), each complete on its own |
| `lessons/02-http/01-refresh-warning.md` | The pilot lesson, written in full: the bar every lesson must reach |

## Size of the course

17 modules (Module 15, "Start from zero", is studied first; Module 16,
distributed systems, comes after Module 11), 151 lessons (and four more proposed by the coverage map, P46), about 25 minutes
each with their views and practice: roughly 63 hours of study, plus the Design Studio and the code design view, open to every learner for good, plus the module detective cases and the
system design capstones.

## What this plan can and cannot promise

No plan can promise that nothing will ever go wrong, and this one doesn't
pretend to. What it does instead:

- **Every risky assumption is measured before anything relies on it**
  (phase P00: ten spikes, licences read at the source).
- **Every engine is tested against the real thing** it imitates: real
  browsers, real Postgres, real Git, real Node, the official test suites
  (`RISKS.md` R18).
- **Every part has a contract** (`CONTRACTS.md`), so parts built separately
  fit together, and fakes let each be tested alone.
- **Nothing reaches a learner without passing every gate**: the checker,
  engine tests, screenshots, smoothness, accessibility, completeness and
  correctness reviews, and the owner's approval of the pilot and the
  designs (`LESSON-SPEC.md` §8, `PRESENTATION.md` §6).
- **The course keeps checking itself** after launch (the weekly health job,
  monthly re-checks, the differential suites), so a change in the world is
  caught, not discovered by a learner.

What can still go wrong, and how each is caught: a free AI provider changes
its limits (the course works without AI, `RISKS.md` R9); a browser changes
behaviour (the differential suite fails); the work takes longer than hoped
(phases are independent, so it slows down rather than breaking); legal rules
for minors (the owner's check before 13 May 2027, R15). Every new problem
goes into `RISKS.md` first, then the plan changes.

## Where things stand

- **The plan: waiting for the owner's approval.** How to start, in one
  page: `START.md`.
- Nothing is built yet. After approval, the first phases are P00 (Evidence),
  P01 (Motion readiness) and P28 (Design prototype), which can run at the
  same time. See
  `phases/README.md` for the status of every phase.

## Rules that are never broken here

- Quality over speed. Lesson content is written one module at a time, in
  curriculum order, after the owner approves the pilot lesson's bar. Engine
  and tool phases may run in parallel once their dependencies are done
  (`phases/README.md`).
- Nothing copied: no other course's text, diagrams, examples or structure.
  Facts come from the standards and official documentation, cited.
- Free only. Open-source libraries with the licences `TECH.md` §1 allows,
  pinned, served from our own server, each behind our own interface so it can
  be replaced.
- Every lesson passes every gate in `LESSON-SPEC.md` before it is published.
- After changing any file here, run `node scripts/engineering/check-plan.mjs`.
  It fails on any reference to a file, section, risk, spike, build step or
  lesson that doesn't exist.
- The site-wide rules in `AGENTS.md` (look, speed, light/dark/360 px, tests)
  apply to everything here.
