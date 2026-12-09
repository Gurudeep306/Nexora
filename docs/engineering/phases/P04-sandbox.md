# P04 — Sandbox: the server framework, in the browser and in Node

**Status:** done (`nexora:server`, the Sandbox engine, fixture apps identical in the Sandbox, Node and three browsers; `engines/sandbox/README.md`). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p04-sandbox-<timestamp>`.
**Pull request title:** `Engineering P04: Sandbox: the server framework, in the browser and in Node`.

## Goal

Build `nexora:server` (C4) and the Sandbox engine that runs an app inside jsrun and answers as a `SiteHandler` (C3), as `ENGINES.md` §1 specifies.

## Before you start

- **Depends on:** P02 (Foundations: contracts, content format, checker), P03 (jsrun: JavaScript with every step recorded). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P05, P06, P11.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §1
  - `CONTRACTS.md` C3, C4

## Contracts

- **Provides:**
  - `nexora:server` (C4), as a jsrun host module and as a Node module
  - `Sandbox.app(files)` → a `SiteHandler` (C3) plus its events
- **Uses:**
  - C2
  - C3
  - jsrun (P03)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/sandbox/server.js` (plain JavaScript; the framework)
- `engines/sandbox/engine.ts`
- `tests/fixtures/engineering/apps/` (small test apps; the real shop is P12)
- `tests/engineering-sandbox*.test.js`

## Steps

1. Write the framework: routing with parameters, middleware in order, body parsing (URL-encoded, JSON), cookies, `store()`.
2. Emit the events of `ENGINES.md` §1 with causes.
3. Wrap an app as a `SiteHandler`.
4. Run the same fixture apps in Node directly and compare every response byte for byte.
5. Clear messages for unsupported calls; no network access.

## Tests and checks

- Routing, middleware order, error handling, store behaviour.
- Fixture apps: Sandbox and Node give identical responses.
- Runaway handlers stop at the step limit.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass in CI.

## Out of scope

- The shop (P12); the lab server routes (P05 provides the base).

## Hand-off

- Register event kinds.
- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
