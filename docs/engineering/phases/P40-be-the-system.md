# P40 — Be the system: the learner plays a part

**Status:** done. **Branch:** `claude/eng-p40-be-the-system-<timestamp>`.
**Pull request title:** `Engineering P40: Be the system: the learner plays a part`.

## Goal

Let the learner take the place of one component (server, DNS resolver, load balancer, database) while the rest of the system runs for real (`FEATURES.md` B15, `IDEAS.md` N1).

## Before you start

- **Depends on:** P04 (Sandbox: the server framework, in the browser and in Node), P05 (Nexora Browser and the lab server base), P06 (The views kit: stage, step bar, Code pane, Wire, Server, Browser window). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P12, P13, P16, P19.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `FEATURES.md` B15
  - `IDEAS.md` N1
  - `ENGINES.md` §1, §2
  - `CONTRACTS.md` C2, C3

## Contracts

- **Provides:**
  - A learner-driven `SiteHandler` (the learner builds each response in a panel)
  - learner-driven parts for the resolver, the balancer (in sim) and the database (later, with P17)
- **Uses:**
  - C2
  - C3
  - C5

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/roles/`
- `tests/engineering-roles*.test.js`

## Steps

1. A response builder panel (status, headers, body) that answers the Nexora Browser as a `SiteHandler`.
2. The same pattern for the DNS resolver and, when sim exists, the load balancer; the database role after NexoraDB stage 2.
3. Every learner choice is an action in the `RunRecord`, so role-play runs replay, appear in the Why chain, and can be shared.

## Tests and checks

- Learner-built responses drive the Browser model exactly as Sandbox responses do; replays of role-play runs are identical.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; one role-play step works in the pilot lesson's module (Module 2).

## Out of scope

- None.

## Built

- Browser 1.1.0: a played host asks (`role.ask`) and waits for the learner's
  `respond`, checked by the rules `http-status-range` and `http-field-name`;
  out-of-turn actions are refused (`role.refuse`). `story.ts` plays a story
  with `played: true` (no Sandbox), and `SceneDef.play: 'server'` makes a
  lesson step a role-play.
- sim 1.1.0: a played balancer or DNS part asks (`sim.ask`) and pauses until
  `choose`; `auto` hands back to the part's policy.
- `client/src/engineering/roles/` (README there): the response builder
  (presets, status, headers, body, what a real server would do differently),
  `ServerRole`, `SystemRole` (balancer and DNS, with the run's measured
  report), `DatabaseRole` (two sessions' statements run in the learner's
  order on NexoraDB, waits and deadlocks shown).
- The fixture lesson's step `be-1` (Module 2, the refresh warning) plays the
  server in the lesson player; the gallery's "Be the system" section
  (`?section=roles`) shows every role.
- `tests/engineering-roles.test.js`: learner answers drive the Browser model
  exactly as the Sandbox's do; cookies, redirects and the cache follow the
  answers; refusals; replays are identical; the balancer by hand equals the
  policy; DNS TTLs change how often it is asked; the database's waits.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
