# P19 — sim: the scale and failure simulator, with Raft

**Status:** done ([Gurudeep306/Nexora#355](https://github.com/Gurudeep306/Nexora/pull/355)). **Branch:** `claude/eng-p19-sim-<timestamp>`.
**Pull request title:** `Engineering P19: sim: the scale and failure simulator, with Raft`.

## Goal

Build the deterministic discrete-event simulator of `ENGINES.md` §6.

## Before you start

- **Depends on:** P02 (Foundations: contracts, content format, checker). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P03, P04, P05, P06, P16, P22.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §6
  - `CONTRACTS.md` C2

## Contracts

- **Provides:**
  - `Sim` (an `Engine`) with parts, failure injection, reports; the Raft module
- **Uses:**
  - C2

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/sim/core/`
- `tests/engineering-sim*.test.js`

## Steps

1. Event queue and integer-microsecond clock; parts; links; load patterns (random arrivals drawn with `engines/core/math.ts`, never `Math.exp`); failure injection.
2. Spans, samples, reports with percentiles.
3. Raft: election and log replication.

## Tests and checks

- M/M/1 waiting time against the formula; Raft safety over many seeds; same seed, same report, byte-identical in Chromium, Firefox and WebKit.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass.

## Out of scope

- The System view (P20).

## Hand-off

- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
