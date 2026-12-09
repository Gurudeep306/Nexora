# P39 — Launch readiness: hosting, capacity, rehearsal

**Status:** not started. **Size:** S (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p39-launch-readiness-<timestamp>`.
**Pull request title:** `Engineering P39: Launch readiness: hosting, capacity, rehearsal`.

## Goal

Make sure a successful launch can't overload the server or use up its bandwidth, and that every part degrades gracefully (`RISKS.md` R36, `REVIEW-PERSPECTIVES.md` §10, §13).

## Before you start

- **Depends on:** P29 (Live probes: your own connection), P30 (The hub, module pages, interview practice and the course on the site). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P12, P37.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `RISKS.md` R36, R37
  - `REVIEW-PERSPECTIVES.md` §10, §13
  - `TECH.md` §1 (rule 5)
  - `docs/deploy/SERVER.md`

## Contracts

- **Provides:**
  - `static.nexoraguru.in` on Cloudflare Pages with the engines and large files, published by CI
  - the lab as its own process with memory and concurrency limits
  - load-test results and the launch-day checklist
- **Uses:**
  - the lab (P05, P29)
  - the hub (P30)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `.github/workflows/engineering-static.yml`
- `deploy/engineering/` (the lab service unit, limits)
- `docs/engineering/launch-checklist.md`

## Steps

1. Publish large static files to our Cloudflare Pages project on each release; the site loads them from there with the VM copy as fallback; owner's one-time Cloudflare steps written click by click.
2. Run the lab as a separate service with a memory cap and per-endpoint concurrency limits.
2b. The lab judge (`RISKS.md` R46) runs in that same limited service; the load tests include a burst of lab submissions (the queue stays fair and the site stays fast).
3. Load-test the hub, the live probes and X-ray with autocannon at launch-like traffic on a copy of the server; fix what breaks.
4. Rehearse each failure in `REVIEW-PERSPECTIVES.md` §13 and check the learner sees what the table says.
5. Write the launch-day checklist: what to watch, how to switch heavy features to fallbacks, who to tell.

## Tests and checks

- Load-test targets met; every failure rehearsal shows the planned fallback; static files load from Pages and fall back to the VM.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- The owner reads the checklist and approves Release 1's launch.

## Out of scope

- Moving the site to another server (a site-wide decision).

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
