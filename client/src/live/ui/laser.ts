/*
  The board's laser pointer (docs/redesign/05-social-live-ai.md §25): the
  behaviour tldraw published (tldraw.dev/blog/redesigning-lasers), in our own
  code (no tldraw code is used).
    1. While the laser keeps moving, its strokes stay; lifting the pen ends
       a stroke, not the session.
    2. After 1.2 s with no laser input the whole session fades together,
       over 500 ms on an ease-in curve, so every session takes the same time.
    3. Esc, another tool or another page clears it at once.
  Pure: the board draws `strokes` with `opacity(session, now)`; points also
  go to viewers as ephemeral "laser" events (src/live/signal.js).
  Tests: tests/board-laser.test.js.
*/

export const LASER_HOLD_MS = 1200
export const LASER_FADE_MS = 500

/** A point: x, y on the page, and when it was drawn (ms). */
export type LaserPoint = [number, number, number]
export interface LaserStroke {
  id: string
  pts: LaserPoint[]
  /** The pen lifted. */
  done: boolean
}
export interface LaserSession {
  strokes: LaserStroke[]
  /** The last laser input (a point or a lift); 0 when empty. */
  lastInputAt: number
}

export const emptyLaser = (): LaserSession => ({ strokes: [], lastInputAt: 0 })

let seq = 0
const newId = () => `l${Date.now().toString(36)}${(seq++).toString(36)}`

/**
 * Adds a point. A point after the pen lifted starts a new stroke in the same
 * session, unless the session has already faded away (then it starts fresh).
 */
export function addPoint(s: LaserSession, x: number, y: number, now: number): LaserSession {
  const base = isGone(s, now) ? emptyLaser() : s
  const last = base.strokes[base.strokes.length - 1]
  const strokes = last && !last.done ? [...base.strokes.slice(0, -1), { ...last, pts: [...last.pts, [x, y, now] as LaserPoint] }] : [...base.strokes, { id: newId(), pts: [[x, y, now] as LaserPoint], done: false }]
  return { strokes, lastInputAt: now }
}

/** The pen lifted: the stroke ends, the session goes on. */
export function lift(s: LaserSession, now: number): LaserSession {
  if (!s.strokes.length) return s
  const last = s.strokes[s.strokes.length - 1]
  return { strokes: [...s.strokes.slice(0, -1), { ...last, done: true }], lastInputAt: now }
}

/** Esc, another tool, another page: gone at once. */
export const clearLaser = (): LaserSession => emptyLaser()

/** How opaque the whole session is now: 1 while held, then an ease-in fade to 0. */
export function opacity(s: LaserSession, now: number): number {
  if (!s.strokes.length) return 0
  const idle = now - s.lastInputAt
  if (idle <= LASER_HOLD_MS) return 1
  const t = Math.min(1, (idle - LASER_HOLD_MS) / LASER_FADE_MS)
  // Ease in (cubic): slow at first, then quickly gone.
  return Math.max(0, 1 - t * t * t)
}

/** Faded away completely (the board can drop it and stop drawing frames). */
export function isGone(s: LaserSession, now: number): boolean {
  return !s.strokes.length || now - s.lastInputAt >= LASER_HOLD_MS + LASER_FADE_MS
}

/** "Laser tail: Dot only": just the newest point of the newest stroke. */
export function dotOnly(s: LaserSession): LaserPoint | null {
  const last = s.strokes[s.strokes.length - 1]
  return last?.pts[last.pts.length - 1] ?? null
}
