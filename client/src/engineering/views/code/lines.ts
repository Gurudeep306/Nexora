/*
  The Code pane's marks (VISUALS.md §7.1, code and picture linked both ways):
  the lines the current step ran, the line of the selected event, and the
  event a tapped line stands for. Built from the events' `at` (CodeRef).
*/
import type { EngineEvent } from '../../contracts.ts'
import { rangeOf, stepLines, type StepRange } from '../run.ts'
import type { Translator } from '../../i18n/t.ts'

export const CODE_KINDS: ReadonlySet<string> = new Set(['handler.enter', 'mw.enter', 'error.thrown', 'db.insert', 'db.get', 'db.list', 'db.update', 'db.remove', 'db.set', 'console'])

/** The lines of a file the current step ran (1-based), in the order first run. */
export function linesRun(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, file: string): number[] {
  const r = rangeOf(steps, step)
  if (!r) return []
  const out: number[] = []
  for (let q = r.from; q <= r.to; q++) {
    const at = events[q]?.at
    if (at && at.file === file && !out.includes(at.line)) out.push(at.line)
  }
  return out
}

/** The line to light for a selected event: its own, or the first line the request it belongs to ran in this file. */
export function lineOf(events: readonly EngineEvent[], seq: number | undefined, file: string): number | null {
  if (seq === undefined) return null
  const e = events[seq]
  if (e?.at && e.at.file === file) return e.at.line
  // An error without a place: the line it was thrown from, the last one run before it.
  if (e?.kind.startsWith('error.')) {
    for (let q = seq - 1; q >= 0 && q > seq - 400; q--) {
      const k = events[q].kind
      if (k === 'http.request' || k === 'http.send') break
      const at = events[q].at
      if (at && at.file === file && k === 'code.line') return at.line
    }
  }
  // An event without code (a browser event, an http.request): the first line run after it.
  for (let q = seq + 1; q < events.length && q < seq + 400; q++) {
    const k = events[q].kind
    if (k === 'http.receive' || k === 'http.send') break
    const at = events[q].at
    if (at && at.file === file && events[q].kind === 'code.line') return at.line
  }
  return null
}

/** The event a tapped line stands for: the last one at that line in the current step, else the last one before. */
export function eventAtLine(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, file: string, line: number): number | null {
  const r = rangeOf(steps, step)
  if (!r) return null
  let found: number | null = null
  for (let q = 0; q <= r.to; q++) {
    const at = events[q]?.at
    if (at && at.file === file && at.line === line) found = q
  }
  return found
}

/** The Code pane's step list: what the code did in this step, in words. */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return stepLines(events, steps, step, t, CODE_KINDS)
}
