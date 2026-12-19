/*
  A lesson's story as a record that can be played again (FEATURES.md B2–B3,
  CONTRACTS.md C2): the Browser model drives a site served by the Sandbox,
  and both engines' events are merged into one run (merge.ts). The same
  record always gives the same run, so:

  - the time scrubber can trust that the run up to step n is exactly what
    playing the first n actions gives (tests/engineering-why.test.js checks
    it on every fixture);
  - a knob (FEATURES.md B3) is a change to `knobs` and a new play of the same
    record, same seed, so the only change on screen is the knob's;
  - two worlds (B2) are two records that differ in one thing.

  Pure of React. The Sandbox is passed in (`deps.sandbox`) because the
  browser loads its framework with Vite and node reads it from disk.
*/
import type { EngineEvent, RunRecord, SiteHandler } from '../../contracts.ts'
import type { SandboxApp, SandboxOptions } from '../../engines/sandbox/engine.ts'
import { nexoraBrowser, BROWSER_VERSION, type Asking, type BrowserAction } from '../../engines/browser/core/browser.ts'
import { merger, stepsByAction } from '../merge.ts'
import { machineEngine, MACHINE_VERSION, type MachineAction } from '../../engines/machine/core/engine.ts'
import { assemble } from '../../engines/machine/core/machine.ts'
import { JSRUN_VERSION } from '../../engines/jsrun/version.ts'
import type { StepRange } from '../run.ts'

/** One step of a story: a browser action, or several started together. */
export type StoryAction = BrowserAction | BrowserAction[]

/** What a story plays on: the lesson's server files and which host they answer. */
export interface StoryInputs {
  /** the app's files and entry, run by the Sandbox */
  files: Record<string, string>
  entry: string
  /** the host the app answers on, e.g. "shop.example" */
  host: string
  /**
   * Be the system (P40): the learner plays the host. No code answers it; each
   * request waits for a `respond` action in the record (roles/server.ts).
   */
  played?: boolean
}

/**
 * A story's record. `engine` is the lead engine (the Browser model), and the
 * knobs go to it: `latencyMs` (each round trip) and `laxByDefault` (cookies
 * without SameSite count as Lax), see ENGINES.md §3.
 */
export interface StoryRecord extends RunRecord {
  engine: 'browser'
  inputs: StoryInputs
  actions: StoryAction[]
}

/**
 * A story on the toy machine (Module 15, P42): no browser and no server, only
 * the machine's 16 cells and the learner's steps. The cells may be written as
 * a person reads them ('add 14') or as numbers.
 */
export interface MachineStoryRecord extends RunRecord {
  engine: 'machine'
  inputs: { cells: (number | string)[] }
  actions: MachineAction[]
}

/**
 * A story of one small program (Module 15, lesson 15-03): jsrun reads it
 * (its words, then its tree) and runs it, with nothing else on the stage.
 * `steps` cuts the story after that many steps (a prediction's pause).
 */
export interface ProgramStoryRecord extends RunRecord {
  engine: 'jsrun'
  inputs: { files: Record<string, string>; entry: string; module: false; steps?: number }
  actions: []
}

/** Every kind of story a lesson scene plays. */
export type SceneStory = StoryRecord | MachineStoryRecord | ProgramStoryRecord

/** The file a program story keeps its program in. */
export const PROGRAM_FILE = 'main.js'

export function programStory(source: string): ProgramStoryRecord {
  return { engine: 'jsrun', engineVersion: JSRUN_VERSION, seed: 1, inputs: { files: { [PROGRAM_FILE]: source }, entry: PROGRAM_FILE, module: false }, knobs: { read: true }, actions: [] }
}

/**
 * A program's story steps: reading its words, building its tree (or the
 * SyntaxError that stopped the reader), then a step for each statement run
 * and one more where a function of the program is called, so that what a
 * line works out before the call is its own step. Events keep their order;
 * only `action` (the story step, from 1) is given to them here.
 */
export function programSteps(events: readonly EngineEvent[]): EngineEvent[] {
  let action = 0
  return events.map((e) => {
    if (e.kind === 'code.words' || e.kind === 'code.tree' || e.kind === 'code.line' || e.kind === 'call.enter' || action === 0 || (e.kind === 'error' && events[e.seq - 1]?.kind === 'code.words')) action += 1
    return { ...e, action }
  })
}

/** Plays a program story: jsrun with its reading recorded, then the steps it ran. */
export async function playProgram(record: ProgramStoryRecord): Promise<StoryRun> {
  // loaded only when a program plays (QuickJS is large)
  const { jsrun } = await import('../../engines/jsrun/host.ts')
  const engine = jsrun()
  await engine.start({ ...record, inputs: { files: record.inputs.files, entry: record.inputs.entry, module: false } })
  let events = programSteps(engine.events())
  engine.stop()
  const cut = record.inputs.steps
  if (cut !== undefined) events = events.filter((e) => e.action <= cut)
  return { files: { ...record.inputs.files }, steps: stepsByAction(events), events }
}

export function machineStory(cells: (number | string)[], actions: MachineAction[], knobs: RunRecord['knobs'] = {}): MachineStoryRecord {
  return { engine: 'machine', engineVersion: MACHINE_VERSION, seed: 1, inputs: { cells: [...cells] }, knobs, actions: [...actions] }
}

/** The machine's cells as numbers ('add 14' → 62). */
export const machineCells = (cells: readonly (number | string)[]): number[] => cells.map((c) => (typeof c === 'number' ? c : assemble([c])[0]))

/** Plays a machine story: one story step per action, the machine's start being step 1. */
export async function playMachine(record: MachineStoryRecord): Promise<StoryRun> {
  const engine = machineEngine()
  await engine.start({ ...record, inputs: { cells: machineCells(record.inputs.cells) } })
  const events = [...engine.events()]
  engine.stop()
  return { files: {}, steps: stepsByAction(events), events }
}

export interface StoryDeps {
  sandbox(options: SandboxOptions): Promise<SandboxApp>
  /** other sites the story reaches (a test fake, another origin) */
  sites?: Record<string, SiteHandler>
}

export interface StoryRun {
  files: Record<string, string>
  steps: StepRange[]
  events: EngineEvent[]
  /** a played host's request still waiting for the learner's answer */
  asking?: Asking | null
}

/** A story record with its version filled in. */
export function storyRecord(inputs: StoryInputs, actions: StoryAction[], options: { seed?: number; knobs?: RunRecord['knobs'] } = {}): StoryRecord {
  return { engine: 'browser', engineVersion: BROWSER_VERSION, seed: options.seed ?? 1, inputs, knobs: options.knobs ?? {}, actions }
}

/** The same record with other knob values (a knob turned: same seed, same actions). */
export function withKnobs(record: StoryRecord, knobs: RunRecord['knobs']): StoryRecord {
  return { ...record, knobs: { ...record.knobs, ...knobs } }
}

/** The same record cut after its first `n` actions (what the scrubber's "run to n" means). */
export function firstActions<R extends SceneStory>(record: R, n: number): R {
  // a program has no learner actions: its story is cut after n steps
  if (record.engine === 'jsrun') return { ...record, inputs: { ...record.inputs, steps: Math.max(0, n) } }
  return { ...record, actions: record.actions.slice(0, Math.max(0, n)) }
}

/** Play a story: start both engines from the record and play its actions in order. */
export async function playStory(record: SceneStory, deps: StoryDeps): Promise<StoryRun> {
  if (record.engine === 'machine') return playMachine(record)
  if (record.engine === 'jsrun') return playProgram(record)
  const { files, entry, host, played } = record.inputs
  // A played host has no app: the learner answers (Be the system).
  const app = played ? null : await deps.sandbox({ files, entry, seed: record.seed })
  const run = merger()
  let action = 0
  // The browser's engine is built before its site handler can be called, so the handler reads it late.
  const box: { browser: ReturnType<typeof nexoraBrowser> | null } = { browser: null }
  // The app is reached through this handler, so the server's events land between the browser's send and receive.
  const served: SiteHandler = async (req) => {
    if (box.browser) run.take('browser', box.browser.events(), action)
    const res = await app!.handler(req)
    run.take('sandbox', app!.events(), action)
    return res
  }
  const browser = nexoraBrowser({ sites: { ...(deps.sites ?? {}), ...(app ? { [host]: served } : {}) }, played: played ? [host] : [] })
  box.browser = browser
  await browser.start({ ...record, actions: [] })
  for (const step of record.actions) {
    action += 1
    await (Array.isArray(step) ? Promise.all(step.map((a) => browser.act(a))) : browser.act(step))
    run.take('browser', browser.events(), action)
  }
  const asking = browser.state().asking
  browser.stop()
  app?.stop()
  const events = run.events()
  return { files: { ...files }, steps: stepsByAction(events), events, ...(played ? { asking } : {}) }
}

/** The events of a run that belong to its first `n` actions (the scrubber's "state at step n"). */
export function throughAction(events: readonly EngineEvent[], n: number): EngineEvent[] {
  return events.filter((e) => e.action <= n)
}
