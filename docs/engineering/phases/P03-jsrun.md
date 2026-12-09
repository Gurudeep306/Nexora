# P03 — jsrun: JavaScript with every step recorded

**Status:** done (instrumentation, QuickJS host, Worker, event-order library, test262 subset with 0 differences, all in CI; `engines/jsrun/README.md`). **Size:** L (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p03-jsrun-<timestamp>`.
**Pull request title:** `Engineering P03: jsrun: JavaScript with every step recorded`.

## Goal

Build the engine that runs JavaScript safely and records every step, as `ENGINES.md` §5 specifies.

## Before you start

- **Depends on:** P02 (Foundations: contracts, content format, checker). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P05, P06, P16, P19, P22.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §5
  - `CONTRACTS.md` C1, C2
  - `RISKS.md` R5

## Contracts

- **Provides:**
  - `Engine` for JavaScript (C2), with a module loader for multi-file code (`import` between the lesson's files and `nexora:*` host modules)
- **Uses:**
  - C1
  - C2

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/jsrun/core/instrument.ts` (acorn and astring, via adapters)
- `engines/jsrun/host.ts` (QuickJS plain build via `adapters/quickjs.ts`; the event loop; timers; seeded Date and Math.random; batch collection)
- `engines/jsrun/worker.ts`
- `tests/engineering-jsrun*.test.js`

## Steps

1. Instrumentation pass: a recording call before each statement and around calls, awaits and promise callbacks, keeping source positions.
2. Host: modules (the lesson's files by name, plus host modules registered by other engines), task queue, microtask queue, timers, step and time limits, batched event collection.
3. Run it in a Worker; the page receives events in batches.
4. Event-order library: programs whose order is fixed by the ECMAScript and HTML standards; compare printed output with Node.
5. A test262 subset run plain and instrumented (identical results).

## Tests and checks

- The event-order library matches Node.
- The test262 subset gives identical results with and without instrumentation.
- Limits stop runaway code; replay gives identical events.
- 10,000 steps record in under 1 s on the phone profile (as measured in S1).
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass in CI.

## Out of scope

- The server framework (P04); views.

## Hand-off

- Register every event kind in `kinds.ts`.
- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
