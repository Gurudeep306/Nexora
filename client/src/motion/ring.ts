/*
  Nexora Motion: a ring of stations (Structure kind `ring`).

  Signals go round clockwise. An arc is what is on the cable now: a frame, the
  token, a single bit. Its head and its length are measured in turns of the
  ring, so 1.25 is one and a quarter times round, and an arc glides the way
  the signal travels. A frame longer than the ring covers all of it: its
  sender takes its own first bits off while it still sends the last ones.

  How to use it: docs/ui/space-and-ring.md. Pure and free of React.
*/
import type { RingData, Tone } from './model.ts'

/** A point on the circle, clockwise from the top, for a place in turns. */
export const onRing = (cx: number, cy: number, r: number, turns: number): [number, number] => [cx + r * Math.sin(turns * 2 * Math.PI), cy - r * Math.cos(turns * 2 * Math.PI)]

export interface RingArc {
  id: string
  head: number
  len: number
  tone: Tone
  label?: string
  /** How far inside the cable its label starts (px). */
  inset: number
}
export interface RingPlot {
  kind: 'ring'
  id: string
  w: number
  h: number
  cx: number
  cy: number
  r: number
  bits: number
  arcs: RingArc[]
  centre: string[]
}

/** SVG path of an arc that ends at `head`; a full circle when it covers the ring. */
export function arcPath(cx: number, cy: number, r: number, head: number, len: number): string {
  const n = Math.min(len, 1)
  if (n >= 0.9999) {
    const [a, b] = [onRing(cx, cy, r, head), onRing(cx, cy, r, head + 0.5)]
    return `M${a}A${r},${r} 0 1 1 ${b}A${r},${r} 0 1 1 ${a}`
  }
  const [a, b] = [onRing(cx, cy, r, head - n), onRing(cx, cy, r, head)]
  return `M${a}A${r},${r} 0 ${n > 0.5 ? 1 : 0} 1 ${b}`
}

/** Places the ring for a stage `width` px wide; `size` is the size of the station boxes. */
export function ringLayout(id: string, d: RingData, width: number, size: { w: number; h: number }): { plot: RingPlot; at: { x: number; y: number }[] } {
  const half = Math.max(size.w, size.h) / 2
  // Boxes stand outside the cable. Neighbours need room for a box each, so many stations need a larger ring.
  const n = Math.max(1, d.stations.length)
  const need = n > 1 ? (Math.hypot(size.w, size.h) + 4) / (2 * Math.sin(Math.PI / n)) : 0
  const outer = Math.max(need, Math.min(150, Math.max(70, width / 2 - half - 4)))
  const r = outer - half - 12
  const c = outer + half + 2
  return {
    at: d.stations.map((_, i) => {
      const [x, y] = onRing(c, c, outer, i / n)
      return { x: x - size.w / 2, y: y - size.h / 2 }
    }),
    plot: {
      kind: 'ring',
      id,
      w: 2 * c,
      h: 2 * c,
      cx: c,
      cy: c,
      r,
      bits: d.bits ?? 0,
      centre: d.centre ?? [],
      arcs: d.arcs.map((a, i) => ({ ...a, inset: 9 + i * 16 })),
    },
  }
}
