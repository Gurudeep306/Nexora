/*
  Nexora Motion: the Ink figure grammar (docs/redesign/03 §G, decision D29,
  research/12 §2). Pure rules shared by the stage, the figure shell, the
  tests and the motion lab. Nothing here draws.

  One ink at five strengths, one accent per frame, 1.25px strokes, radius 2
  for data cells and 4 for named boxes, no shadows or glows. Colour is state:
  the old tones map onto the grammar's states (table below), and every frame
  holds at most one current, two compared, one named and one fault.

  Sources (research/12 §Sources): the ramp and states follow Sedgewick &
  Wayne's grey/black traces and CLRS's black key; the limits follow the
  multiple-object-tracking research and Mayer's signalling principle; the
  timings and curves are Carbon's motion tokens (Apache-2.0) and Heer &
  Robertson's staged transitions.
*/
import type { Frame, StoredTone, Tone } from './model.ts'
import { storedTone } from './model.ts'

/** The figure grammar's states (03 §G6 table). */
export type FigState = 'untouched' | 'compared' | 'current' | 'done' | 'ghost' | 'warn' | 'error' | 'group1' | 'group2' | 'group3' | 'visited' | 'named'

/** Each stored tone's state in the Ink look. */
export const STATE_OF: Record<StoredTone, FigState> = {
  base: 'untouched',
  focus: 'compared',
  active: 'current',
  done: 'done',
  muted: 'ghost',
  warn: 'warn',
  error: 'error',
  cat1: 'group1',
  cat2: 'group2',
  cat3: 'group3',
  visited: 'visited',
  named: 'named',
}

/** The state any tone name draws as. */
export const stateOf = (t: Tone): FigState => STATE_OF[storedTone(t)]

/**
 * The tone the old look draws for a stored tone: the two Ink-only tones fall
 * back to their nearest old meaning, so content written for Ink still reads
 * in the old look.
 */
export function legacyTone(t: Tone): StoredTone {
  const s = storedTone(t)
  return s === 'visited' ? 'base' : s === 'named' ? 'focus' : s
}

/** What each state looks like, in words (the motion lab's grammar sheet and the docs). */
export const STATE_DRAWING: Record<FigState, string> = {
  untouched: 'Outline and value in the line ink.',
  visited: 'A wash fill: in range, or seen already.',
  compared: 'A 2px ink outline and a bold value: looked at this step.',
  current: 'A solid ink fill with paper text: the one thing this step is about.',
  named: 'The accent: the thing the step sentence names (one per frame).',
  done: 'Settles quiet: faint outline, quiet value. No green.',
  ghost: 'A 1px dashed faint outline: would-be or removed.',
  warn: 'A 2px warning outline and a word ("collision").',
  error: 'A 2px error outline and a word ("overflow").',
  group1: 'A 6% wash and a name label.',
  group2: 'A 12% wash and a name label.',
  group3: 'An 18% wash and a name label.',
}

/** Per frame (research/12 §2.6). */
export const STATE_LIMITS = { current: 1, compared: 2, named: 1, fault: 1 } as const

export interface StateCount {
  current: number
  compared: number
  named: number
  fault: number
}

/** How many blocks of a frame are in each limited state. */
export function stateCounts(f: Frame): StateCount {
  const c: StateCount = { current: 0, compared: 0, named: 0, fault: 0 }
  for (const b of Object.values(f.blocks)) {
    const s = stateOf(b.tone)
    if (s === 'current') c.current++
    else if (s === 'compared') c.compared++
    else if (s === 'named') c.named++
    else if (s === 'error' || s === 'warn') c.fault++
  }
  return c
}

/** The limits a frame breaks, in words ([] when it keeps them all). */
export function stateLimitProblems(f: Frame): string[] {
  const c = stateCounts(f)
  const out: string[] = []
  if (c.current > STATE_LIMITS.current) out.push(`${c.current} current (at most ${STATE_LIMITS.current})`)
  if (c.compared > STATE_LIMITS.compared) out.push(`${c.compared} compared (at most ${STATE_LIMITS.compared})`)
  if (c.named > STATE_LIMITS.named) out.push(`${c.named} named (at most ${STATE_LIMITS.named})`)
  if (c.fault > STATE_LIMITS.fault) out.push(`${c.fault} error or warn (at most ${STATE_LIMITS.fault})`)
  return out
}

/* ------------------------------------------------------------- geometry */

/** Data cells (array slots, records, keys). */
export const R_CELL = 2
/** Named boxes (a scope, a class card, a server). */
export const R_BOX = 4
/** Structure strokes, desktop (1.5 on touch, set in CSS). */
export const STROKE = 1.25
export const STROKE_STRONG = 2
export const STROKE_GUIDE = 1

/* --------------------------------------------------------------- timing */

/** Words in a step sentence. */
export const words = (s: string) => s.split(/\s+/).filter(Boolean).length

/** Autoplay pause on a step at 1× (research/12 §2.8): long enough to read the sentence. */
export function dwellMs(sentence: string, speed = 1): number {
  return Math.max(1800, 1400 + 40 * words(sentence)) / speed
}

/** A pointer sliding `cells` places at 1×: 320 ms plus 70 ms a cell, at most 600 (Carbon's distance rule). */
export function slideMs(cells: number): number {
  return Math.min(600, Math.round(320 + 70 * Math.max(0, cells)))
}

/** Ink beat lengths at 1× (03 §G5): each stage at most 1 s, the whole change at most 3 s. */
export const INK_BEATS = { detach: 340, move: 560, swap: 1000, attach: 460, valueOnly: 260, stageMax: 1000, totalMax: 3000 } as const

/** The value cross-fade (03 §G5): 180 ms. */
export const VALUE_FADE_MS = 180

/**
 * Ink: the colours of a box's surface (`.nm-face`) in each state, as the
 * stylesheet gives them (motion.css, the ink state table; a test keeps the
 * two the same). A box whose state just changed fades from the old colours to
 * the new (choreo.ts DrawBlock.toneFade): the stage (Stage.tsx) mixes them in
 * the style of the box's surface for the few frames of the fade. A CSS transition on
 * every box did this before, and starting those transitions made each step's
 * style pass long enough to drop a frame on a phone.
 */
export const INK_FACE: Record<string, { fill: string; stroke: string }> = {
  base: { fill: 'var(--fig-paper)', stroke: 'var(--fig-line)' },
  active: { fill: 'var(--fig-ink)', stroke: 'var(--fig-ink)' },
  focus: { fill: 'var(--fig-paper)', stroke: 'var(--fig-ink)' },
  visited: { fill: 'var(--fig-wash)', stroke: 'var(--fig-line)' },
  named: { fill: 'var(--fig-paper)', stroke: 'var(--fig-accent)' },
  done: { fill: 'var(--fig-paper)', stroke: 'var(--fig-faint)' },
  muted: { fill: 'var(--fig-paper)', stroke: 'var(--fig-faint)' },
  warn: { fill: 'var(--fig-paper)', stroke: 'var(--fig-warn)' },
  error: { fill: 'var(--fig-paper)', stroke: 'var(--fig-error)' },
  cat1: { fill: 'color-mix(in oklab, var(--text) 6%, var(--bg))', stroke: 'var(--fig-line)' },
  cat2: { fill: 'color-mix(in oklab, var(--text) 12%, var(--bg))', stroke: 'var(--fig-line)' },
  cat3: { fill: 'color-mix(in oklab, var(--text) 18%, var(--bg))', stroke: 'var(--fig-line)' },
}
const inkFace = (t: Tone | null | undefined) => INK_FACE[t ?? 'base'] ?? INK_FACE.base

/** The surface colours part way through a state's fade (oklab, as the theme's colours are mixed). */
export function faceFadeStyle(was: Tone | null | undefined, now: Tone | undefined, k: number): { fill: string; stroke: string } {
  const a = inkFace(was)
  const b = inkFace(now)
  const p = `${(k * 100).toFixed(1)}%`
  return { fill: `color-mix(in oklab, ${b.fill} ${p}, ${a.fill})`, stroke: `color-mix(in oklab, ${b.stroke} ${p}, ${a.stroke})` }
}
