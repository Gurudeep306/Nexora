/*
  Nexora Engineering: the shared contracts, as code.

  This file and docs/engineering/CONTRACTS.md must stay identical in meaning.
  Changing a contract means changing CONTRACTS.md first, in its own pull
  request, and every phase that names it (CONTRACTS.md, introduction).

  C1 (code rules) is enforced by tooling, not types: strict, erasable
  TypeScript only; relative imports name their extension; engine cores use
  no DOM, network, Date or Math.random and only the exactly specified Math
  functions (scripts/engineering/lint-cores.mjs, run by
  `npm run engineering:check`); third-party imports live only in
  client/src/engineering/adapters/.
*/

// ---- C2. Events and runs ----

/** A place in a code file. Lines and columns start at 1. */
export interface CodeRef {
  file: string
  line: number
  col?: number
}

/** Why an event happened: an earlier event, a line of code, or a rule. */
export interface Cause {
  /** seq of an earlier event in the same run */
  event?: number
  line?: CodeRef
  /** a rule id from content/engineering/rules.json (each has its source) */
  rule?: string
}

/** One thing an engine did. Values only; never prose. */
export interface EngineEvent {
  /** 0, 1, 2… in the order they happened */
  seq: number
  /** index of the learner action (RunRecord.actions) that caused it; 0 = the run's start */
  action: number
  /** simulated time in microseconds; 0 for engines without time */
  t: number
  /** registered in engines/kinds.ts, e.g. 'http.request' */
  kind: string
  /** the code that caused it, when code did */
  at?: CodeRef
  data: Record<string, unknown>
  cause?: Cause
}

/** The engines a run can belong to. */
export type EngineName = 'sandbox' | 'browser' | 'db' | 'jsrun' | 'sim' | 'git' | 'map' | 'wire' | 'machine'

/** Everything needed to replay a run exactly. */
export interface RunRecord {
  engine: EngineName
  /** semver of the engine (RISKS.md R22) */
  engineVersion: string
  seed: number
  /** engine-specific: files, SQL script, design, recording name… */
  inputs: unknown
  knobs: Record<string, string | number | boolean>
  /** the learner's actions in order (navigate, submit, edit…) */
  actions: unknown[]
}

/** What every engine offers. */
export interface Engine {
  start(record: RunRecord): Promise<void>
  /** one learner action; the events it caused */
  act(action: unknown): Promise<EngineEvent[]>
  /** everything so far */
  events(): readonly EngineEvent[]
  /** same record → identical events */
  replay(record: RunRecord): Promise<readonly EngineEvent[]>
  stop(): void
}

// ---- C3. HTTP messages between the Browser model and a site ----

export interface HttpRequest {
  method: string
  /** absolute, e.g. 'https://shop.example/orders' */
  url: string
  /** in order; names as sent */
  headers: [name: string, value: string][]
  body: Uint8Array
}

export interface HttpResponse {
  status: number
  headers: [name: string, value: string][]
  body: Uint8Array
}

/** Anything that answers requests: a Sandbox app, the lab server, a test fake. */
export type SiteHandler = (req: HttpRequest) => Promise<HttpResponse>

// ---- C4. The server module, `nexora:server` ----

/** What `import { server, store } from 'nexora:server'` gives lesson and learner code. */
export interface ServerModule {
  server(): App
  store<T extends object>(name: string): Store<T>
}

export interface App {
  get(path: string, ...handlers: Handler[]): void
  post(path: string, ...handlers: Handler[]): void
  put(path: string, ...handlers: Handler[]): void
  patch(path: string, ...handlers: Handler[]): void
  delete(path: string, ...handlers: Handler[]): void
  options(path: string, ...handlers: Handler[]): void
  /** middleware, in order */
  use(...handlers: Handler[]): void
}

export type Handler = (req: Req, res: Res, next: () => void) => void | Promise<void>

export interface Req {
  method: string
  path: string
  url: string
  params: Record<string, string>
  query: Record<string, string>
  /** lower-case names */
  headers: Record<string, string>
  header(name: string): string | undefined
  cookies: Record<string, string>
  /** parsed for URL-encoded and JSON bodies */
  // oxlint-disable-next-line typescript/no-explicit-any -- the contract says `any`: learner code reads any field
  body: any
}

export interface Res {
  status(code: number): Res
  header(name: string, value: string): Res
  cookie(name: string, value: string, options?: CookieOptions): Res
  send(body?: string | Uint8Array): void
  json(value: unknown): void
  redirect(status: number, location: string): void
}

export interface CookieOptions {
  path?: string
  domain?: string
  maxAge?: number
  secure?: boolean
  httpOnly?: boolean
  sameSite?: 'Strict' | 'Lax' | 'None'
}

export interface Store<T> {
  /** ids '1', '2', … in order */
  insert(value: T): T & { id: string }
  get(id: string): (T & { id: string }) | undefined
  list(): (T & { id: string })[]
  update(id: string, patch: Partial<T>): void
  remove(id: string): void
  /** keyed records (e.g. idempotency keys) */
  set(key: string, value: T): void
}

// ---- C5. Views ----

/** A story step: a range of event seqs, from the lesson's scenes. */
export interface StoryStep {
  from: number
  to: number
}

export interface ViewProps {
  /** the whole run */
  events: readonly EngineEvent[]
  /** story steps as seq ranges, from the lesson's scenes */
  steps: readonly StoryStep[]
  /** the current story step (an index into steps) */
  step: number
  /** seq of the selected event */
  selected?: number
  /** selection is shared by every view on the stage */
  onSelect(seq: number): void
  /** 'en', 'hi', … */
  lang: string
  reducedMotion: boolean
}

/** The translate function views receive (`t(id, values)`, i18n/t.ts). */
export type Translate = (id: string, values?: Record<string, unknown>) => string

/** Every view also exports this: the same information as translated lines, for screen readers (UX.md §5). */
export type StepList = (events: readonly EngineEvent[], steps: readonly StoryStep[], step: number, t: Translate) => string[]

// ---- C6. Lesson content ----

/** What a language file parses to (lesson/blocks.ts): blocks keyed by their markers. */
export interface LessonBlocks {
  blocks: Record<string, string>
}

/** Message ids: interface words, step-list lines, Why-chain rules, words in a lesson's views. */
export type MessageId = `eng.ui.${string}` | `eng.event.${string}` | `eng.rule.${string}` | `eng.label.${string}.${string}`

// ---- C7. The server API (src/routes/engineering.js) ----

/** Signed-in members only, except the lab (`/lab/*`, RISKS.md R13) and device error reports (anonymous); the studio routes are staff only. */
export const ENGINEERING_API = [
  { method: 'GET', path: '/api/engineering/progress' },
  { method: 'POST', path: '/api/engineering/lessons/:id/predictions' },
  { method: 'GET', path: '/api/engineering/lessons/:id/variant' },
  { method: 'POST', path: '/api/engineering/lessons/:id/check' },
  { method: 'POST', path: '/api/engineering/lessons/:id/ai-check' },
  { method: 'POST', path: '/api/engineering/lessons/:id/drill' },
  { method: 'POST', path: '/api/engineering/lessons/:id/complete' },
  { method: 'POST', path: '/api/engineering/placement/:module' },
  { method: 'POST', path: '/api/engineering/ask' },
  { method: 'GET', path: '/api/engineering/me/export' },
  { method: 'DELETE', path: '/api/engineering/me' },
  { method: 'POST', path: '/api/engineering/me/join' },
  { method: 'GET', path: '/api/engineering/daily' },
  { method: 'POST', path: '/api/engineering/daily' },
  { method: 'POST', path: '/api/engineering/labs/:module/submit' },
  { method: 'GET', path: '/api/engineering/labs/:module/result' },
  { method: 'POST', path: '/api/engineering/lessons/:id/deeper' },
  { method: 'POST', path: '/api/engineering/errors' },
  { method: 'GET', path: '/api/engineering/studio/check/:source/:id' },
  { method: 'GET', path: '/api/engineering/studio/health' },
  { method: 'POST', path: '/api/engineering/studio/health' },
  { method: 'GET', path: '/api/engineering/repo' },
] as const

/** GET /api/engineering/lessons/:id/variant: my check's current seeded variant (C6). */
export interface CheckVariant {
  /** my check tries so far: each try gets a new variant */
  n: number
  seed: string
  /** the values that fill the text ({name} in a block) */
  values: Record<string, string | number>
}
/** GET /api/engineering/daily: today's incident in India, the same for everyone. */
export interface DailyIncident {
  /** YYYY-MM-DD, Asia/Kolkata */
  day: string
  case: string
  version: number
  /** the lesson whose code the case runs, and where "Learn why" goes */
  lesson: string
  values: Record<string, string | number>
  minutes: number
  answered?: { option: string; correct: boolean; answer: string }
  streak?: { current: number; best: number; todayDone: boolean }
}
/** POST /api/engineering/errors: an engine or view failed on the learner's device. Anonymous; never the learner's code or answers. */
export interface DeviceError {
  lesson: string
  step: string
  engine: string
  version: string
  /** the error's class, e.g. "TypeError" */
  name: string
  /** at most 5 function names from our own code */
  frames: string[]
}
/** One check of the weekly health job (staff page). */
export interface HealthCheck {
  name: string
  ok: boolean
  detail?: string
}
export interface HealthReport {
  at: string
  ok: boolean
  /** the workflow run's address */
  run: string
  checks: HealthCheck[]
}

/*
  Request and answer bodies as C7 names them. The tables (eng_progress,
  eng_predictions, eng_checks, eng_ai_checks, eng_drills, eng_placement,
  eng_labs, eng_deeper) belong to the server and are not typed here.
*/

/** One lesson I started, in GET /api/engineering/progress. */
export interface LessonProgress {
  version: number
  state: 'started' | 'done'
  /** predict step ids answered */
  predictions: string[]
  /** ai-check step ids answered */
  ai: string[]
  /** my best check score, 0–1, or null before the first try */
  check: number | null
  /** drill ids answered */
  drills: string[]
  /** when it was marked done (ms), or null */
  doneAt: number | null
}
export interface PlacementProgress {
  passed: boolean
  at: number
}
export interface ProgressAnswer {
  lessons: Record<string, LessonProgress>
  placement: Record<string, PlacementProgress>
}
export interface PredictionBody {
  step: string
  /** an option id, or a value for a prediction without options */
  option: string | number
}
export interface CheckBody {
  /** question id → the option picked */
  answers: Record<string, string>
}
/** Why each answer is right or wrong: the option picked, the right one, and the block id of the picked option's reason. */
export interface Reason {
  picked: string | null
  answer: string
  correct: boolean
  why: string | null
}
export interface CheckAnswer {
  /** how many were right */
  correct: number
  reasons: Record<string, Reason>
}
export interface AiCheckBody {
  step: string
  /** the option the learner picked as the mistake */
  answer: string
}
export interface AiCheckAnswer {
  ok: boolean
  correct: boolean
}
export interface DrillBody {
  drill: string
  /** the learner's own words, typed or spoken (at most 4,000 characters) */
  answer: string
}
export interface OkAnswer {
  ok: boolean
}
/** 409 from POST /lessons/:id/complete: what is still to do (step ids, "check", "drill"). */
export interface MissingAnswer {
  missing: string[]
}
export interface PlacementBody {
  answers: Record<string, string>
}
export interface PlacementAnswer {
  passed: boolean
  correct: number
  total: number
  reasons: Record<string, Reason>
}
/** POST /api/engineering/ask: an answer, or a notice (an eng.ui.ask.* message id); `left` is the questions left today. */
export type AskAnswer =
  | { answer: string; left: number }
  | { notice: string; left?: number }

/** POST /api/engineering/labs/:module/submit: the learner's lab work, path → text. */
export interface LabSubmitBody {
  files: Record<string, string>
}
export type LabState = 'none' | 'queued' | 'running' | 'done' | 'error'
/** One hidden test that failed: its id, a message id (eng.ui.lab.*) and values from the learner's own work. Never a variant's seed, inputs or expected result. */
export interface LabFailure {
  test: string
  message: string
  values?: Record<string, string | number>
}
export interface LabReport {
  passed: number
  total: number
  failures: LabFailure[]
}
/** GET /api/engineering/labs/:module/result: my latest submission. */
export interface LabResult {
  state: LabState
  /** passed variants ÷ all, 0–1 */
  score?: number
  report?: LabReport
}
/** POST /api/engineering/lessons/:id/deeper: a practice answer, recorded, never proof. */
export interface DeeperBody {
  problem: string
  answer: unknown
}
/** true or false for a problem with an automatic check; null for one with a model answer only. */
export interface DeeperAnswer {
  correct: boolean | null
}

// ---- C8. The "Ask about this" snapshot ----

export interface AskSnapshot {
  lesson: string
  step: number
  lang: string
  /** the learner's words */
  question: string
  /** with its Why chain, resolved to rule ids and lines */
  selected?: EngineEvent
  why?: Cause[]
  /** sent as data, fenced (RISKS.md R10) */
  code?: { file: string; text: string; line?: number }
}
