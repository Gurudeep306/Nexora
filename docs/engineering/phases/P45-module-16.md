# P45 — Module 16: distributed systems

**Status:** not started. **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p45-module-16-<timestamp>`.
**Pull request title:** `Engineering P45: Module 16: distributed systems`.

## Goal

Write and publish Module 16, studied right after Module 11: why many machines working together fail in ways one machine never does, and how replication, consistency, consensus, ordering and delivery guarantees deal with it. Every lesson runs on the simulator (`ENGINES.md` §6), with its Raft module, following the module procedure in `phases/README.md`.

## Before you start

- **Depends on:** P20 (Modules 7 and 11), P19 (sim, with Raft), P43 (the Design Studio). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P27, any engine phase whose dependencies are done.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `CURRICULUM.md`: the rows of Module 16
  - `ENGINES.md` §6 (sim)
  - `LESSON-SPEC.md` (all), `VISUALS.md` §7
  - the module procedure in `phases/README.md`
  - the approved pilot, `content/engineering/02-http/01-refresh-warning/`

## Contracts

- **Provides:**
  - None.
- **Uses:**
  - the engines and views named in each lesson's row of `CURRICULUM.md`

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `docs/engineering/modules/16.md` (the module outline)
- `content/engineering/16-distributed/` (one folder per lesson)
- any new sim scenario fixtures, with their tests

## Steps

1. Outline the module by the module procedure, including a detective case (a split brain after a network partition, found from the logs and the timeline) and the Constructing task (make a replicated counter that never loses an increment, then break it on purpose).
2. Any simulator feature the outline needs (clock drift, a message delivered twice, a slow node) is added to sim first, with tests.
3. Write lessons 16-01 to 16-09, one pull request each, through every gate (`LESSON-SPEC.md` §7, §8). Each lesson's claims cite the original papers or standards (Raft, Lamport's clocks, the CAP and PACELC papers), never blog posts.
4. Link each lesson to the Design Studio: what a learner learns here becomes a setting or a review rule there (for example, replication lag and read-your-writes).

## Tests and checks

- Every sim scenario used is deterministic for its seed in every browser (`RISKS.md` R38); Raft scenarios keep the safety properties of `ENGINES.md` §6.
- Every lesson passes every gate in `LESSON-SPEC.md` §8.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check`, `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- Lessons 16-01 to 16-09, the placement check, the module check and the detective case are published, each through every gate.
- The status table in `phases/README.md` says done, with the pull request links.

## Out of scope

- Proofs beyond what an engineer needs to reason about a design (the cited papers have them).

## Hand-off

- Update the status table in `phases/README.md`.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
