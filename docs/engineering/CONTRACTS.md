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
  engine: string            // 'sandbox' | 'browser' | 'db' | 'jsrun' | 'sim' | 'git' | 'map' | 'wire'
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
  block markers (`LESSON-SPEC.md` §3); the parser lives in
  `client/src/engineering/lesson/blocks.ts` and is used by the player, the
  checker and the studio alike.
- Message ids: `eng.ui.<key>` (interface words), `eng.event.<kind>` (step-list
  lines), `eng.rule.<id>` (Why-chain rules), `eng.label.<scene>.<key>`
  (words in a lesson's views).

## C7. The server API (`src/routes/engineering.js`)

Signed-in members only, except the lab (`/lab/*`, `RISKS.md` R13).

| Method and path | Body | Answer |
|---|---|---|
| `GET /api/engineering/progress` | — | every lesson's state for me |
| `POST /api/engineering/lessons/:id/predictions` | `{ step, option }` | `{ ok }` (recorded once per step) |
| `POST /api/engineering/lessons/:id/check` | `{ answers }` | `{ correct, reasons }` |
| `POST /api/engineering/lessons/:id/ai-check` | `{ answer }` | `{ ok }` |
| `POST /api/engineering/lessons/:id/complete` | — | `{ ok }`, or 409 until earned |
| `POST /api/engineering/ask` | the snapshot (C8) | `{ answer }` |
| `GET /api/engineering/me/export` | — | all my learning data as JSON |
| `DELETE /api/engineering/me` | — | deletes all my learning data |

Tables (core store, `docs/ops/DATA_SPLIT.md`): `eng_progress (user_id,
lesson_id, version, state, read_at, done_at)`, `eng_predictions (user_id,
lesson_id, step, option, correct, at)`, `eng_checks (user_id, lesson_id,
answers, score, at)`.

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
