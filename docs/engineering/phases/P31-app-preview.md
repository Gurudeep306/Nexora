# P31 — App preview and export

**Status:** done ([Gurudeep306/Nexora#357](https://github.com/Gurudeep306/Nexora/pull/357)). **Branch:** `claude/eng-p31-app-preview-<timestamp>`.
**Pull request title:** `Engineering P31: App preview and export`.

## Goal

Let learners run the pages they build against their own Sandbox server, and export the whole product as a normal project (`ENGINES.md` §9).

## Before you start

- **Depends on:** P04 (Sandbox: the server framework, in the browser and in Node), P05 (Nexora Browser and the lab server base). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P06, P11, P16, P19, P22.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §9
  - `CONTRACTS.md` C3, C4

## Contracts

- **Provides:**
  - The preview frame (sandboxed, no shared origin) with `fetch` routed through the Browser model to the Sandbox
  - Export as a folder that runs under Node
- **Uses:**
  - C3
  - C4
  - Sandbox (P04)
  - Browser (P05)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/preview/`
- `scripts/engineering/export-template/`
- `tests/engineering-preview*.test.js`

## Steps

1. Preview frame and message bridge for `fetch`.
2. Export: pages, server, `nexora:server` as a plain Node file, schema, tests, README with run and deploy steps.
3. Prove isolation: the frame cannot read the site's storage or cookies.

## Tests and checks

- A fixture product behaves the same in the preview and exported under Node; isolation tests.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass.

## Out of scope

- Module 14 content (P32).

## Hand-off

- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
