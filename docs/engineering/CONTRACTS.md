# Nexora Engineering — the shared contracts

The exact shapes that let phases be built independently. A phase that
**provides** a contract implements it exactly; a phase that **uses** one may
rely on nothing beyond what is written here. Until the provider exists, the
user builds against a fake that follows this file (every phase's tests use
such fakes). Changing a contract means changing this file first, in its own
pull request, and updating every phase that names it.

All TypeScript below is the real source of `client/src/engineering/contracts.ts`
(created in phase P02); this file and that one must stay identical in meaning.

## C1. Code rules for engine and contract files

- TypeScript, strict, **erasable syntax only** (no `enum`, no `namespace`, no
  parameter properties): the client's tsconfig already sets
  `erasableSyntaxOnly`, and Node runs these files directly in the server tests.
- Relative imports name the file with its extension (`./events.ts`), as
  `allowImportingTsExtensions` allows; type-only imports use `import type`
  (`verbatimModuleSyntax`).
- Engine cores (everything under `engines/<name>/core/`) use no DOM, no
  React, no `window`, no network, no `Date.now()` or `Math.random()`: only
  their inputs and the seeded helpers in `engines/core/seed.ts`. This keeps
  them deterministic and testable in Node.
- **Identical results in every browser.** The ECMAScript standard leaves
  functions like `Math.exp`, `Math.log`, `Math.pow` and `Math.sin`
  approximate, and V8, SpiderMonkey and JavaScriptCore return different last
  bits (`RISKS.md` R38). Engine cores therefore never call them. They use
  only `+ - * /`, `Math.sqrt`, `Math.floor`, `Math.round`, `Math.abs`,
  `Math.min`/`Math.max` and integer operations (all exactly specified), and
  the deterministic functions in `engines/core/math.ts` (our own `exp`,
  `ln`, and fixed-point helpers built only from those). Simulated time is an
  integer number of microseconds. The random generator is our own
  (xoshiro128**, 32-bit integer operations). A lint rule and the
  cross-browser determinism test (P02) enforce this. Code run inside jsrun is
  unaffected: QuickJS carries its own maths library inside WebAssembly, so
  it is identical everywhere.
- Third-party imports only inside `client/src/engineering/adapters/`.

## C2. Events and runs

```ts
/** A place in a code file. Lines and columns start at 1. */
export interface CodeRef { file: string; line: number; col?: number }

/** Why an event happened: an earlier event, a line of code, or a rule. */
export interface Cause {
  event?: number            // seq of an earlier event in the same run
  line?: CodeRef
  rule?: string             // a rule id from content/engineering/rules.json (each has its source)
}

/** One thing an engine did. Values only; never prose. */
export interface EngineEvent {
  seq: number               // 0, 1, 2… in the order they happened
  action: number            // index of the learner action (RunRecord.actions) that caused it; 0 = the run's start
  t: number                 // simulated time in microseconds; 0 for engines without time
  kind: string              // registered in engines/kinds.ts, e.g. 'http.request'
  at?: CodeRef              // the code that caused it, when code did
  data: Record<string, unknown>
  cause?: Cause
}

/** Everything needed to replay a run exactly. */
export interface RunRecord {
  engine: string            // 'sandbox' | 'browser' | 'db' | 'jsrun' | 'sim' | 'git' | 'map' | 'wire' | 'machine'
  engineVersion: string     // semver of the engine (RISKS.md R22)
  seed: number
  inputs: unknown           // engine-specific: files, SQL script, design, recording name…
  knobs: Record<string, string | number | boolean>
  actions: unknown[]        // the learner's actions in order (navigate, submit, edit…)
}

/** What every engine offers. */
export interface Engine {
  start(record: RunRecord): Promise<void>
  act(action: unknown): Promise<EngineEvent[]>   // one learner action; the events it caused
  events(): readonly EngineEvent[]                // everything so far
  replay(record: RunRecord): Promise<readonly EngineEvent[]>  // same record → identical events
  stop(): void
}
```

**Story steps are not an engine's business.** An engine reports what
happened (events) and which action caused it; the lesson's `scenes.ts`
groups events into the story steps the step bar counts (each step is a range
of `seq`), so the same run can be told as different stories.

**Canonical form.** When a run is stored, compared or signed, its record and
events are serialised with the JSON Canonicalization Scheme (RFC 8785), so the
same run always produces the same bytes.

**Event kinds** are registered once in `client/src/engineering/engines/kinds.ts`:
for each kind, the engine that emits it, the shape of its `data`, and the
message id its step-list line uses (`eng.event.<kind>`). A test fails if an
engine emits an unregistered kind.

## C3. HTTP messages between the Browser model and a site

```ts
export interface HttpRequest {
  method: string
  url: string                         // absolute, e.g. 'https://shop.example/orders'
  headers: [name: string, value: string][]   // in order; names as sent
  body: Uint8Array
}
export interface HttpResponse {
  status: number
  headers: [name: string, value: string][]
  body: Uint8Array
}
/** Anything that answers requests: a Sandbox app, the lab server, a test fake. */
export type SiteHandler = (req: HttpRequest) => Promise<HttpResponse>
```

The Browser model (P05) talks to sites only through `SiteHandler`; the
Sandbox (P04) provides one per app. Neither imports the other.

## C4. The server module, `nexora:server`

What lesson and learner server code imports. The same API exists in the
Sandbox (inside jsrun) and in Node (on the lab server).

```ts
export function server(): App
export function store<T extends object>(name: string): Store<T>

interface App {
  get(path: string, ...handlers: Handler[]): void
  post(path: string, ...handlers: Handler[]): void
  put(path: string, ...handlers: Handler[]): void
  patch(path: string, ...handlers: Handler[]): void
  delete(path: string, ...handlers: Handler[]): void
  options(path: string, ...handlers: Handler[]): void
  use(...handlers: Handler[]): void            // middleware, in order
}
type Handler = (req: Req, res: Res, next: () => void) => void | Promise<void>
interface Req {
  method: string; path: string; url: string
  params: Record<string, string>; query: Record<string, string>
  headers: Record<string, string>              // lower-case names
  header(name: string): string | undefined
  cookies: Record<string, string>
  body: any                                    // parsed for URL-encoded and JSON bodies
}
interface Res {
  status(code: number): Res
  header(name: string, value: string): Res
  cookie(name: string, value: string, options?: CookieOptions): Res
  send(body?: string | Uint8Array): void
  json(value: unknown): void
  redirect(status: number, location: string): void
}
interface CookieOptions { path?: string; domain?: string; maxAge?: number; secure?: boolean; httpOnly?: boolean; sameSite?: 'Strict' | 'Lax' | 'None' }
interface Store<T> {
  insert(value: T): T & { id: string }         // ids '1', '2', … in order
  get(id: string): (T & { id: string }) | undefined
  list(): (T & { id: string })[]
  update(id: string, patch: Partial<T>): void
  remove(id: string): void
  set(key: string, value: T): void             // keyed records (e.g. idempotency keys)
}
```

Anything else a learner calls fails with a message naming what is not
supported (`ENGINES.md` §1).

## C5. Views

```ts
export interface ViewProps {
  events: readonly EngineEvent[]   // the whole run
  steps: readonly { from: number; to: number }[]   // story steps as seq ranges, from the lesson's scenes
  step: number                     // the current story step (an index into steps)
  selected?: number                // seq of the selected event
  onSelect(seq: number): void      // selection is shared by every view on the stage
  lang: string                     // 'en', 'hi', …
  reducedMotion: boolean
}
```

Every view also exports `stepList(events, steps, step, t)`: the same information as
translated lines, for screen readers (`UX.md` §5). Views never call engines;
the stage passes events in. This is why views can be built from fixture event
logs before any engine exists.

## C6. Lesson content

- `lesson.json` follows `scripts/engineering/lesson.schema.json`
  (`LESSON-SPEC.md` §3).
- Language files parse to `{ blocks: Record<string, string> }` keyed by the
  block markers (`LESSON-SPEC.md` §3), starting with the lesson's `title`;
  the parser lives in
  `client/src/engineering/lesson/blocks.ts` and is used by the player, the
  checker and the studio alike.
- A lesson's `deeper` part ("Go deeper", `UNIVERSITY.md` §2) and a
  module's lab (`content/engineering/<module>/lab.json`, `UNIVERSITY.md` §4)
  follow the same schema (`$defs/deeper` and `$defs/lab`). A lab's hidden
  tests are server code (`src/engineering/labs/<module>.js`), never content
  the browser can load.
- A module's **placement check** ("I already know this", `PEDAGOGY.md` §4)
  is `content/engineering/<module>/placement/placement.json`, following
  `$defs/placement` of the same schema: `{ module, version, pass, questions }`,
  where `pass` is the share of questions to get right (0–1) and each question
  is `{ id, options, answer }` like a lesson's check. Its `en.md` has the
  blocks `placement` (one line on what passing does), each question id, and
  `<id>.<option>` and `<id>.<option>.why`.
- **Seeded variants** (`VALUE.md` V2, phase P33). A lesson's `params` give
  each value its range (`{ "int": [min, max] }` or `{ "oneOf": [...] }`). A
  check question whose `answer` is `"variant"` is worked out for each
  variant by the lesson's `variants.ts`, which exports one function per such
  question, `(values, engines) => Promise<option[]>`: the options that are
  right for those values, found by running the engines. It may also export
  `values(values) => Record<string, string | number>`, values worked out from
  the drawn ones (a total, the second request's status). Block text names a
  value as `{name}`. A variant is drawn from a seed (a string) with the
  shared generator (`client/src/engineering/variants/`), and refused when a
  question has no right option or more than one, or two of its options read
  the same once the values are in; the next seed (`<seed>#1`, `#2`, … up to
  `#19`) is tried then. The same seed always gives the same variant, in the
  browser and on the server. A lesson without `params` has one variant, its
  own text.
- A **daily incident** is `content/engineering/daily/<id>/`: `case.json`
  (`{ id, version, module, lesson, params, options, answer, minutes }`, where
  `lesson` is the published lesson whose code files the case runs and links
  to, and `answer` is an option or `"variant"`), `en.md` (blocks `title`,
  `case`, each option and `<option>.why`, and `explain`) and `variants.ts`
  as above (one function, `answer`, given that lesson's files). The day
  is the date in India (Asia/Kolkata); the day's case is the one at
  `fnv1a("eng-daily:<day>") mod n` of the cases in id order, and its seed is
  `eng-daily:<day>`, so everyone gets the same case on the same day.
- Message ids: `eng.ui.<key>` (interface words), `eng.event.<kind>` (step-list
  lines), `eng.rule.<id>` (Why-chain rules), `eng.label.<scene>.<key>`
  (words in a lesson's views).

## C7. The server API (`src/routes/engineering.js`)

Signed-in members only, except the lab (`/lab/*`, `RISKS.md` R13).

| Method and path | Body | Answer |
|---|---|---|
| `GET /api/engineering/progress` | — | `{ lessons, placement }`: for each lesson I started, `{ version, state, predictions, ai, check, drills, doneAt }` (`state` is `started` or `done`; `predictions`, `ai` and `drills` list the step or drill ids answered; `check` is my best score 0–1 or null); for each module, `{ passed, at }` |
| `POST /api/engineering/lessons/:id/predictions` | `{ step, option }` | `{ ok }` (recorded once per step) |
| `GET /api/engineering/lessons/:id/variant` | — | `{ n, seed, values }`: my check's current variant (C6, seeded variants). `n` counts my check tries; each try gets a new variant. `values` fill the text; a lesson without `params` answers `{ n, seed, values: {} }` |
| `POST /api/engineering/lessons/:id/check` | `{ answers, variant? }` (`variant`: the `n` the page showed, at most my current one; left out, the current one) | `{ correct, reasons }`, graded against that variant's own answers |
| `POST /api/engineering/lessons/:id/ai-check` | `{ step, answer }` (the option the learner picked as the mistake: an `ai-check` step has `options` and an `answer`, C6) | `{ ok, correct }` (recorded once per step) |
| `POST /api/engineering/lessons/:id/drill` | `{ drill, answer }` (an Explain-back answer in the learner's own words, typed or spoken; at most 4,000 characters) | `{ ok }`; the model answer is shown after |
| `POST /api/engineering/lessons/:id/complete` | — | `{ ok }`, or 409 `{ missing }` until earned: a prediction for every `predict` step, an answer for every `ai-check` step, the check answered (any score) and at least one drill answer (`LESSON-SPEC.md` §2). Marked once, at the current lesson version |
| `POST /api/engineering/placement/:module` | `{ answers }` | `{ passed, correct, total, reasons }`; passing gives the module's lessons their expert form (`LESSON-SPEC.md` §2). Recorded every time; the best stands |
| `POST /api/engineering/ask` | the snapshot (C8) | `{ answer, left }` (`left`: questions left in today's fair share), or `{ notice, left? }` with a message id (`eng.ui.ask.*`) when the question is off topic, the answer would give away a step's answer (Leak Guard) or no free model answered; 400 `{ error }` for a bad snapshot; 429 `{ error, limit }` once the daily share is used. Never names the model |
| `GET /api/engineering/me/export` | — | all my learning data as JSON |
| `DELETE /api/engineering/me` | — | deletes all my learning data |
| `POST /api/engineering/me/join` | `{ lessons, placement }`: what the player's device store kept for a visitor before they signed in (`PRESENTATION.md` §4, "try before signing up"); per lesson its `predictionAnswers`, `aiAnswers`, `checks` (`{ answers, at, seed? }`, `seed` the device's own variant), `drillAnswers` (`{ drill, answer, at }`), `state` and `doneAt`, and per module its placement `tries` (`{ answers, at }`); at most 512 KB | `{ ok, joined: { lessons, done, placement } }`. Nothing is trusted as sent: every answer is checked and graded by the same rules as a live answer, the first answer already on the server still stands, a lesson becomes done only when the server finds it earned, and sending the same data twice adds nothing. The page then clears the device copy. Not used for a learner who keeps their learning on their device (`RISKS.md` R15) |
| `GET /api/engineering/daily` | — (no sign-in needed) | `{ day, case, version, lesson, values, minutes }`: today's incident in India (C6), the same for everyone; signed in, also `answered` (`{ option, correct, answer }` once I have answered today) and `streak` (`{ current, best, todayDone }`) |
| `POST /api/engineering/daily` | `{ day, option }` | `{ correct, answer, streak }`; today's case only (400 for another day or an unknown option), once a day (409 after that). A right answer adds 10 XP to the site's XP (`user_stats`) |
| `POST /api/engineering/labs/:module/submit` | `{ files }` (path → text, the learner's lab work) | `{ state: "queued" }` (202); 409 while one of mine is queued or running; 400 for an unknown module or files over the lab's limits |
| `GET /api/engineering/labs/:module/result` | — | `{ state, score?, report? }`, my latest submission: `state` is `none`, `queued`, `running`, `done` or `error`; `score` is passed variants ÷ all; `report` is `{ passed, total, failures: [{ test, message, values? }] }` |
| `POST /api/engineering/lessons/:id/deeper` | `{ problem, answer }` | `{ correct }`: true or false for a problem with an automatic check, null for one with a model answer only; recorded, never counted as proof |
| `POST /api/engineering/errors` | `{ lesson, step, engine, version, name, frames }`: an engine or view that failed on the learner's device; `name` is the error's class (`TypeError`), `frames` at most 5 function names from our own code. Never the learner's code, answers, message text or who they are | 204; no sign-in needed (anonymous), rate limited; counted per day, never stored per learner (phase P10) |
| `GET /api/engineering/studio/check/:source/:id` | — (staff only; `source` is `course`, `fixture` or `broken`, the fixture lesson broken on purpose) | `{ findings }`: the checker's findings for that lesson (`scripts/engineering/check.mjs`, the same as `engineering:check`) |
| `GET /api/engineering/studio/health` | — (staff only) | `{ report, errors }`: the weekly health job's latest report (`{ at, ok, run, checks: [{ name, ok, detail? }] }` or null) and the device error counts of the last 30 days |
| `POST /api/engineering/studio/health` | `{ report }` (from the weekly health job, with `Authorization: Bearer <ENG_HEALTH_TOKEN>`) | `{ ok }`; 404 when no token is set on the server |
| `GET /api/engineering/repo?url=<address>` | — (signed in; `url` is `https://github.com/<owner>/<repo>`) | the public repository's default branch as a gzip tarball (`application/gzip`), streamed from GitHub's archive host (`codeload.github.com`) and never stored; no redirect is followed. 400 `{ error }` for any other address; 404 `{ error }` when GitHub has no such public repository; 413 `{ error }` when GitHub says the archive is over 20 MB; 504 `{ error }` when nothing has arrived in 20 s. GitHub builds archives as it sends them, usually without a size, so a stream that passes 20 MB or 20 s after it has begun is cut off (the status is already sent); the browser counts the bytes itself and reports a cut archive the same way; 429 `{ error, limit }` past the daily limit (10 a day). For the Project map's "your own project" (phase P11, `RISKS.md` R24) |

**Lesson checks are learning, not proof.** The player has the lesson's
content, answer keys included (a prediction must run the stage at once), so
the server grades checks and decides completion, but a determined learner
could read a key. Proof comes from labs judged on the server, below
(`RISKS.md` R46). A learner who keeps their learning on their device
(`RISKS.md` R15) uses the same rules in the browser and the server holds
nothing for them.

**Labs are judged on the server** (`RISKS.md` R46): the server runs the
lab's engines in Node against seeded hidden variants. A variant's seed,
inputs and expected results never leave the server: a failure names only
the hidden test's id, a message id (`eng.ui.lab.*`) and values the learner's
own work produced. One submission per learner at a time, a short queue,
and a step and time limit per run. "Go deeper" answers are practice: the
browser checks them for instant feedback, the server records them, and
neither the Proof page nor readiness reads them.

Tables (core store, `docs/ops/DATA_SPLIT.md`): `eng_progress (user_id,
lesson_id, version, state, read_at, done_at)`, `eng_predictions (user_id,
lesson_id, step, option, correct, at)`, `eng_checks (user_id, lesson_id,
answers, score, at)`, `eng_ai_checks (user_id, lesson_id, step, answer,
correct, at)`, `eng_drills (user_id, lesson_id, drill, answer, at)`,
`eng_placement (user_id, module, answers, score, passed, at)`, `eng_labs (user_id, module, version, seed, state,
score, report, at)`, `eng_deeper (user_id, lesson_id, problem, answer,
correct, at)`, `eng_daily (user_id, day, case_id, version, option, correct, at)` (one row a day; a right answer's XP reaches `user_stats` by a trigger, like solved problems), `eng_ask (user_id, day, n)` (questions asked per day, a count only: the questions themselves are never stored), `eng_repo (user_id, day, n)` (repositories fetched per day, a count only: never which). Staff and the health job (logs store): `eng_errors (day, lesson, step, engine, version, name, frames, n)` (anonymous counts) and `eng_health (at, ok, report)`.

## C8. The "Ask about this" snapshot

```ts
export interface AskSnapshot {
  lesson: string; step: number; lang: string
  question: string                  // the learner's words
  selected?: EngineEvent            // with its Why chain, resolved to rule ids and lines
  why?: Cause[]
  code?: { file: string; text: string; line?: number }   // sent as data, fenced (RISKS.md R10)
}
```
