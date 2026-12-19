# wire: your own connection, live (P29)

The `wire` engine is the course's live view of the learner's own connection
(`docs/engineering/ENGINES.md` §4, `FEATURES.md` B13). Unlike the other
engines it does not simulate anything: it measures and asks the real world,
and labels everything it shows **Live**. "What if…" is the one model in it,
labelled **Model**.

## The parts

| Where | What |
|---|---|
| `src/engineering/dns-message.js` | Our DNS message parser and builder (RFC 1035 §4, EDNS, the record types a lookup meets), every field with its byte range |
| `src/engineering/lab-net.js` | The iterative resolver (root → TLD → the domain's servers, over UDP, TCP when cut short) and the `/lab/net` router: `dns` (Server-Sent Events), `ping`, `panel` |
| `src/engineering/tls-hello.js` | Our ClientHello parser and the hello reader's server (reads the hello, then completes the handshake with Node's TLS) |
| `engines/wire/core/timing.ts` | A Resource Timing entry → DNS, TCP, TLS, waiting and download (`net.timing`); the fresh-connection names |
| `engines/wire/core/sse.ts` | Reads the lookup's event stream, in any pieces |
| `engines/wire/core/whatif.ts` | "What if…": world B from the learner's world A, by named rules (`content/engineering/rules.json`) |
| `engines/wire/core/visit.ts` | A visit as `net.hop` events (one per hop), the Model visit worked out by the protocols' rules (the knobs), the Model lookup from the standards, and a lookup cut into story steps (lane A's ask 4, lesson 00-01) |
| `engines/wire/live.ts` | The page's calls: `panel()`, `measure()`, `lookup()`, `readHello()`; the desktop app path (R34) |
| `deploy/lab-net/` | The server's Caddy with the layer-4 pass-through and the wildcard certificate; `setup.sh`, `rollback.sh` |

Events (C2, registered in `engines/kinds.ts`): `dns.query`, `dns.answer`,
`dns.fail`, `dns.done` from the resolver; `tls.hello`, `net.timing` and
`net.hop` from the page helpers. A lesson scene plays a visit or a lookup with
`visit` or `dns` (`lesson/scene.ts`, `pages/engineering/player/VisitStage.tsx`),
and the Wire view draws both. Their step-list lines are `eng.event.*` in `i18n/en.json`.

## How it is tested

- `tests/engineering-lab-net.test.js`: the parser and builder, the resolver
  walked through a fake world of name servers (`tests/helpers/fake-dns.js`:
  referrals, glue, no glue, CNAMEs across zones, NXDOMAIN, timeouts,
  SERVFAIL, truncation and TCP, private addresses refused, every limit), the
  real UDP and TCP transports on this machine, the router (stream, CORS,
  timing headers, rate limits, the cap at once, DNS resting), and every event
  against its registered shape.
- `tests/engineering-lab-net-captures.test.js`: real messages captured from the
  root servers down (`tests/fixtures/engineering/net/dns-captures.json`),
  each parsed and the resolver replayed over them to the same result.
- `tests/engineering-lab-net-hello.test.js`: real hellos of Chromium, Firefox
  and WebKit (`hellos.json`) field by field; hostile bytes; the reader's server
  with Node's own TLS client, slow hellos and timeouts.
- `tests/engineering-wire-core.test.js`: timings, the stream reader, What if.
- The **Engineering live probes** workflow (weekly and on every change):
  the resolver against the real internet, the hello reader with real
  Chromium, Firefox and WebKit, and `deploy/lab-net/Caddyfile` run for real
  in Caddy built with the same add-ons (`scripts/engineering/caddy-l4-check.mjs`).

## Debugging

- A lookup in a terminal, from any machine that can reach port 53:
  `node scripts/engineering/capture-net.mjs --check` prints every question
  and answer. On the server this is also the "can we reach the DNS" check.
- A browser's hello: `node scripts/engineering/hello-browsers.mjs` (the
  browsers installed here).
- On the server: `curl -s https://nexoraguru.in/lab/net/panel` says which
  probes are live (`live`, `caddy`, `model`, `off`).
- New values in a browser's hello show as `unknown (0x…)`, and the weekly
  workflow's hello test fails: add their names to the tables in
  `tls-hello.js` (from the IANA registries) and refresh `hellos.json` from the
  workflow's log or artifact.

## Extending

- A new record type: a case in `readData` (dns-message.js), a record of it in
  a fake world or the capture, and a test.
- A new "What if…": a scenario in `whatif.ts`, its rules (with sources) in
  `rules.json` and their sentences in `en.json`, and a test that world B
  follows them. World A is never changed.
- Refreshing the captures: run the workflow, then copy its log's
  `CAPTURE-…`/`HELLOS-…` lines or the `live-probe-captures` artifact into
  `tests/fixtures/engineering/net/`.
