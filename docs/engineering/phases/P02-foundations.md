# P02 — Foundations: contracts, content format, checker

**Status:** done (contracts, deterministic core, event log, replay, kinds, t(), the block parser, the lesson schema and `npm run engineering:check`, XLIFF and the cross-browser determinism test, all in CI). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p02-foundations-<timestamp>`.
**Pull request title:** `Engineering P02: Foundations: contracts, content format, checker`.

## Goal

Create the skeleton every other phase builds into: the contracts as code, the content format and its checker, translation, and the shared registries. After P02, engines, views and the player can be built in parallel by different sessions.

## Before you start

- **Depends on:** P00 (Evidence: measure before building), **merged with every spike measured except those waiting for the owner's devices or the server (S2, S6, S11)**. Those three gate later phases instead: S2 gates the Code pane in P06, S6 gates the pilot's wording in P12, S11 gates P29. Check their status in `phases/README.md`; do not start until P00 is merged.
- **Can run at the same time as:** P01.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `CONTRACTS.md` (all)
  - `LESSON-SPEC.md` §3, §5, §6
  - `TECH.md` §1, §2

## Contracts

- **Provides:**
  - C1–C8 as code: `client/src/engineering/contracts.ts`
  - `engines/core/` (seeded helpers, event log, replay)
  - `engines/kinds.ts`
  - the lesson schema, the block parser, `npm run engineering:check`
  - `t(id, values)` and the language files
- **Uses:**
  - None.

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/contracts.ts`, `engines/core/seed.ts`, `engines/core/log.ts`, `engines/kinds.ts`
- `client/src/engineering/i18n/t.ts`, `i18n/en.json`, `i18n/pseudo.json` (generated)
- `client/src/engineering/lesson/blocks.ts`
- `scripts/engineering/lesson.schema.json`, `scripts/engineering/check.mjs`, `package.json` script `engineering:check`
- `content/engineering/languages.json`, `rules.json`, `content/engineering/glossary/en.json`, `content/engineering/misconceptions/en.json`, `superseded.json` (replaced standards, `FEATURES.md` A2)
- `client/src/engineering/adapters/` (empty folder with its README rule)

## Steps

1. Write `contracts.ts` exactly as `CONTRACTS.md`.
2. Write the seeded random (xoshiro128**), clock and id helpers, `engines/core/math.ts` (deterministic `exp`, `ln` and fixed-point helpers from exactly-specified operations only), the event log with `seq` and `action`, canonical serialisation (RFC 8785) and `replay(record)` utilities.
3. A lint rule forbidding approximate `Math` functions, `Date` and `Math.random` in `engines/*/core/`, and the cross-browser determinism harness: fixed seeds run in Chromium, Firefox and WebKit must give byte-identical canonical event logs (`RISKS.md` R38).
4. `scripts/engineering/i18n-xliff.mjs`: export lessons and interface words to XLIFF 2.0 and import them back, checking blocks and placeholders (`RISKS.md` R39).
5. Write `kinds.ts` and its test (an emitted kind must be registered).
6. Write `t()` on intl-messageformat (adapter) with English fallback and the pseudo-language generator.
7. Write the block parser and the lesson schema; write `check.mjs` with every rule in `LESSON-SPEC.md` §6, and a fixture lesson that breaks each rule.
8. Add `engineering:check` and `check-plan.mjs` to CI.

## Tests and checks

- Unit tests for seed, math (against reference values), log, canonical form, replay, `t()` (plurals, values, fallback), the parser, the XLIFF round trip.
- The determinism harness passes on a fixture engine in all three browsers.
- Each checker rule fails its fixture and passes the good fixture.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- `npm test`, client typecheck, build, `engineering:check` and `check-plan.mjs` pass in CI.

## Out of scope

- Any engine logic, view or page.

## Hand-off

- List the new files in `TECH.md` §2 if the layout changed.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
