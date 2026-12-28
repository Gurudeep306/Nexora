/*
  One PostgreSQL for the whole page, started when somebody first runs something.
  Every editor on the page has its own tables: when another one takes its turn,
  the database is loaded again and what that editor had changed is run again. A
  query that takes too long is stopped by ending the thread it runs in.
*/
import { statements } from './lens/tokens.ts'
import type { Answered, Asked } from './fill.ts'
import type { Problem, Verdict } from './judge.ts'
import type { Ran, TableInfo } from './lab.ts'
import type { Trace } from './lens/trace.ts'
import type { Job } from './worker.ts'

const LIMIT = 10_000
/** The first start fetches PostgreSQL (about 5 MB); a slow phone needs time for it. */
const START = 120_000

export class Stopped extends Error {}

let worker: Worker | undefined
let ready: Promise<void> | undefined
let count = 0
let owner: Bench | undefined
const waiting = new Map<number, { ok: (v: unknown) => void; no: (e: Error) => void }>()

function start(): Promise<void> {
  if (ready) return ready
  const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  worker = w
  owner = undefined
  ready = new Promise<void>((ok, no) => {
    const fail = (why: string) => {
      if (worker === w) stop()
      no(new Error(why))
    }
    const timer = setTimeout(() => fail('PostgreSQL did not start in time. Check your connection and try again.'), START)
    w.onmessage = (e: MessageEvent<{ ready?: true; failed?: string; id: number; value?: unknown; error?: string }>) => {
      const m = e.data
      if (m.ready || m.failed !== undefined) {
        clearTimeout(timer)
        if (m.ready) ok()
        else fail(`PostgreSQL could not start on this device: ${m.failed}`)
        return
      }
      const p = waiting.get(m.id)
      waiting.delete(m.id)
      if (m.error === undefined) p?.ok(m.value)
      else p?.no(new Error(m.error))
    }
    w.onerror = () => {
      clearTimeout(timer)
      fail('PostgreSQL could not be loaded. Check your connection and try again.')
    }
  })
  return ready
}

function stop() {
  worker?.terminate()
  worker = ready = owner = undefined
  for (const p of waiting.values()) p.no(new Stopped('The query was stopped.'))
  waiting.clear()
}

async function ask<T>(job: Job, limit = LIMIT): Promise<T> {
  await start()
  const id = ++count
  return new Promise<T>((ok, no) => {
    const timer = setTimeout(() => {
      stop()
      no(new Stopped(`Stopped after ${limit / 1000} seconds. The query may never end, or pair far too many rows: look for a join without its condition, or a recursion without a last round.`))
    }, limit)
    const end = <A,>(f: (x: A) => void) => (x: A) => {
      clearTimeout(timer)
      f(x)
    }
    waiting.set(id, { ok: end(ok as (v: unknown) => void), no: end(no) })
    worker!.postMessage({ ...job, id })
  })
}

// One job after another, also from different editors.
let line: Promise<unknown> = Promise.resolve()
const queue = <T,>(f: () => Promise<T>): Promise<T> => {
  const next = line.then(f, f)
  line = next.catch(() => undefined)
  return next
}

/** The tables of one editor. */
export class Bench {
  readonly data: string
  /** Scripts that may have changed something, in order. */
  private past: string[] = []
  constructor(data: string) {
    this.data = data
  }
  private async mine() {
    await start()
    if (owner === this) return
    await ask({ op: 'open', data: this.data })
    owner = this
    for (const s of this.past) await ask({ op: 'run', sql: s })
  }
  run = (sql: string) =>
    queue(async () => {
      await this.mine()
      const r = await ask<Ran>({ op: 'run', sql })
      // A script that failed may have changed something before its error, but not when it only reads.
      if (r.outcomes.some((o) => !/^(SELECT|EXPLAIN|SHOW|VALUES)$/.test(o.command)) || (r.error && statements(sql).some((s) => !/^[(\s]*(select|values|table|explain|show)\b/i.test(s.text)))) this.past.push(sql)
      return r
    })
  tables = () => queue(async () => (await this.mine(), ask<TableInfo[]>({ op: 'tables' })))
  trace = (sql: string) => queue(async () => (await this.mine(), ask<Trace | { no: string }>({ op: 'trace', sql })))
  /** Runs on tables of its own; what the learner changed is loaded again when it is next needed. */
  check = (problem: Problem, sql: string) =>
    queue(async () => {
      await start()
      owner = undefined
      return ask<Verdict>({ op: 'check', problem, data: this.data, sql }, LIMIT * 2)
    })
  reset = () =>
    queue(async () => {
      this.past = []
      if (owner === this) owner = undefined
    })
  get changed() {
    return this.past.length > 0
  }
}

/** The answers a figure file needs, for /viz-lab: a lesson's figures come with theirs from the notes build. */
export const answerFigure = (asked: Asked, data: string) =>
  queue(async () => {
    await start()
    owner = undefined
    return ask<Partial<Answered>>({ op: 'answer', asked, data }, LIMIT * 2)
  })

/** Fetches PostgreSQL before it is needed: when somebody begins to write. */
export const warm = () => void start().catch(() => undefined)
/** The learner presses Stop. */
export const halt = stop
