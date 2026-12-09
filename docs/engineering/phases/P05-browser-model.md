# P05 — Nexora Browser and the lab server base

**Status:** done ([Gurudeep306/Nexora#352](https://github.com/Gurudeep306/Nexora/pull/352)). **Size:** L (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p05-browser-model-<timestamp>`.
**Pull request title:** `Engineering P05: Nexora Browser and the lab server base`.

## Goal

Build the visible browser model of `ENGINES.md` §2 and the lab server base, and prove the model against real browsers.

## Before you start

- **Depends on:** P02 (Foundations: contracts, content format, checker). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P03, P04, P06, P16, P19, P22.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §2
  - `CONTRACTS.md` C2, C3
  - `RISKS.md` R1, R2, R11, R13, R18

## Contracts

- **Provides:**
  - `NexoraBrowser` (an `Engine`, C2) that talks to any `SiteHandler` (C3)
  - `src/engineering/lab.js` mounted at `/lab` (safety rules of R13)
- **Uses:**
  - C2
  - C3

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/browser/core/` (history, forms, redirects, cookie jar, cache, origins and CORS)
- `src/engineering/lab.js`, its private-mode exemption for `/lab` only
- `tests/engineering-browser*.test.js`; `scripts/engineering/differential/` (Playwright scenarios run in the model and in Chromium, Firefox, WebKit)
- `scripts/engineering/wpt/` (adapter running the chosen web-platform-tests subsets against the model)

## Steps

1. History entries with method and body; reload; back and forward; forms (URL-encoded and multipart).
2. Ask before repeating an unsafe request (RFC 9110 §9.2.1), as an event the view shows.
3. Redirects with method changes (RFC 9110 §15.4).
4. Cookie jar (RFC 6265 and its update), cache (RFC 9111), origins and CORS with preflight (Fetch standard).
5. The page document: the model keeps the HTML each response produced, and finds its links and forms, which become the learner's possible actions (navigate, submit). P06 shows the page in a sandboxed `<iframe srcdoc>` with scripts off.
6. The lab base: in-memory per-visitor state with a one-hour expiry, caps, rate limits, own cookie names scoped to `/lab`.
7. Differential scenarios for the pilot (refresh after POST, PRG, redirects) and the WPT subsets.

## Tests and checks

- Unit tests per standard area.
- Differential suite: every difference is listed in `content/engineering/browser-differences.json` with evidence, or fixed.
- WPT subsets pass for every area the model claims.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass in CI; the differences file reviewed.

## Out of scope

- `lab.nexoraguru.in` and GitHub Pages (P13); the views (P06).

## Hand-off

- Register event kinds; record any new browser difference as a risk if it affects a lesson.
- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
