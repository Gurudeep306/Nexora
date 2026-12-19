/*
  The "Stuck?" strip's data and rules (docs/redesign/05-social-live-ai.md §31;
  server: POST /api/voice/guru in hint mode, GET /api/voice/guru/ladder,
  src/voice/hints.js and src/voice/cites.js). Logic only; the strip itself is
  drawn in phase 12c. The calls are in ./api.ts; this file is pure.
*/

export type HintKind = 'gate' | 'problem' | 'learn'
export interface HintTarget {
  kind: HintKind
  id: string
}

/** A lesson section that teaches the question (only NexoraGuru's own lessons). */
export interface Cite {
  subject: string
  subjectTitle: string
  lesson: string
  lessonTitle: string
  heading: string | null
  headingTitle: string | null
  quote: string
  /** Opens the lesson at that section. */
  href: string
}

/** Where a hint came from: a rule reply, the Leak Guard, a free model's label, the verified solution, or nothing reachable. */
export type HintSource = 'rule' | 'guard' | 'verified' | 'none' | (string & {})

export interface Rung {
  step: number
  title: string
  say: string
  source: HintSource
  cites: Cite[]
  at: number
}

export interface HintReply {
  ok: true
  say: string
  /** 1–6, or 0 when no hint was given (a test running, off-topic). */
  step: number
  source: HintSource
  title: string | null
  cites: Cite[]
  /** Rungs given today on this item, this one included. */
  rungs: number
}

export const LADDER_MAX = 6

/** The meter: six segments, filled up to the highest rung given; `current` carries the stop dot (0 = none yet). */
export function meter(rungs: readonly Pick<Rung, 'step'>[]): { filled: boolean[]; current: number; label: string } {
  const current = rungs.reduce((m, r) => Math.max(m, r.step), 0)
  return {
    filled: Array.from({ length: LADDER_MAX }, (_, i) => i < current),
    current,
    label: current ? `Hint ${current} of ${LADDER_MAX}` : 'No hints yet',
  }
}

/** The line at the end of a hint (§31 "Source labels"); null for none. */
export function sourceLabel(source: HintSource, cites: readonly Cite[]): string | null {
  if (source === 'rule') return null
  if (source === 'verified') return 'From the verified solution'
  if (cites.length) return null // the cite chips say where it comes from
  if (source === 'none') return null // the reply itself says Guru can't help right now
  return 'Not from a NexoraGuru lesson'
}

/** A new reply joins the ladder: same rung replaced, kept in order. Rule and "none" replies are not rungs. */
export function addRung(rungs: readonly Rung[], reply: HintReply, at = Date.now()): Rung[] {
  if (!reply.step || reply.source === 'rule' || reply.source === 'none' || !reply.title) return [...rungs]
  const next: Rung = { step: reply.step, title: reply.title, say: reply.say, source: reply.source, cites: reply.cites, at }
  return [...rungs.filter((r) => r.step !== reply.step), next].sort((a, b) => a.step - b.step)
}
