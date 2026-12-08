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
| `BLUEPRINT.md` | Purpose, who it is for, the outcome, the rules every lesson follows |
| `PEDAGOGY.md` | The learning research behind the lesson design, and what each finding requires of every lesson |
| `VISUALS.md` | The visual standard: research-based principles, one visual grammar for every view, motion, text, craft, and the seven ways we prove every frame is right |
| `UX.md` | The screens on a computer and a phone, the Why chain and Project map panels, accessibility, scripts and speed budgets |
| `FEATURES.md` | The signature features (the Why chain, time travel, two worlds, what-if knobs, the misconception map, detective cases), how the course stays alive for decades, and building with AI correctly |
| `CURRICULUM.md` | Every module and every lesson: its question, what is seen, the interview questions |
| `CONTRACTS.md` | The exact shared interfaces (events, runs, HTTP messages, the server module, views, lesson content, the server API) that let phases be built independently |
| `TECH.md` | Every technology: what we use, what we rejected and why, licences, the dependency rules |
| `ENGINES.md` | The eight engines we build ourselves: what each does, its interface, the events it emits, its tests |
| `LESSON-SPEC.md` | The exact lesson file format, the writing style, the quality gates and the checker |
| `RISKS.md` | Every serious risk found, the research behind it, and the decision taken; the Phase 0 spikes that measure the open ones |
| `BUILD-PLAN.md` | How the build is organised and the rules for every pull request |
| `phases/README.md` | **The 28 phases**: what can run in parallel, the module procedure, and the status of each phase; one file per phase (`phases/P00-…` to `phases/P27-…`), each complete on its own |
| `lessons/02-http/01-refresh-warning.md` | The pilot lesson, written in full: the bar every lesson must reach |

## Size of the course

14 modules (0–13), 111 lessons, about 25 minutes each with their views and
practice: roughly 46 hours of study, plus the module detective cases and the
system design capstones.

## Where things stand

- **The plan: waiting for the owner's approval.**
- Nothing is built yet. After approval, the first phases are P00 (Evidence)
  and P01 (Motion readiness), which can run at the same time. See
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
