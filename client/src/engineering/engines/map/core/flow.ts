/*
  The live flow (ENGINES.md §8): engine events that carry `at.file` are
  placed on the map's files and functions. jsrun's calls become
  `map.file.enter` when a call crosses into another file, `map.call` when it
  returns (caller, callee, the arguments and the result, as values), and
  `map.file.exit` when it crosses back. Each is caused by the jsrun event it
  comes from.

  The result is the run's log with the map's events placed straight after
  their causes, renumbered so it is still one valid log (C2: seq in order,
  causes backwards, time never going back). `seqOf` maps the source run's
  seq to the new one, so a step pinned to the source can find its place.

  Arguments are the `var.set` events jsrun records as a call binds its
  parameters (before its first line runs), and the result is its
  `var.set return`. A caller of '' means the run's host called it (the
  framework, or the engine starting the program). A call the static map has no line for (a framework
  calling a route handler, a function picked from a variable) is marked
  found: 'running', "found while running".
*/
import type { EngineEvent } from '../../../contracts.ts'
import { eventLog } from '../../core/log.ts'
import type { Hop, MapFile, StaticMap, Target } from './types.ts'

interface Frame {
  call: number
  at: Target
  caller: Target | null
  enter: number
  args: { name: string; value: unknown }[]
  binding: boolean
  result: unknown
  /** an unnamed callback inside a function on the map (`items.map((i) => …)`): not a hop of its own */
  hidden: boolean
}

export interface Flow {
  events: EngineEvent[]
  /** source seq → seq in `events` */
  seqOf: Map<number, number>
  hops: Hop[]
}

/** The project file an event's `at.file` names: exact, then by its ending ('/src/x.js' and 'x.js' both find 'src/x.js'). */
export function fileFor(map: StaticMap, name: string): MapFile | null {
  const clean = name.replace(/\\/g, '/').replace(/^(\.?\/)+/, '')
  const exact = map.files.find((f) => f.path === clean)
  if (exact) return exact
  const ends = map.files.filter((f) => f.path.endsWith(`/${clean}`) || clean.endsWith(`/${f.path}`))
  return ends.length === 1 ? ends[0] : null
}

/** The innermost function a line is in, or '(top)'. */
export function functionAt(file: MapFile, line: number): string {
  let best: { name: string; size: number } | null = null
  for (const f of file.functions)
    if (f.line <= line && line <= f.endLine && (!best || f.endLine - f.line < best.size)) best = { name: f.name, size: f.endLine - f.line }
  return best?.name ?? '(top)'
}

export function flow(map: StaticMap, source: readonly EngineEvent[]): Flow {
  const log = eventLog()
  const seqOf = new Map<number, number>()
  const hops: Hop[] = []
  const stack: Frame[] = []
  const staticCall = (from: Target | null, to: Target) =>
    !!from && !!map.files.find((f) => f.path === from.file)?.calls.some((c) => c.from === from.fn && c.to?.file === to.file && c.to.fn === to.fn)
  const top = () => stack[stack.length - 1]

  for (const ev of source) {
    if (ev.action !== log.action()) log.beginAction(ev.action)
    const cause = ev.cause?.event !== undefined ? { ...ev.cause, event: seqOf.get(ev.cause.event) } : ev.cause
    const copied = log.emit(ev.kind, ev.data, { t: ev.t, ...(ev.at ? { at: ev.at } : {}), ...(cause ? { cause } : {}) })
    seqOf.set(ev.seq, copied.seq)
    const t = ev.t
    const file = ev.at ? fileFor(map, ev.at.file) : null

    // a call's parameters are bound before its first line runs
    if (ev.kind !== 'var.set' && top()?.binding) top().binding = false

    if (ev.kind === 'call.enter' && file && ev.at) {
      const line = ev.at.line
      const at: Target = { file: file.path, fn: functionAt(file, line) }
      if (at.fn === '(top)' && typeof ev.data.fn === 'string') at.fn = ev.data.fn
      const hidden = !file.functions.some((f) => f.line === line) && ev.data.fn === '(anonymous)' && at.fn !== '(anonymous)'
      const caller = top()?.at ?? null
      stack.push({ call: ev.data.call as number, at, caller, enter: copied.seq, args: [], binding: true, result: undefined, hidden })
      if (!hidden && (!caller || caller.file !== at.file)) log.emit('map.file.enter', { file: at.file, fn: at.fn, from: caller?.file ?? '' }, { t, cause: { event: copied.seq } })
    } else if (ev.kind === 'var.set' && top()) {
      const f = top()
      if (ev.data.name === 'return') f.result = ev.data.value
      else if (f.binding) f.args.push({ name: String(ev.data.name), value: ev.data.value })
    } else if (ev.kind === 'call.exit') {
      let i = stack.length - 1
      while (i >= 0 && stack[i].call !== ev.data.call) i--
      if (i < 0) continue
      const f = stack[i]
      stack.length = i
      if (f.hidden) continue
      const found = staticCall(f.caller, f.at) ? 'code' : 'running'
      const call = log.emit('map.call', { file: f.at.file, fn: f.at.fn, fromFile: f.caller?.file ?? '', fromFn: f.caller?.fn ?? '', args: f.args, result: f.result ?? null, found }, { t, cause: { event: copied.seq } })
      hops.push({ n: 0, from: f.caller, to: f.at, args: f.args, result: f.result ?? null, found, seq: call.seq, enter: f.enter })
      if (!f.caller || f.caller.file !== f.at.file) log.emit('map.file.exit', { file: f.at.file, fn: f.at.fn, to: f.caller?.file ?? '' }, { t, cause: { event: copied.seq } })
    }
  }
  // numbered in the order the calls began, as the path is read
  hops.sort((a, b) => a.enter - b.enter).forEach((h, i) => (h.n = i + 1))
  return { events: [...log.events()], seqOf, hops }
}
