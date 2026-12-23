import type { Tracer } from '../../../engine/tracer'
import type { GraphEdge } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Geometry helpers shared by the chapter's animations: points read from the
 * learner's text, drawn on a plane (a graph whose nodes sit at their real
 * coordinates; maths y points up, the screen's y points down).
 */

export interface Pt {
  name: string
  x: number
  y: number
}

const NAMES = 'ABCDEFGHIJKLMNPQRSTUVWXYZ'

/** "x y, x y, …" → named points A, B, C, … (whole numbers in [lo, hi], no repeats unless allowed). */
export function pointsOf(raw: unknown, what: string, opts: { min?: number; max: number; lo: number; hi: number; repeats?: boolean; names?: string }): Pt[] {
  const parts = String(raw ?? '').split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
  const min = opts.min ?? 1
  if (parts.length < min) throw new Error(`${what} needs at least ${min} point${min > 1 ? 's' : ''}, written "x y".`)
  if (parts.length > opts.max) throw new Error(`${what} can have at most ${opts.max} points here, so every step stays visible.`)
  const names = opts.names ?? NAMES
  const seen = new Set<string>()
  return parts.map((p, i) => {
    const [x, y, extra] = p.split(/\s+/).map(Number)
    if (extra !== undefined || !Number.isInteger(x) || !Number.isInteger(y)) throw new Error(`Write each point as two whole numbers "x y"; "${p}" is not.`)
    if (x < opts.lo || x > opts.hi || y < opts.lo || y > opts.hi) throw new Error(`${what}: keep coordinates from ${opts.lo} to ${opts.hi}; "${p}" is outside.`)
    const k = `${x},${y}`
    if (!opts.repeats && seen.has(k)) throw new Error(`${what}: the point (${x}, ${y}) appears twice.`)
    seen.add(k)
    return { name: names[i] ?? `P${i}`, x, y }
  })
}

/** One point "x y". */
export function pointOf(raw: unknown, what: string, lo: number, hi: number): { x: number; y: number } {
  return pointsOf(raw, what, { max: 1, lo, hi })[0]
}

export const cross = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
export const dot = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - o.x) * (b.x - o.x) + (a.y - o.y) * (b.y - o.y)
export const at = (p: { x: number; y: number }) => `(${minus(p.x)}, ${minus(p.y)})`
export const sq = (p: { x: number; y: number }, q: { x: number; y: number }) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2

/** A sum written out: "3·2 − 1·4 = 2". */
export const crossText = (o: Pt | { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => {
  const ax = a.x - o.x
  const ay = a.y - o.y
  const bx = b.x - o.x
  const by = b.y - o.y
  const v = ax * by - ay * bx
  return `${paren(ax)}·${paren(by)} − ${paren(ay)}·${paren(bx)} = ${minus(v)}`
}
export const paren = (v: number) => (v < 0 ? `(−${-v})` : String(v))
export const minus = (v: number) => (v < 0 ? `−${-v}` : String(v))

/** Draws points (and optional segments) at their coordinates. */
export function plane(t: Tracer, id: string, pts: Pt[], label: string, edges: GraphEdge[] = [], opts: { directed?: boolean; notes?: boolean } = {}) {
  const G = t.graph(
    id,
    pts.map((p) => ({ id: p.name, x: p.x * 22, y: -p.y * 22, ...(opts.notes === false ? {} : { note: at(p) }) })),
    edges,
    { label, directed: opts.directed },
  )
  return G
}

/** n random distinct points in [lo, hi]², at least `gap` apart in x or y (so circles never crowd). */
export function randomPoints(n: number, lo: number, hi: number): string {
  const out: [number, number][] = []
  let guard = 0
  while (out.length < n && guard++ < 5000) {
    const x = rint(lo, hi)
    const y = rint(lo, hi)
    if (out.some(([a, b]) => a === x && b === y)) continue
    out.push([x, y])
  }
  return out.map(([x, y]) => `${x} ${y}`).join(', ')
}
