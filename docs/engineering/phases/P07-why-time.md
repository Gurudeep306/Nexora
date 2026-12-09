# P07 — The Why chain, time travel, two worlds and knobs

**Status:** done (see the status table for its pull request). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p07-why-time-<timestamp>`.
**Pull request title:** `Engineering P07: The Why chain, time travel, two worlds and knobs`.

## Goal

Build the signature interactions of `FEATURES.md` B1–B3 on top of the stage.

## Before you start

- **Depends on:** P06 (The views kit: stage, step bar, Code pane, Wire, Server, Browser window). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P08, P11.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `FEATURES.md` B1, B2, B3
  - `UX.md` §3
  - `CONTRACTS.md` C2, C5

## Contracts

- **Provides:**
  - The Why panel; the time scrubber; the two-worlds layout with the first difference marked; the knobs panel (re-running a `RunRecord` with changed knobs)
- **Uses:**
  - C2
  - C5
  - rules.json (P02)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/views/why/`, `views/time/`, `views/knobs/`
- `tests/engineering-why*.test.js`

## Steps

1. Walk `cause` back to a code line or a rule with its source; show each link with "show".
2. Scrubber: any step reachable; state at step n equals running to n.
3. Two worlds: align two runs by step, mark the first differing event.
4. Knobs: rebuild the run from its record with new knob values.

## Tests and checks

- Every fixture event's chain ends at a line, a sourced rule, or the learner's own action when the engines recorded nothing earlier (`RISKS.md` R48).
- Scrub-to-n equals run-to-n for every fixture.
- Two-worlds alignment on fixture pairs.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the gallery shows each.

## Out of scope

- Engines.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
