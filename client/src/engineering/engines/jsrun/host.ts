/*
  jsrun's host (ENGINES.md §5): runs a lesson's JavaScript in QuickJS with
  every step recorded, and follows the Engine contract (CONTRACTS.md C2).

  A run's record:
    inputs: { files: { 'main.js': '…', 'pages.js': '…' }, entry: 'main.js',
              module?: true, hostModules?: { 'nexora:server': '…' } }
    knobs:  { maxSteps?: 50000, maxMs?: 2000, instrument?: true, budgetPerAction?: false, threads?: false, read?: false }
            (budgetPerAction: each action gets the full step budget again, as a
            server answering many requests needs)
            (instrument: false runs the same code unrecorded: the plain half of
            the test262 comparison)
            (read, 1.3.0: before the entry file runs, record how it was read:
            `code.words`, its words, then `code.tree`, its tree, both from
            core/read.ts; a program the reader cannot read stops at that
            point with its SyntaxError, before any line runs)
    seed:   Math.random's seed (Date reads a virtual clock from 2026-01-01 UTC)
    actions: [{ type: 'call', module: './main.js', export: 'handle', args: [...] }, …]

  start() runs the entry file and then the event loop until nothing is left
  (every microtask, then each timer in time order). Each action runs one more
  task (an exported function called with JSON-able arguments) and the loop
  again. Events come out in batches through `onEvents`, and all of them
  through `events()`.

  The loop, one turn at a time: run the script or a task; then every
  microtask, one job at a time (each is a `microtask.run`); then the next
  timer task. Timers live on a virtual clock in microseconds, so a run takes
  the same steps and the same simulated time on every device.

  Limits: steps (counted inside the engine, so deterministic), a wall-clock
  time limit as a safety net, memory and stack size. A limit stops the code
  with an error it cannot catch and records `limit.hit`.
*/
import type { Engine, EngineEvent, RunRecord } from '../../contracts.ts'
import { createVm, type JsVm } from '../../adapters/quickjs.ts'
import { eventLog, type EventLog } from '../core/log.ts'
import { runRecord } from '../core/replay.ts'
import { KINDS, type KindRegistry } from '../kinds.ts'
import { instrument, InstrumentError, type StepInfo } from './core/instrument.ts'
import { readTree, readWords } from './core/read.ts'
import { DEFAULT_START_MS, preludeSource } from './prelude.ts'

import { JSRUN_VERSION } from './version.ts'
export { JSRUN_VERSION }

export interface JsRunInputs {
  files: Record<string, string>
  entry: string
  /** run the files as ES modules (default) or the entry as a classic script */
  module?: boolean
  /** modules other engines provide (nexora:server …), as source code; not recorded */
  hostModules?: Record<string, string>
  /** a classic script run after the prelude and before the entry, not recorded (a test harness, shared helpers) */
  setup?: string
}

export interface JsRunOptions {
  /** receives events in batches as the run goes */
  onEvents?: (events: EngineEvent[]) => void
  /** the kinds registry (tests may pass their own) */
  registry?: KindRegistry
  /** wall clock for the time limit (the page's performance.now; injectable for tests) */
  clock?: () => number
}

/** nexora:threads (1.2.0): simulated threads, from the prelude (prelude.ts, "threads"). */
// not-shown: JavaScript source evaluated inside the engine
export const THREADS_MODULE = 'const t = globalThis.__nxthreads;\nexport const spawn = t.spawn, join = t.join, Lock = t.Lock;\n'

export const DEFAULTS = { maxSteps: 50_000, maxMs: 2_000, memoryBytes: 64 * 1024 * 1024, stackBytes: 256 * 1024 }

interface Frame {
  fn: string
  call: number
  enter: number
  /** the object the method runs on (1.2.0) */
  obj?: number
}

type Rec = [string, ...unknown[]]

/** Normalises an import against the importing file: './pages.js' from 'lib/main.js' → 'lib/pages.js'. */
export function resolveSpecifier(base: string, name: string): string {
  if (!name.startsWith('./') && !name.startsWith('../')) return name
  const parts = base.split('/').slice(0, -1)
  for (const seg of name.split('/')) {
    if (seg === '.' || seg === '') continue
    if (seg === '..') parts.pop()
    else parts.push(seg)
  }
  return parts.join('/')
}

const isTypeScript = (name: string) => /\.(ts|mts|cts)$/.test(name) && !name.endsWith('.d.ts')

/** TypeScript imports name the JavaScript file or none: './lot.js' or './lot' finds 'lot.ts' (as tsc resolves them). */
export function typedFile(name: string, code: Record<string, string>): string {
  if (name in code) return name
  const bare = name.replace(/\.(m|c)?js$/, '')
  for (const ext of ['.ts', '.mts', '.cts', '.js', '.mjs']) if (bare + ext in code) return bare + ext
  return name
}

export function jsrun(options: JsRunOptions = {}): Engine & { stopReason(): string | null } {
  const registry = options.registry ?? KINDS
  const wall = options.clock ?? (() => performance.now())
  let log: EventLog = eventLog(registry)
  let vm: JsVm | null = null
  let table: StepInfo[] = []
  let stop: string | null = null
  let started = 0
  let maxMs: number = DEFAULTS.maxMs
  let budgetPerAction = false
  let now = 0
  let action = 0
  let flushed = 0
  const stack: Frame[] = []
  const suspended = new Map<number, Frame>()
  const lastEnter = new Map<number, number>()
  const timerSet = new Map<number, number>()
  const taskQueued = new Map<number, number>()
  const awaitSeq = new Map<number, number>()
  let lastStep: StepInfo | null = null
  let threadsMode = false
  // threads (1.2.0): the thread running now (0: the main program), each thread's own call stack
  let thread = 0
  let threaded = false
  const stacks = new Map<number, Frame[]>()
  const onThread = () => (threaded ? { thread } : {})

  const at = (s: StepInfo) => ({ file: s.file, line: s.line, col: s.col })
  const lastByKind = new Map<string, number>()
  const emit = (kind: string, data: Record<string, unknown>, extra: Parameters<EventLog['emit']>[2] = {}) => {
    const ev = log.emit(kind, data, { t: now, ...extra })
    lastByKind.set(kind, ev.seq)
    return ev
  }

  const newValue = (s: StepInfo, r: unknown): unknown => {
    // x++ / x-- give the old value (as a number or BigInt); ++x / --x the new one.
    if (s.prefix) return r
    const d = s.op === '--' ? -1 : 1
    if (typeof r === 'number') return r + d
    if (r && typeof r === 'object' && (r as { t?: string }).t === 'bigint') return { t: 'bigint', v: String(BigInt((r as { v: string }).v) + BigInt(d)) }
    return r
  }

  /** Turns the prelude's compact records into registered events. */
  const ingest = (recs: Rec[]) => {
    for (const r of recs) {
      const [tag] = r
      switch (tag) {
        case 's': {
          const s = table[r[1] as number]
          lastStep = s
          emit('code.line', { step: r[1], node: s.node ?? 'Statement' }, { at: at(s) })
          break
        }
        case 'v':
        case 'u': {
          const s = table[r[1] as number]
          emit('var.set', { name: s.name ?? '', value: tag === 'u' ? newValue(s, r[2]) : r[2] }, { at: at(s) })
          break
        }
        case 'd': {
          const s = table[r[1] as number]
          ;(s.names ?? []).forEach((name, i) => emit('var.set', { name, value: (r[2] as unknown[])[i] }, { at: at(s) }))
          break
        }
        case 'e': {
          const s = table[r[1] as number]
          const obj = r[3] as number | undefined
          // the calling object: the nearest frame below that runs on one (an arrow inside a method counts as its method)
          let from: number | undefined
          for (let i = stack.length - 1; i >= 0 && from === undefined; i--) from = stack[i].obj
          const ev = emit('call.enter', { fn: s.name ?? '(anonymous)', call: r[2], depth: stack.length, ...(s.cls ? { cls: s.cls } : {}), ...(obj ? { obj } : {}), ...(from ? { from } : {}), ...onThread() }, { at: at(s) })
          stack.push({ fn: s.name ?? '(anonymous)', call: r[2] as number, enter: ev.seq, ...(obj ? { obj } : {}) })
          lastEnter.set(r[2] as number, ev.seq)
          break
        }
        case 'x': {
          const s = table[r[1] as number]
          const call = r[2] as number
          suspended.delete(call)
          let i = stack.length - 1
          while (i >= 0 && stack[i].call !== call) i--
          const obj = i >= 0 ? stack[i].obj : undefined
          if (i >= 0) stack.length = i
          emit('call.exit', { fn: s.name ?? '(anonymous)', call, depth: Math.max(0, i), ...(obj ? { obj } : {}), ...onThread() }, { at: at(s), cause: { event: lastEnter.get(call) } })
          break
        }
        case 'oc':
          emit('obj.create', { obj: r[1], cls: r[2], fields: r[3], ...onThread() }, lastStep ? { at: at(lastStep) } : {})
          break
        case 'o': {
          // super() gave a derived constructor its object
          const frame = stack.find((f) => f.call === r[2])
          if (frame && r[3]) frame.obj = r[3] as number
          break
        }
        case 'f': {
          const s = table[r[1] as number]
          if (r[2]) emit('obj.field', { obj: r[2], field: s.name ?? '', value: r[3], ...onThread() }, { at: at(s) })
          break
        }
        case 'fc':
          // a field's array, map or object changed in place during a method on its object
          emit('obj.field', { obj: r[1], field: r[2], value: r[3], ...onThread() }, { at: at(table[r[4] as number]) })
          break
        case 'm': {
          const s = table[r[1] as number]
          const value = s.kind === 'update' ? newValue(s, r[2]) : r[2]
          emit('var.set', { name: s.name ?? '', value }, { at: at(s) })
          if (r[3]) emit('obj.field', { obj: r[3], field: s.field ?? '', value, ...onThread(), ...(r[4] ? { race: r[4] as Record<string, unknown> } : {}) }, { at: at(s) })
          break
        }
        case 'th': {
          // another thread takes its turn: it has its own call stack
          threaded = true
          stacks.set(thread, stack.splice(0))
          thread = r[1] as number
          stack.push(...(stacks.get(thread) ?? []))
          stacks.delete(thread)
          emit('thread.switch', { thread, ...(r[2] !== undefined ? { from: r[2] as number } : {}), reason: String(r[3]) }, lastStep ? { at: at(lastStep) } : {})
          break
        }
        case 'r': {
          const s = table[r[1] as number]
          emit('var.set', { name: 'return', value: r[2] }, { at: at(s) })
          break
        }
        case 'a': {
          const s = table[r[1] as number]
          const call = r[2] as number
          const top = stack[stack.length - 1]
          if (call && top && top.call === call) suspended.set(call, stack.pop() as Frame)
          const ev = emit('await.suspend', { fn: s.name ?? '(top level)', call, kind: s.kind }, { at: at(s) })
          awaitSeq.set(r[1] as number, ev.seq)
          break
        }
        case 'w': {
          const s = table[r[1] as number]
          const call = r[2] as number
          const frame = suspended.get(call)
          if (frame) {
            suspended.delete(call)
            stack.push(frame)
          }
          emit('await.resume', { fn: s.name ?? '(top level)', call, value: r[3] }, { at: at(s), cause: { event: awaitSeq.get(r[1] as number) } })
          break
        }
        case 'pc':
          emit('promise.state', { promise: r[2], state: 'pending' }, { at: at(table[r[1] as number]) })
          break
        case 'ps':
          emit('promise.state', { promise: r[1], state: r[2], value: r[3] })
          break
        case 'pt':
          emit('promise.then', { promise: r[1], state: r[2] }, lastStep ? { at: at(lastStep) } : {})
          break
        case 'mq':
          emit('microtask.queue', { source: r[1], promise: r[2] })
          break
        case 'mr':
          emit('microtask.run', {})
          break
        case 'ts': {
          const ev = emit('timer.set', { timer: r[1], delay: r[2], due: r[3], repeat: r[4] === 1 }, lastStep ? { at: at(lastStep) } : {})
          timerSet.set(r[1] as number, ev.seq)
          break
        }
        case 'tc':
          emit('timer.clear', { timer: r[1] }, lastStep ? { at: at(lastStep) } : {})
          break
        case 'tq': {
          now = Math.max(now, r[3] as number)
          const cause = timerSet.get(r[2] as number)
          const ev = emit('task.queue', { task: r[1], timer: r[2], source: r[2] ? 'timer' : 'host' }, cause !== undefined ? { cause: { event: cause } } : {})
          taskQueued.set(r[1] as number, ev.seq)
          break
        }
        case 'tr':
          now = Math.max(now, r[3] as number)
          emit('task.run', { task: r[1], timer: r[2], source: r[2] ? 'timer' : 'host' }, { cause: { event: taskQueued.get(r[1] as number) } })
          break
        case 'k': {
          // An event from a host module: its kind must be registered and its data must match.
          let data: Record<string, unknown>
          try {
            data = JSON.parse(r[2] as string) as Record<string, unknown>
          } catch {
            break
          }
          const cause = r[3] ? lastByKind.get(r[3] as string) : undefined
          try {
            emit(r[1] as string, data, cause !== undefined ? { cause: { event: cause } } : {})
          } catch (e) {
            emit('error', { name: 'HostEventError', message: String((e as Error).message).slice(0, 200), uncaught: false })
          }
          break
        }
        case 'c':
          emit('console', { method: r[1], text: r[2] }, lastStep ? { at: at(lastStep) } : {})
          break
        case 'er':
          emit('error', { name: r[1], message: r[2], uncaught: true }, lastStep ? { at: at(lastStep) } : {})
          emit('stack', { frames: stack.map((f) => ({ fn: f.fn, call: f.call })) })
          stack.length = 0
          break
      }
    }
  }

  const deliver = () => {
    const fresh = log.events().slice(flushed) as EngineEvent[]
    flushed = log.events().length
    if (fresh.length && options.onEvents) options.onEvents(fresh)
  }

  const take = () => {
    if (!vm) return
    const r = vm.callGlobal('__nxtake')
    if (r.ok && typeof r.value === 'string' && r.value !== '[]') ingest(JSON.parse(r.value) as Rec[])
    deliver()
  }

  const hostError = (error: { name: string; message: string }) => {
    take()
    if (stop) return
    emit('error', { name: error.name, message: error.message, uncaught: true }, lastStep ? { at: at(lastStep) } : {})
    emit('stack', { frames: stack.map((f) => ({ fn: f.fn, call: f.call })) })
    stack.length = 0
    deliver()
  }

  const limitHit = () => {
    take()
    emit('limit.hit', { limit: stop ?? 'steps' }, lastStep ? { at: at(lastStep) } : {})
    emit('stack', { frames: stack.map((f) => ({ fn: f.fn, call: f.call })) })
    deliver()
  }

  /** Every microtask, one job at a time. */
  const drain = () => {
    while (vm && !stop && vm.hasPendingJob()) {
      vm.callGlobal('__nxmark')
      const r = vm.runJob()
      if (!r.ok) {
        if (stop) return
        hostError(r.error)
      }
    }
  }

  /** The event loop: microtasks, then one task, until nothing is left or a limit stops it. */
  const loop = () => {
    drain()
    if (vm && !stop && threadsMode) {
      const t = vm.callGlobal('__nxrunthreads')
      if (!t.ok && !stop) hostError(t.error)
      drain()
    }
    while (vm && !stop) {
      const r = vm.callGlobal('__nxtick')
      if (!r.ok) {
        if (stop) break
        hostError(r.error)
      } else if (r.value === 0) break
      drain()
    }
    if (stop) limitHit()
    else take()
  }

  const engine = {
    async start(record: RunRecord) {
      engine.stop()
      log = eventLog(registry)
      flushed = 0
      stop = null
      now = 0
      action = 0
      stack.length = 0
      suspended.clear()
      stacks.clear()
      thread = 0
      threaded = false
      lastStep = null
      lastByKind.clear()
      const inputs = record.inputs as JsRunInputs
      const module = inputs.module !== false
      const maxSteps = Number(record.knobs.maxSteps ?? DEFAULTS.maxSteps)
      const recorded = record.knobs.instrument !== false
      budgetPerAction = record.knobs.budgetPerAction === true
      maxMs = Number(record.knobs.maxMs ?? DEFAULTS.maxMs)

      // Threads mode (1.2.0): a program that imports nexora:threads gets functions that can pause.
      // (the `threads` knob turns it on for any program: the test262 check of threads mode uses it)
      threadsMode = record.knobs.threads === true || Object.values(inputs.files).some((src) => /from\s*['"]nexora:threads['"]|import\s*\(\s*['"]nexora:threads['"]/.test(src))
      // TypeScript files (Module 13's lessons, 1.2.0) lose their types first, line for line (spike S12).
      const sources: Record<string, string> = {}
      for (const [name, src] of Object.entries(inputs.files)) if (!name.endsWith('.d.ts')) sources[name] = src
      const typed = Object.keys(sources).filter(isTypeScript)
      if (typed.length) {
        const { stripTypes } = await import('../../adapters/strip-types.ts')
        for (const name of typed) {
          try {
            sources[name] = stripTypes(sources[name], name)
          } catch (e) {
            const err = e as Error & { loc?: { line: number; column: number } }
            emit('error', { name: 'SyntaxError', message: err.message.replace(/^Error transforming [^:]*: /, ''), uncaught: true }, { at: { file: name, line: err.loc?.line ?? 1, col: (err.loc?.column ?? 0) + 1 } })
            deliver()
            return
          }
        }
      }
      // Instrument every lesson file up front (one table for all of them).
      table = []
      const code: Record<string, string> = {}
      const reading = record.knobs.read === true
      for (const [name, src] of Object.entries(sources)) {
        if (!recorded) {
          code[name] = src
          continue
        }
        try {
          // Reading (1.3.0): the words, then the tree, the way the parser meets them
          if (reading && name === inputs.entry) {
            emit('code.words', { file: name, words: readWords(src, module) })
            const trees = readTree(src, module)
            emit('code.tree', { file: name, trees })
          }
          const out = instrument(src, { file: name, module, base: table.length, threads: threadsMode })
          table.push(...out.table)
          code[name] = out.code
        } catch (e) {
          // acorn's own SyntaxError (from the reader) carries `loc`; the instrumentation pass's its line and column
          const err = e as InstrumentError & { loc?: { line: number; column: number } }
          const line = err.loc?.line ?? err.line ?? 1
          const col = err.loc ? err.loc.column + 1 : (err.col ?? 1)
          emit('error', { name: 'SyntaxError', message: err.message.replace(/\s*\(\d+:\d+\)$/, ''), uncaught: true }, { at: { file: name, line, col } })
          deliver()
          return
        }
      }

      vm = await createVm({ memoryBytes: DEFAULTS.memoryBytes, stackBytes: DEFAULTS.stackBytes })
      vm.defineFunction('__nxflush', (json) => {
        ingest(JSON.parse(String(json)) as Rec[])
        deliver()
      })
      vm.defineFunction('__nxlimit', (which) => {
        stop = String(which)
      })
      vm.definePromiseState('__nxpstate')
      const hostModules = inputs.hostModules ?? {}
      vm.setModules(
        (name) => (name in code ? code[name] : name in hostModules ? hostModules[name] : name === 'nexora:threads' ? THREADS_MODULE : null),
        (base, name) => typedFile(resolveSpecifier(base, name), code),
      )
      started = wall()
      vm.setInterrupt(() => {
        if (stop) return true
        if (wall() - started > maxMs) {
          stop = 'time'
          return true
        }
        return false
      })
      const pre = vm.evaluate(preludeSource({ seed: record.seed, maxSteps, startMs: DEFAULT_START_MS }), 'nexora:prelude', false)
      if (!pre.ok) throw new Error(`jsrun prelude failed: ${pre.error.name}: ${pre.error.message}`)

      if (inputs.setup) {
        const s = vm.evaluate(inputs.setup, 'nexora:setup', false)
        if (!s.ok) throw new Error(`jsrun setup failed: ${s.error.name}: ${s.error.message}`)
      }
      if (!(inputs.entry in code)) throw new Error(`jsrun: entry "${inputs.entry}" is not one of the files`)
      const r = vm.evaluate(code[inputs.entry], inputs.entry, module)
      if (!r.ok && !stop) hostError(r.error)
      loop()
    },

    async act(a: unknown) {
      const from = log.nextSeq()
      action += 1
      log.beginAction(action)
      const act = a as { type?: string; module?: string; export?: string; args?: unknown[] }
      if (!vm || stop) return log.since(from)
      if (act.type !== 'call' || !act.module || !act.export) throw new Error('jsrun: an action is { type: "call", module, export, args }')
      started = wall()
      if (budgetPerAction) vm.callGlobal('__nxbudget')
      const r = vm.callGlobal('__nxcall', act.module, act.export, JSON.stringify(act.args ?? []))
      if (!r.ok && !stop) hostError(r.error)
      loop()
      return log.since(from)
    },

    events: () => log.events(),

    async replay(record: RunRecord) {
      return runRecord(jsrun({ ...options, onEvents: undefined }), record)
    },

    stop() {
      if (vm) {
        vm.dispose()
        vm = null
      }
    },

    stopReason: () => stop,
  }
  return engine
}

export { JSRUN_VERSION as version }
