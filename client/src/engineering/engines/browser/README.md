# Nexora Browser: the browser model

A browser that does what the standards say a browser does, and records each
decision as an event (`docs/engineering/ENGINES.md` §2). Built in phase P05.
It talks to sites only through `SiteHandler` (`CONTRACTS.md` C3): a Sandbox
app, the lab server, or a test's own function.

## How it works

```
action (navigate, click, submit, reload, answer, back, forward, fetch, wait,
respond, raw)
  │
  ▼
browser.ts ─ builds the request ─► cookies.ts (which cookies go, and why not the others)
  │                                cors.ts    (page fetch(): preflight, CORS check)
  │                                h1.ts      (the site's HTTP/1.1 reader for raw requests, RFC 9112)
  ▼
cache.ts ─ fresh? stale? revalidate? ─► SiteHandler (the site) ─► cookies.ts stores Set-Cookie
  │
  ▼
redirects.ts (301/302/303/307/308, the method change) ─► html.ts reads the page: links and forms
```

| File | What it follows | Checked by |
|---|---|---|
| `core/url.ts` | RFC 3986 (parse, resolve, remove dot segments); origins and schemeful sites | every RFC 3986 §5.4 example |
| `core/cookies.ts` | RFC 6265bis: dates, domain and path matching, Set-Cookie parsing, the storage model, retrieval order, SameSite, prefixes | 228 web-platform-tests cookie cases (`scripts/engineering/wpt/cookies.mjs`) |
| `core/cache.ts` | RFC 9111 (a private cache), the Fetch request cache modes, RFC 5861 stale-while-revalidate | the HTTP cache tests (`scripts/engineering/wpt/cache-tests.mjs`): 247 pass, no required test fails |
| `core/redirects.ts` | RFC 9110 §15.4 and Fetch's redirect count | unit tests and the differential suite |
| `core/cors.ts` | Fetch: safelisted methods and headers, the preflight and its cache, the CORS check, exposed headers | unit tests through the engine |
| `core/html.ts` | the HTML standard's form submission (entry list, URL-encoded, multipart, text/plain) | unit tests and the differential suite |
| `core/time.ts` | calendar arithmetic on integers, so cores never use `Date` | every day from 1600 to 2600 against `Date` |
| `core/browser.ts` | the engine: history, ask before resending, events | the engine tests and the differential suite |

Every decision carries its rule (`cause.rule`, an id in
`content/engineering/rules.json` with its source and a plain sentence in
`i18n/en.json`), so a view can say why: why a cookie was refused, why the
cache asked the server, why CORS blocked a response.

## Using it

```ts
import { NexoraBrowser } from './core/browser.ts'
const b = NexoraBrowser.create({ sites: { 'shop.example': handler }, seed: 1 })
await b.navigate('https://shop.example/cart')
await b.submit('#pay', { qty: '2' })   // a form by selector; values by field name or '#id'
await b.reload()                       // after a POST: emits reload.confirm and waits
await b.answer(false)                  // the learner's answer
await b.fetch('https://api.example/items', { method: 'PUT', headers: [['Content-Type', 'application/json']] })
b.state()                              // url, history, cookies, cache, the clock
```

`nexoraBrowser(options)` is the plain `Engine` (C2): `start(record)` runs a
`RunRecord` whose `actions` are the same actions as objects, and `replay`
gives identical events for the same record.

Selectors are small on purpose: `#id`, `a`, `form`, `a:nth-of-type(2)`,
`form:nth-of-type(2)`, `a[href="/x"]`.

**Time** is simulated: it starts at 2026-01-01 00:00 UTC (as in jsrun), moves
by the knob `latencyMs` (default 20) per round trip and by `wait` actions.
Cookies expire and cache entries go stale on this clock.

**Knobs:** `latencyMs`, and `laxByDefault` (cookies without SameSite count as
Lax across sites; RFC 6265bis leaves this to the browser, and Chrome and Edge
do it).

## Events

| Kind | Data | Cause |
|---|---|---|
| `nav.start` | `url`, `method`, `how` (address, link, form, reload) | |
| `form.submit` | `url`, `method`, `enctype`, `entries` | |
| `request.build` | `method`, `url`, `headers`, `body`, `cookies` (sent), `left` (name and rule), `sameSite` | |
| `http.send` / `http.receive` | the request / the response as the site saw it | |
| `http.reject` / `http.extra` | a typed (`raw`) request the site's HTTP/1.1 layer refused (`status`, `why`, `text`) / bytes left after it | the `h1-*` rule |
| `cookie.set` / `cookie.reject` | the cookie / its name and line | the rule |
| `cache.hit` / `cache.miss` / `cache.revalidate` / `cache.bypass` / `cache.store` | `url` and details | the rule |
| `redirect.follow` | `status`, `from`, `to`, `method`, `nextMethod` | the rule |
| `history.push` / `history.replace` / `history.traverse` | the entry | |
| `page.load` | `url`, `status`, `title`, `links`, `forms` | |
| `reload.confirm` / `reload.answer` | the entry's method / the answer | `http-safe-methods` |
| `fetch.start` / `fetch.done` | page `fetch()` and what the page may read | |
| `cors.preflight` / `cors.allow` / `cors.block` | the request | the rule |
| `nav.error` | `error` (bad-url, too-many-redirects, no-such-link, no-such-form, bad-location) | |
| `time.advance` | `ms`, `now` | |

## Where it differs from real browsers

It follows the standards; real browsers sometimes do not. The differential
suite (`scripts/engineering/differential/`) runs the pilot's scenarios in the
model and in Chromium, Firefox and WebKit against the lab server, and every
difference is listed with what each side did in
`content/engineering/browser-differences.json`. Lessons show those as
recorded facts.

Not modelled (on purpose): partial content (206 and Range), HEAD responses
updating stored GETs, `immutable`, Vary normalisation of language lists, and
scripts in pages (pages never run code; the view shows them in a sandboxed
frame).

## How to debug it

- **Read the events.** Every decision is one event with its rule; the first
  surprising one is where to look.
- **A cookie case:** `node scripts/engineering/wpt/cookies.mjs` prints each
  failing WPT case with what it expected and what the model kept.
- **A cache case:** `node scripts/engineering/wpt/cache-tests.mjs --id <test-id>`
  runs one cache test (the ids are in `tests/fixtures/engineering/cache-tests/tests/`).
- **A browser difference:** `node scripts/engineering/differential/run.mjs --json out.json`
  writes every observation, model and browsers side by side.

## How to extend it

- A new behaviour gets its rule first: an id in `content/engineering/rules.json`
  with its source, and its sentence `eng.rule.<id>` in `i18n/en.json`.
- A new event kind is registered in `engines/kinds.ts` with its step-list line
  `eng.event.<kind>`; then run `node scripts/engineering/i18n-pseudo.mjs`.
- Cores take time, randomness and the network as inputs (lint rule C1): no
  `Date`, `Math.random` or `fetch` in `core/`.
- A new scenario for the differential suite goes in
  `scripts/engineering/differential/scenarios.mjs`; run it, and list any
  difference with its evidence or fix the model.
