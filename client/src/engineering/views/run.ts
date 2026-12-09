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

/** One event as a sentence in the learner's language (its registered message). */
export function eventLine(t: Translator, e: EngineEvent): string {
  return t(`eng.event.${e.kind}`, plainValues(e.data))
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
