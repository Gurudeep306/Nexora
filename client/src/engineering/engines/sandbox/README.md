# The Sandbox: the course's server, running in the browser

A lesson's server app, with every step recorded, answering real HTTP messages
(`docs/engineering/ENGINES.md` §1). Built in phase P04 on jsrun (P03).

## How it works

```
HttpRequest ─► Sandbox.app().handler ─► jsrun action: nexora:server.__dispatch(request)
                                          │  the app's middleware and handler run, every step recorded
HttpResponse ◄─ bytes from http.response ◄┘  events: http.request … route.match … mw.* … handler.enter … db.* … http.response
```

- **`server.js`** is the framework `nexora:server` (`CONTRACTS.md` C4), in
  plain JavaScript with no platform parts. It has its own URL splitting, form
  and cookie parsing, UTF-8 (the WHATWG Encoding Standard's decoder, checked
  against `TextDecoder`) and base64, because QuickJS has none of them. So the
  same file runs:
  - inside jsrun, loaded as the host module `nexora:server` and not recorded,
    while the learner's code around it is recorded;
  - in plain Node, for the lab server and for the tests that compare the two.
- **`engine.ts`** is `Sandbox.app({ files, entry, seed, maxSteps })`. It
  starts jsrun with the app's files, turns each request into one jsrun
  action that calls `__dispatch`, and builds the `HttpResponse` (C3) from the
  exact bytes in the `http.response` event. In the page it runs jsrun in its
  Web Worker (`workerRunner`); in Node it runs jsrun directly.
- **Each request gets its own step budget** (jsrun's `budgetPerAction`). If a
  handler runs past it, the handler is stopped, the request gets a 503 with
  no body, and `limit.hit` says why. The app then stays stopped until it is
  restarted (`setFile`).
- **`setFile(name, source)`** is the learner's edit: the server restarts
  with the new file, and its stores start empty, as a real restart does.

## The framework's surface (Express style, from its public documentation)

| Kind | Supported |
|---|---|
| **app** | `get`, `post`, `put`, `patch`, `delete`, `options`, each with a path (`/orders/:id`) and one or more handlers; `use(...handlers)` for middleware on every request (paths in `use` are not supported) |
| **req** | `method`, `path`, `url`, `params`, `query`, `headers` (lower-case names), `header(name)`, `cookies`, `body` (parsed for URL-encoded forms and JSON; any other body is text) |
| **res** | `status(code)`, `header(name, value)`, `cookie(name, value, options)`, `send(body)`, `json(value)`, `redirect(status, location)` (the status comes first), `statusCode`, `headersSent` |
| **errors** | a thrown error, a rejected `async` handler or `next(err)` skips to the error handlers (4 arguments). With none, the answer is 500, or the error's `status` |
| **stores** | `store(name)`: `insert` (ids `'1'`, `'2'`, … in order), `get`, `list`, `update`, `remove`, `set(key, value)`. Rows go in and out as copies |

Defaults:

| Case | What the framework does |
|---|---|
| `send(string)` | `text/html; charset=utf-8` |
| `json` | `application/json; charset=utf-8` |
| Every answer | carries `Content-Length` |
| No route matches | 404 `Cannot <METHOD> <path>` |
| A JSON body that can't be read | 400 |

Anything else on `req` or `res` (`res.sendFile`, `req.ip`, …) throws a
`TypeError` that says what is supported. The app has no network: jsrun
offers no `fetch`, sockets or files.

## Events

| Kind | Data | Cause |
|---|---|---|
| `http.request` | `method`, `url`, `path`, `headers`, `body` (text) | — |
| `route.match` | `route` (`GET /orders/:id`), `params` | the request |
| `mw.enter` / `mw.exit` | `name`, `index` | the request / the middleware's entry |
| `handler.enter` | `name`, `route` | the route match |
| `error.thrown` / `error.handled` | `name`, `message` | the request / the error |
| `db.insert`, `db.get`, `db.list`, `db.update`, `db.remove`, `db.set` | `store`, `id`/`key`, `row`/`found`/`count` | the request |
| `http.response` | `status`, `reason`, `headers`, `body` (text), `raw` (the exact bytes, base64) | the request |

The handler's own lines come from jsrun as usual (`code.line`, `var.set`,
`call.enter`, …), so a view can show the request travelling through the
app's own code.

## How to debug it

- **Run an app in Node** to see what the framework itself answers. Point the
  app's `nexora:server` import at `server.js` and call `__dispatch`; the
  `nodeApp` helper in `tests/engineering-sandbox.test.js` does exactly that.
- **When the Sandbox and Node disagree**, the first test in that file names
  the app, the request, and whether the status, the headers or the body
  differs.
- **When a request never answers**, look for `limit.hit` or `error` in the
  events. A handler that never calls `send`/`json`/`redirect` gets a 503 with
  no `http.response` event.

## How to extend it

- **A new `req`/`res` feature**:
  1. Add it to `server.js`, and to `REQ_FIELDS`/`RES_FIELDS` so the guard
     lets it through.
  2. Change `CONTRACTS.md` C4 first, in its own pull request: it is a
     contract.
- **A new event**:
  1. `emit(kind, data, causeKind)` in `server.js`.
  2. Register the kind in `engines/kinds.ts`, with its message in
     `i18n/en.json`.
- **A new fixture app**: add a folder under
  `tests/fixtures/engineering/apps/` with `server.js` and `requests.json`. It
  then runs in the Sandbox, in Node, and in every browser through the Worker,
  each checked byte for byte.

## Tests

- `tests/engineering-sandbox.test.js`:
  - every fixture app answers the same in the Sandbox and in Node, byte for byte;
  - routing, forms and Post/Redirect/Get;
  - event order and causes;
  - errors and the error handler;
  - unsupported calls, and no network;
  - runaway handlers (and the per-request budget);
  - restarts, the store, and UTF-8 against `TextDecoder`;
  - replay, and the Worker runner.
- `scripts/engineering/jsrun-browser.mjs` (CI, all three browsers): every
  fixture app through the real Worker, identical to Node byte for byte.
