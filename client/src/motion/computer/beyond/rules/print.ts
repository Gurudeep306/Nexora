/*
  Computer Organisation, beyond: printing two layers of wiring (17-02) as boxes that grow and shrink. A place on the way
  is one number: 0 is the first step finished, 15 the last, and between two whole numbers the work of a step is under
  way. No drawing here. x to the right, z towards the reader, y up; the measures are those of rules/fab.ts.
*/
import { HOLE, PITCH, WIDTH } from './fab.ts'

export type Stuff = 'silicon' | 'glass1' | 'glass2' | 'resist' | 'lit' | 'copper' | 'rough' | 'chrome' | 'quartz' | 'beam'
export interface Slab {
  stuff: Stuff
  /** Which step group it belongs to: 0 the ground, 1 and 2 the layers. */
  layer: 0 | 1 | 2
  x: number; z: number; w: number; d: number
  /** Bottom and top at the place `at`. Nothing is there while they are equal. */
  tall: (at: number) => [number, number]
  /** Which post or wire it is, from the left. */
  k?: number
}
export const [WIDE, DEEP, TALL, GROOVE, RESIST] = [8.6, 5.4, 1, 0.72, 0.5]
const LINES = [0, 1, 2, 3].map((i) => (i - 1.5) * PITCH)
/** The front row of holes is cut open, so that the posts are seen from the side. */
export const ROWS = [DEEP / 2, -0.35]
const part = (v: number) => Math.min(1, Math.max(0, v))
/** How far a step is done: 0 before, 1 after. */
const done = (at: number, step: number) => part(at - step + 1)

/** What is left of a..b between openings round `marks`. */
export function spans(marks: number[], wide: number, a: number, b: number): [number, number][] {
  const out: [number, number][] = []
  let x = a
  for (const m of [...marks].sort((p, q) => p - q)) {
    const [lo, hi] = [Math.max(a, m - wide / 2), Math.min(b, m + wide / 2)]
    if (hi <= a || lo >= b) continue
    if (lo > x) out.push([x, lo])
    x = hi
  }
  if (x < b) out.push([x, b])
  return out
}

/** The boxes round the openings of a mask, and those in them. */
function pattern(kind: 'lines' | 'holes', dx: number): { round: Omit<Slab, 'stuff' | 'layer' | 'tall'>[]; open: Omit<Slab, 'stuff' | 'layer' | 'tall'>[] } {
  const [round, open]: ReturnType<typeof pattern>['round'][] = [[], []]
  const marks = LINES.map((x) => x + dx)
  const wide = kind === 'lines' ? WIDTH : HOLE
  const across = (z: number, d: number) => {
    for (const [a, b] of spans(marks, wide, -WIDE / 2, WIDE / 2)) round.push({ x: (a + b) / 2, w: b - a, z, d })
    marks.forEach((m, k) => {
      const [a, b] = [Math.max(-WIDE / 2, m - wide / 2), Math.min(WIDE / 2, m + wide / 2)]
      if (b > a) open.push({ x: (a + b) / 2, w: b - a, z, d, k })
    })
  }
  if (kind === 'lines') { across(0, DEEP); return { round, open } }
  for (const [a, b] of spans(ROWS, HOLE, -DEEP / 2, DEEP / 2)) round.push({ x: 0, w: WIDE, z: (a + b) / 2, d: b - a })
  for (const z of ROWS) { const [a, b] = [z - HOLE / 2, Math.min(DEEP / 2, z + HOLE / 2)]; across((a + b) / 2, b - a) }
  return { round, open }
}

function layer(n: 1 | 2, dx: number): Slab[] {
  const kind = n === 1 ? 'lines' : 'holes'
  const from = (n - 1) * 8
  const [low, top] = [(n - 1) * TALL, n * TALL]
  const foot = kind === 'lines' ? top - GROOVE : low
  const { round, open } = pattern(kind, dx)
  const step = (at: number, k: number) => done(at, from + k)
  const glass: Stuff = n === 1 ? 'glass1' : 'glass2'
  const out: Slab[] = []
  const add = (stuff: Stuff, list: typeof round, tall: Slab['tall']) => { for (const b of list) out.push({ ...b, stuff, layer: n, tall }) }
  const grown = (at: number) => low + (top - low) * step(at, 0)
  // One block until the digging starts; then what stands between the openings, and the ground in them.
  add(glass, [{ x: 0, w: WIDE, z: 0, d: DEEP }], (at) => [low, step(at, 4) ? low : grown(at)])
  add(glass, round, (at) => [low, step(at, 4) ? top : low])
  add(glass, open, (at) => [low, step(at, 4) ? top - (top - foot) * step(at, 4) : low])
  add('copper', open, (at) => [foot, foot + (top - foot + 0.002) * part(step(at, 6) * 1.4)])
  add('rough', [{ x: 0, w: WIDE, z: 0, d: DEEP }], (at) => [top, top + 0.2 * part(step(at, 6) * 3 - 2) * (1 - step(at, 7))])
  const lacquer = (at: number) => top + RESIST * step(at, 1)
  add('resist', [{ x: 0, w: WIDE, z: 0, d: DEEP }], (at) => [top, step(at, 2) ? top : lacquer(at)])
  add('resist', round, (at) => [top, step(at, 2) ? top + RESIST * (1 - step(at, 5)) : top])
  add('lit', open, (at) => [top, step(at, 2) ? top + RESIST * (1 - step(at, 3)) : top])
  // The mask comes down for one step and leaves again.
  const mask = (at: number) => { const s = step(at, 2) * (1 - step(at, 3)); return { s, y: top + 1.75 + (1 - s) * 2.6 } }
  add('chrome', round, (at) => { const { s, y } = mask(at); return [y, s > 0.02 ? y + 0.05 : y] })
  add('quartz', [{ x: 0, w: WIDE, z: 0, d: DEEP }], (at) => { const { s, y } = mask(at); return [y + 0.05, s > 0.02 ? y + 0.21 : y + 0.05] })
  add('beam', open, (at) => { const s = part(step(at, 2) * 4 - 3) * (1 - part(step(at, 3) * 4)); const y = mask(at).y; return [top + RESIST, s > 0 ? y : top + RESIST] })
  return out
}

/** Everything in the picture; `dx`: how far the second mask lies beside its place. */
export const slabs = (dx: number): Slab[] => [
  { stuff: 'silicon', layer: 0, x: 0, z: 0, w: WIDE, d: DEEP, tall: () => [-0.9, 0] },
  ...layer(1, 0), ...layer(2, dx),
]
/** The top of what stands at `at`, without the mask. */
export const height = (at: number) => Math.max(0, ...layer(1, 0).concat(layer(2, 0)).filter((s) => !['chrome', 'quartz', 'beam'].includes(s.stuff)).map((s) => { const [a, b] = s.tall(at); return b > a ? b : 0 }))
