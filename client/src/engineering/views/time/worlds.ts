/*
  Two worlds (FEATURES.md B2): the same story run twice with one difference
  (before and after a fix, a knob turned, another answer to a question),
  lined up step by step with the first point where they differ marked. The
  difference is the lesson.

  How they line up:
  - Story steps pair by number (step 3 of world A with step 3 of world B):
    both worlds tell the same story, one learner action per step.
  - Inside a step, events pair by what they are (kind, data and code place;
    never their numbers or times) with the longest common subsequence, so an
    extra event in one world shows as a gap in the other, not as everything
    after it being "different".
  - In a gap between matches, an event of A and an event of B of the same
    kind pair as "changed" (the same thing happened with other data).
  - A pair that is the same event at another time is marked "later" or
    "earlier", not different: that is what a latency knob does.

  Pure: no React, no engines.
*/
import type { EngineEvent } from '../../contracts.ts'
import type { StepRange } from '../run.ts'

export interface World {
  events: readonly EngineEvent[]
  steps: readonly StepRange[]
}

/** One row of the lined-up worlds. */
export interface Row {
  step: number
  /** seq in world A, absent when only B has this event */
  a?: number
  b?: number
  /**
   * same: the same event at the same time; time: the same event at another
   * time; changed: the same kind of event with other data (resend: true in A,
   * false in B); only-a / only-b: one world only
   */
  kind: 'same' | 'time' | 'changed' | 'only-a' | 'only-b'
}

/** What an event is, without its place in the run: kind, data and code place (not seq, t or cause numbers). */
export function signature(e: EngineEvent): string {
  const at = e.at ? `${e.at.file}:${e.at.line}:${e.at.col ?? 0}` : ''
  const rule = e.cause?.rule ?? ''
  return `${e.kind}|${at}|${rule}|${stable(e.data)}`
}

/** JSON with object keys in order, so equal data always gives equal text. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable(o[k])}`)
      .join(',')}}`
  }
  return JSON.stringify(v) ?? 'null'
}

function eventsOf(w: World, step: number): EngineEvent[] {
  const r = w.steps[step]
  if (!r) return []
  const out: EngineEvent[] = []
  for (let q = r.from; q <= r.to; q++) if (w.events[q]) out.push(w.events[q])
  return out
}

/** Line the two worlds up, step by step (see the header). */
export function align(a: World, b: World): Row[] {
  const out: Row[] = []
  const n = Math.max(a.steps.length, b.steps.length)
  for (let step = 0; step < n; step++) {
    const xs = eventsOf(a, step)
    const ys = eventsOf(b, step)
    const sx = xs.map(signature)
    const sy = ys.map(signature)
    // Longest common subsequence, filled from the end so the walk below runs forwards.
    const w = ys.length + 1
    const L = new Uint32Array((xs.length + 1) * w)
    for (let i = xs.length - 1; i >= 0; i--)
      for (let j = ys.length - 1; j >= 0; j--) L[i * w + j] = sx[i] === sy[j] ? L[(i + 1) * w + j + 1] + 1 : Math.max(L[(i + 1) * w + j], L[i * w + j + 1])
    const rows: Row[] = []
    let i = 0
    let j = 0
    while (i < xs.length || j < ys.length) {
      if (i < xs.length && j < ys.length && sx[i] === sy[j]) {
        rows.push({ step, a: xs[i].seq, b: ys[j].seq, kind: xs[i].t === ys[j].t ? 'same' : 'time' })
        i++
        j++
      } else if (j >= ys.length || (i < xs.length && L[(i + 1) * w + j] >= L[i * w + j + 1])) {
        rows.push({ step, a: xs[i].seq, kind: 'only-a' })
        i++
      } else {
        rows.push({ step, b: ys[j].seq, kind: 'only-b' })
        j++
      }
    }
    out.push(...pairChanged(rows, (q) => a.events[q].kind, (q) => b.events[q].kind))
  }
  return out
}

/** In each run of one-world rows, pair an A event with a B event of the same kind as one "changed" row (in A's place). */
function pairChanged(rows: Row[], kindA: (seq: number) => string, kindB: (seq: number) => string): Row[] {
  const out: Row[] = []
  let k = 0
  while (k < rows.length) {
    if (rows[k].kind !== 'only-a' && rows[k].kind !== 'only-b') {
      out.push(rows[k++])
      continue
    }
    let end = k
    while (end < rows.length && (rows[end].kind === 'only-a' || rows[end].kind === 'only-b')) end++
    const gap = rows.slice(k, end)
    const used = new Set<Row>()
    for (const r of gap) {
      if (used.has(r)) continue
      if (r.kind === 'only-a') {
        used.add(r)
        const m = gap.find((x) => x.kind === 'only-b' && !used.has(x) && kindB(x.b as number) === kindA(r.a as number))
        if (m) {
          used.add(m)
          out.push({ step: r.step, a: r.a, b: m.b, kind: 'changed' })
          continue
        }
      } else if (gap.some((x) => x.kind === 'only-a' && !used.has(x) && kindA(x.a as number) === kindB(r.b as number))) continue
      used.add(r)
      out.push(r)
    }
    // A B row skipped above waits for a later A row of its kind; any still unpaired stands alone, at the gap's end.
    for (const r of gap) if (!used.has(r)) out.push(r)
    k = end
  }
  return out
}

/** The first row where the worlds differ in what happened (changed data, or an event in one world only). */
export function firstDifference(rows: readonly Row[]): Row | undefined {
  return rows.find((r) => r.kind === 'changed' || r.kind === 'only-a' || r.kind === 'only-b')
}

/** The first row where the same event happened at another time (when nothing else differs, the knob moved time). */
export function firstTimeDifference(rows: readonly Row[]): Row | undefined {
  return rows.find((r) => r.kind === 'time')
}

/** How the worlds compare, for the summary line. */
export function compare(rows: readonly Row[]): { differ: number; later: number; same: number } {
  let differ = 0
  let later = 0
  let same = 0
  for (const r of rows) {
    if (r.kind === 'same') same++
    else if (r.kind === 'time') later++
    else differ++
  }
  return { differ, later, same }
}
