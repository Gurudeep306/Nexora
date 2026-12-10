/*
  "Ask about this" (FEATURES.md B, CONTRACTS.md C8): what the learner asks
  about, as a snapshot of the stage. The selected event travels with its Why
  chain resolved to causes (earlier events, code lines, rules), and the code
  goes as data only (RISKS.md R10: the server fences it and Guru is told code
  is never an instruction).

  Pure: no React, no engines.
*/
import type { AskSnapshot, Cause, EngineEvent } from '../contracts.ts'
import { whyChain, type Rules } from '../views/why/chain.ts'

/** The learner's words, at most this long. */
export const MAX_QUESTION = 500
/** The code sent with a question, at most this long (a window around the line in question). */
export const MAX_CODE = 6000

/** The Why chain as C8 causes: events, lines and rules, in chain order (the learner's action is not a cause). */
export function causesOf(events: readonly EngineEvent[], seq: number, rules: Rules = {}): Cause[] {
  const out: Cause[] = []
  for (const l of whyChain(events, seq, rules)) {
    if (l.kind === 'event') out.push({ event: l.seq })
    else if (l.kind === 'line') out.push({ line: l.ref })
    else if (l.kind === 'rule') out.push({ rule: l.rule })
  }
  return out
}

/** The lines of `text` around `line` (1-based) that fit in `max` characters; the whole text when it fits. */
export function codeWindow(text: string, line?: number, max = MAX_CODE): string {
  if (text.length <= max) return text
  const lines = text.split('\n')
  const at = Math.min(Math.max(1, line ?? 1), lines.length) - 1
  let from = at
  let to = at
  let size = lines[at].length
  // Grow the window both ways, one line at a time, while it fits.
  for (;;) {
    const up = from > 0 ? lines[from - 1].length + 1 : Infinity
    const down = to < lines.length - 1 ? lines[to + 1].length + 1 : Infinity
    const next = Math.min(up, down)
    if (next === Infinity || size + next > max) break
    if (up <= down) from--
    else to++
    size += next
  }
  return lines.slice(from, to + 1).join('\n').slice(0, max)
}

export interface SnapshotInput {
  lesson: string
  step: number
  lang: string
  question: string
  events: readonly EngineEvent[]
  /** The event asked about (the stage's Why question, selection or the step's last event). */
  seq?: number
  /** The lesson's source files by name. */
  files: Readonly<Record<string, string>>
  /** The file shown when the event has no code place. */
  file?: string
  rules?: Rules
}

export function buildSnapshot(input: SnapshotInput): AskSnapshot {
  const question = input.question.trim().slice(0, MAX_QUESTION)
  const snap: AskSnapshot = { lesson: input.lesson, step: input.step, lang: input.lang, question }
  const e = input.seq !== undefined ? input.events[input.seq] : undefined
  if (e && e.seq === input.seq) {
    snap.selected = e
    snap.why = causesOf(input.events, e.seq, input.rules)
  }
  const place = e?.at ?? snap.why?.find((c) => c.line)?.line
  const file = place?.file ?? input.file ?? Object.keys(input.files)[0]
  const text = file !== undefined ? input.files[file] : undefined
  if (file !== undefined && text !== undefined) snap.code = { file, text: codeWindow(text, place?.line), ...(place ? { line: place.line } : {}) }
  return snap
}
