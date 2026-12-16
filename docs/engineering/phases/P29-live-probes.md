# P29 — Live probes: your own connection

**Status:** done (the server step, `deploy/lab-net/setup.sh`, waits for the owner: `OWNER-REVIEW.md`). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p29-live-probes-<timestamp>`.
**Pull request title:** `Engineering P29: Live probes: your own connection`.

## Goal

Build the lab's live probes (`ENGINES.md` §4, `FEATURES.md` B13): the iterative DNS resolver, the TLS hello reader and the timing endpoints, so learners see their own connection live.

## Before you start

- **Depends on:** spike S11 done (`RISKS.md`), P05 (Nexora Browser and the lab server base). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P06, P07, P08, P11, P16, P19, P22.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §4
  - `FEATURES.md` B13
  - `RISKS.md` R13, R25, R34
  - spike S11's result
  - `docs/deploy/SERVER.md`

## Contracts

- **Provides:**
  - `/lab/net/dns?name=` (a stream of real queries and answers)
  - the TLS hello reader on its lab address
  - `Timing-Allow-Origin` on lab endpoints
  - events for the Wire view
- **Uses:**
  - C2
  - the lab base (P05)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `src/engineering/lab-net.js`, `src/engineering/dns-message.js` (our DNS message parser and builder), `src/engineering/tls-hello.js` (our ClientHello parser)
- deployment notes for the lab address (`docs/deploy/SERVER.md`)
- `tests/engineering-lab-net*.test.js`

## Steps

1. DNS message parser and builder, tested against captured real messages.
2. Iterative resolver from a root server, with validation, private-range refusal, rate limits and timeouts.
3. ClientHello parser, tested against real hellos from Chromium, Firefox and WebKit (Playwright).
4. Rebuild Caddy with its layer-4 add-on (caddy-l4, via xcaddy) so `hello.lab.nexoraguru.in` reaches our code unread on port 443 while every other name is served as today; the owner's server steps written click by click, with a rollback to the current Caddy.
5. The fresh-connection probe: wildcard DNS and a wildcard certificate for `*.probe.nexoraguru.in` through a Cloudflare API token limited to DNS edits (the owner creates it; stored sealed on the server).
6. Timing headers (`Timing-Allow-Origin`, CORS for the site and the desktop app's origin); the hub's live panel data endpoint; "What if…" scenarios built from the learner's own timings.
7. The desktop app path: direct requests from the app window, labelled (`RISKS.md` R34).

## Tests and checks

- Parsers against real captured messages; resolver limits; a hello from each browser parsed field by field.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; on the real server the probes work, or the Model fallback of R25 is chosen and recorded.

## Where it stands (2026-12-16)

Built, all in one pull request:

- Step 1: `src/engineering/dns-message.js`, tested against real messages
  captured from the root servers down (`tests/fixtures/engineering/net/dns-captures.json`).
- Step 2: the resolver and `/lab/net/dns` (Server-Sent Events), with
  validation, private-range refusal, rate limits, a cap on lookups at once,
  timeouts and query limits; `/lab/net/ping` and `/lab/net/panel`.
- Step 3: `src/engineering/tls-hello.js`, tested with the real hellos of
  Chromium, Firefox and WebKit; the reader's server finishes the handshake itself.
- Step 4: `deploy/lab-net/Caddyfile`, `setup.sh` (with automatic rollback)
  and `rollback.sh`; the Caddyfile was run for real in Caddy built with
  caddy-l4 (`scripts/engineering/caddy-l4-check.mjs`, weekly in CI).
- Step 5: the `*.probe` names in the same Caddyfile (Cloudflare DNS
  challenge; the owner makes the token).
- Step 6: `Timing-Allow-Origin` and CORS for the site and the app's origin;
  the panel's data; "What if…" (`engines/wire/core/whatif.ts`) on the
  learner's own timings.
- Step 7: `engines/wire/live.ts` measures from the app's window and labels it (R34).
- The **Engineering live probes** workflow runs it all against the real
  internet and real browsers every week.

Waiting for the owner: the two DNS records, the Cloudflare token and the one
command on the server (`OWNER-REVIEW.md`). Until then the panel reports
`hello` as `model` and `fresh` as `off`, and lane A's lessons use the Model
replay for those parts (HANDOFF.md §4, ask 1).

## Out of scope

- The views (P06) and the hub (P30).

## Hand-off

- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
