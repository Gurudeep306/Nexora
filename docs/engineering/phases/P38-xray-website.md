# P38 — X-ray any website

**Status:** not started. **Branch:** `claude/eng-p38-xray-website-<timestamp>`.
**Pull request title:** `Engineering P38: X-ray any website`.

## Goal

Let learners X-ray any public website live: redirects, certificate chain, TLS and HTTP versions, every response header explained, timings (`FEATURES.md` B14), within the limits of `RISKS.md` R35.

## Before you start

- **Depends on:** P29 (Live probes: your own connection), P37 (Discovery and mistakes: share pages, embeds, public concept pages, "Report a mistake"). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P13, P14, P33.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `FEATURES.md` B14
  - `RISKS.md` R35
  - `ENGINES.md` §4

## Contracts

- **Provides:**
  - `/engineering/labs/xray`, its server endpoint, and live share snapshots
- **Uses:**
  - C2
  - C5
  - the lab base (P05)
  - share links (P37)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `src/engineering/xray.js`, `client/src/pages/engineering/labs/Xray.tsx`
- header explanations as message ids in `content/engineering/xray/`

## Steps

1. The fetcher with every limit of R35 (address checks after each redirect, size and time limits, honest user agent, rate limits).
2. Certificate chain and negotiated versions from our side of the connection.
3. Header explanations for caching, cookies and security headers, each citing its standard.
4. The view and the shareable snapshot.

## Tests and checks

- Private, loopback, link-local and metadata addresses refused, including through redirects and DNS that changes between checks; limits enforced; headers explained for a fixture set.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; the owner tries it on a few well-known sites.

## Out of scope

- None.

## Hand-off

- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
