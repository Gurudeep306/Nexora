/*
  What every view shares (CONTRACTS.md C5): a run is its events and its story
  steps (seq ranges); a view draws the run as it stands at the end of the
  current step and lights what that step changed. Views never call engines.
*/
import type { EngineEvent } from '../contracts.ts'
import type { Translator } from '../i18n/t.ts'

export interface StepRange {
  from: number
  to: number
}

/** The props every view takes (CONTRACTS.md C5). */
export interface ViewProps {
  events: readonly EngineEvent[]
  steps: readonly StepRange[]
  step: number
  selected?: number
  onSelect(seq: number): void
  lang: string
  reducedMotion: boolean
}

/** The current step's range, clamped (an empty run has none). */
export function rangeOf(steps: readonly StepRange[], step: number): StepRange | null {
  if (!steps.length) return null
  return steps[Math.max(0, Math.min(steps.length - 1, step))]
}

/** The events of the run up to the end of a step, in order. */
export function upTo(events: readonly EngineEvent[], steps: readonly StepRange[], step: number): readonly EngineEvent[] {
  const r = rangeOf(steps, step)
  return r ? events.filter((e) => e.seq <= r.to) : []
}

/** Is this event part of the current step (what the step changed)? */
export function inStep(steps: readonly StepRange[], step: number, seq: number): boolean {
  const r = rangeOf(steps, step)
  return !!r && seq >= r.from && seq <= r.to
}

/** The step an event belongs to (for "Show" and selection from another view). */
export function stepOf(steps: readonly StepRange[], seq: number): number {
  const i = steps.findIndex((s) => seq >= s.from && seq <= s.to)
  return i < 0 ? 0 : i
}

/** The simulated time at the end of a step, in milliseconds (events keep microseconds). */
export function stepTimeMs(events: readonly EngineEvent[], steps: readonly StepRange[], step: number): number {
  const r = steps[step]
  if (!r) return 0
  const e = events[r.to]
  return e ? Math.round(e.t / 100) / 10 : 0
}

/**
 * Finer steps for a view or the gallery: each story step is cut after every
 * event of the given kinds, so a request can be followed stage by stage.
 */
export function finerSteps(events: readonly EngineEvent[], steps: readonly StepRange[], kinds: ReadonlySet<string>): StepRange[] {
  const out: StepRange[] = []
  for (const s of steps) {
    let from = s.from
    for (let q = s.from; q <= s.to; q++) {
      if (kinds.has(events[q]?.kind) && q < s.to) {
        out.push({ from, to: q })
        from = q + 1
      }
    }
    out.push({ from, to: s.to })
  }
  return out
}

/** The plain values of an event's data, for its message (`eng.event.<kind>`): arrays and objects are left out. */
export function plainValues(data: Readonly<Record<string, unknown>>): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {}
  for (const [k, v] of Object.entries(data)) if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') out[k] = v
  return out
}

/**
 * A JavaScript value recorded by jsrun (its encoding in engines/jsrun/prelude.ts)
 * written as code, the way browser developer tools show it: 42, "book",
 * [1, 2, …], {item, price}, get(), Promise, Error: message. It is code, so it
 * is never translated.
 */
export function shownValue(v: unknown, depth = 0): string {
  if (v === null) return 'null'
  if (typeof v === 'string') return JSON.stringify(v.length > 40 ? `${v.slice(0, 39)}…` : v)
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (typeof v !== 'object') return String(v)
  const o = v as { t?: string; [k: string]: unknown }
  const list = (xs: string[], more: boolean) => (more ? [...xs, '…'] : xs).join(', ')
  switch (o.t) {
    case 'undefined':
      return 'undefined'
    case 'hole':
      return 'empty'
    case 'number':
    case 'symbol':
    case 'date':
      return String(o.v)
    case 'bigint':
      return `${String(o.v)}n`
    case 'function':
      return `${String(o.name || 'anonymous')}()`
    case 'promise':
      return 'Promise'
    case 'error':
      return `${String(o.name)}: ${String(o.message)}`
    case 'array': {
      const items = Array.isArray(o.items) ? o.items : []
      if (depth > 0) return `Array(${Number(o.length ?? items.length)})`
      return `[${list(items.slice(0, 3).map((x) => shownValue(x, depth + 1)), Number(o.length ?? items.length) > 3)}]`
    }
    case 'ref':
      // a followed object (jsrun 1.2.0): its class and number, as the object cards name it
      return `${String(o.cls)}#${Number(o.obj)}`
    case 'map':
      return `Map(${Number(o.size ?? 0)})`
    case 'set':
      return `Set(${Number(o.size ?? 0)})`
    case 'object': {
      const keys = Object.keys((o.props as Record<string, unknown>) ?? {})
      if (depth > 0) return keys.length ? '{…}' : '{}'
      return `{${list(keys.slice(0, 3), Number(o.keys ?? keys.length) > 3)}}`
    }
    default:
      return o.t ? String(o.t) : '{…}'
  }
}

/** One event as a sentence in the learner's language (its registered message); its code place gives `file` and `line`, a value its `shown`. */
export function eventLine(t: Translator, e: EngineEvent): string {
  const extra: Record<string, string | number> = e.at ? { file: e.at.file, line: e.at.line } : {}
  if ('value' in e.data && !('shown' in e.data)) extra.shown = shownValue(e.data.value)
  return t(`eng.event.${e.kind}`, { ...extra, ...plainValues(e.data) })
}

/**
 * The step list (UX.md §5): what the current step did, as sentences, for
 * screen readers and for anyone who prefers words. A view passes the kinds
 * it draws.
 */
export function stepLines(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator, kinds: ReadonlySet<string>): { seq: number; text: string }[] {
  const r = rangeOf(steps, step)
  if (!r) return []
  const out: { seq: number; text: string }[] = []
  for (let q = r.from; q <= r.to; q++) {
    const e = events[q]
    if (e && kinds.has(e.kind)) out.push({ seq: e.seq, text: eventLine(t, e) })
  }
  return out
}

/**
 * The request an event belongs to: from the browser's send (or the server's
 * receive, when there is no browser) to the answer, with every event in
 * between. Views use it to light the same request everywhere (VISUALS.md §1.5).
 */
export function requestAround(events: readonly EngineEvent[], seq: number): StepRange | null {
  const starts = new Set(['http.send', 'http.request'])
  const ends = new Set(['http.receive'])
  const hasBrowser = events.some((e) => e.kind === 'http.send')
  let from = -1
  for (let q = Math.min(seq, events.length - 1); q >= 0; q--) {
    const k = events[q].kind
    if (hasBrowser ? k === 'http.send' : starts.has(k)) {
      from = q
      break
    }
    if (q < seq && (hasBrowser ? ends.has(k) : k === 'http.response')) return null
  }
  if (from < 0) return null
  for (let q = from + 1; q < events.length; q++) {
    const k = events[q].kind
    if (hasBrowser ? ends.has(k) : k === 'http.response') return seq <= q ? { from, to: q } : null
  }
  return { from, to: events.length - 1 }
}
