/*
  JsRun.start: run JavaScript in jsrun's Worker and read its events as they
  come (ENGINES.md §5).

    const run = JsRun.start({ files: { 'main.js': code }, entry: 'main.js', maxSteps: 50_000, maxMs: 2_000 })
    for await (const batch of run.batches()) …        // events in batches, as they are recorded
    const all = await run.done                          // every event, when the run has finished
    run.stop()                                          // ends the Worker at once (always works)

  The Worker can be replaced (tests pass their own), so the same code runs in
  the page and in Node.
*/
import type { EngineEvent, RunRecord } from '../../contracts.ts'
import type { FromWorker, ToWorker } from './protocol.ts'
import { JSRUN_VERSION } from './host.ts'

export interface JsRunStart {
  files: Record<string, string>
  entry: string
  module?: boolean
  hostModules?: Record<string, string>
  setup?: string
  seed?: number
  maxSteps?: number
  maxMs?: number
}

/** The part of a Worker jsrun needs. */
export interface WorkerLike {
  postMessage(message: ToWorker): void
  onmessage: ((e: { data: FromWorker }) => void) | null
  terminate(): void
}

export interface JsRunHandle {
  /** event batches, in order, until the run finishes */
  batches(): AsyncIterable<EngineEvent[]>
  /** every event, once the run has finished */
  done: Promise<EngineEvent[]>
  /** runs an action (an exported function called as a new task); resolves when its events are in */
  act(action: unknown): Promise<EngineEvent[]>
  /** every event received so far */
  events(): readonly EngineEvent[]
  /** ends the Worker immediately */
  stop(): void
  record: RunRecord
}

export function recordFor(options: JsRunStart): RunRecord {
  return {
    engine: 'jsrun',
    engineVersion: JSRUN_VERSION,
    seed: options.seed ?? 1,
    inputs: { files: options.files, entry: options.entry, module: options.module, hostModules: options.hostModules, setup: options.setup },
    knobs: { ...(options.maxSteps !== undefined ? { maxSteps: options.maxSteps } : {}), ...(options.maxMs !== undefined ? { maxMs: options.maxMs } : {}) },
    actions: [],
  }
}

function defaultWorker(): WorkerLike {
  return new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }) as unknown as WorkerLike
}

export const JsRun = {
  start(options: JsRunStart, makeWorker: () => WorkerLike = defaultWorker): JsRunHandle {
    return JsRun.startRecord(recordFor(options), makeWorker)
  },

  /** Runs a full record (other engines, such as the Sandbox, build their own). */
  startRecord(record: RunRecord, makeWorker: () => WorkerLike = defaultWorker): JsRunHandle {
    const worker = makeWorker()
    const all: EngineEvent[] = []
    const queue: EngineEvent[][] = []
    let wake: (() => void) | null = null
    let finished = false
    let finish!: (events: EngineEvent[]) => void
    let fail!: (e: Error) => void
    const done = new Promise<EngineEvent[]>((res, rej) => {
      finish = res
      fail = rej
    })
    let nextAct = 0
    const acts = new Map<number, { from: number; resolve: (e: EngineEvent[]) => void }>()

    worker.onmessage = ({ data }) => {
      if (data.type === 'events') {
        all.push(...data.events)
        queue.push(data.events)
      } else if (data.type === 'started') {
        finished = true
        finish(all)
      } else if (data.type === 'acted') {
        const a = acts.get(data.id)
        acts.delete(data.id)
        a?.resolve(all.slice(a.from))
      } else if (data.type === 'failed') {
        finished = true
        fail(new Error(data.message))
      }
      wake?.()
    }
    worker.postMessage({ type: 'start', record })

    return {
      record,
      done,
      events: () => all,
      async *batches() {
        for (;;) {
          while (queue.length) yield queue.shift() as EngineEvent[]
          if (finished) return
          await new Promise<void>((r) => (wake = r))
          wake = null
        }
      },
      act(action) {
        const id = ++nextAct
        record.actions.push(action)
        return new Promise((resolve) => {
          done.then(() => {
            acts.set(id, { from: all.length, resolve })
            worker.postMessage({ type: 'act', action, id })
          })
        })
      },
      stop() {
        finished = true
        worker.terminate()
        wake?.()
      },
    }
  },
}
