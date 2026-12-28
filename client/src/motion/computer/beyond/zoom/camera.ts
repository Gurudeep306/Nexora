/*
  The camera of the zoom: where it rests, how it travels, and where a point of a stop lies in its picture. The pictures
  are made with exactly these numbers (scripts/coa/parts/zoom.py reads them through scripts/coa/stops.mjs), so a name or
  an outline sits on the part it means. Plates are 10 wide here; x to the right, y away from the reader, z up.
*/
import { STOPS, type Box, type Part } from './stops.ts'

export type P3 = [x: number, y: number, z: number]
export interface Cam { at: P3; far: number; /** Degrees round the upright axis, and above the table. */ turn: number; tip: number; /** Of the lamps; only the pictures use it. */ power: number }

export const FOV = 32
export const REST: Cam[] = [
  { at: [0, 0.75, 2.1], far: 24, turn: -26, tip: 34, power: 1.2 }, { at: [0, 0, 0], far: 15.5, turn: -22, tip: 46, power: 1.7 }, { at: [0, 0, 0.2], far: 17.5, turn: -22, tip: 48, power: 1 },
  { at: [0, 0, 0], far: 18, turn: -14, tip: 60, power: 0.5 }, { at: [0, 0, 0], far: 16.5, turn: -14, tip: 58, power: 0.45 }, { at: [0.3, 0, 0.8], far: 18.6, turn: -20, tip: 52, power: 0.8 },
  { at: [0, 0, 0.3], far: 17, turn: -22, tip: 50, power: 1 }, { at: [0, 0, 0.4], far: 17, turn: -22, tip: 46, power: 1 }, { at: [0, 0, 1.1], far: 14.5, turn: -28, tip: 34, power: 1 },
]
/** How high the plate of a stop lies in the stop before it, in units of that one. */
export const LIES: Record<string, number> = { board: 0.2, package: 0.145, chip: 0.632, core: 0.0062, adder: 0.0125, bit: 0.2, gate: 0.2, transistor: 0.2 }
/** Pictures on the way into the next stop, while the deck opens, and in degrees while walking round a stop. */
export const STEPS = { go: 12, lift: 10 }
export const TURNS = Array.from({ length: 15 }, (_, i) => (i - 7) * 4)
/** Stops that can be walked round. The others are flat, or carry signals that are lit for one view only. */
export const TURNABLE = 4

const rad = (d: number) => (d * Math.PI) / 180
export const ease = (t: number) => t * t * (3 - 2 * t)

/** Place and scale of the next plate, both 10 wide. */
export function inner(i: number): { at: P3; scale: number } {
  const [s, n] = [STOPS[i], STOPS[i + 1]]
  const p = s.parts.find((q) => q.id === s.door)!
  const k = 10 / s.plate[0]
  return { at: [p.x * k, -p.z * k, LIES[n.id] * k], scale: (p.w * k) / 10 }
}

/** The camera on the way from stop i (t = 0) to the next (t = 1), and the point round which everything grows. */
export function onTheWay(i: number, t: number): Cam & { fixed: P3; grow: number } {
  const [r, n] = [REST[i], REST[i + 1]]
  const { at, scale } = inner(i)
  const e = ease(t)
  const q = (scale * n.far) / r.far
  const end = at.map((v, k) => v + scale * n.at[k])
  const fixed = end.map((v, k) => (v - q * r.at[k]) / (1 - q)) as P3
  const w = q ** e
  const mix = (a: number, b: number) => a + (b - a) * e
  return { at: fixed.map((f, k) => f + (r.at[k] - f) * w) as P3, far: r.far * w, turn: mix(r.turn, n.turn), tip: mix(r.tip, n.tip), power: mix(r.power, n.power), fixed, grow: w }
}

/** Where a point lies in a picture 2 high, its middle at 0; y goes down. Depth grows away from the camera. */
export function seen(c: Cam, p: P3): { x: number; y: number; depth: number } {
  const [a, e] = [rad(c.turn - 90), rad(c.tip)]
  const back: P3 = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]
  const v = p.map((q, k) => q - c.at[k])
  const dot = (b: P3) => v[0] * b[0] + v[1] * b[1] + v[2] * b[2]
  const depth = c.far - dot(back)
  const f = 1 / (Math.tan(rad(FOV) / 2) * depth)
  return { x: dot([-Math.sin(a), Math.cos(a), 0]) * f, y: -dot([-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)]) * f, depth }
}

/** The deck of the laptop swings up on its back edge (as `up` in models_laptop.py). */
function onDeck([x, y, z]: P3, open: number): P3 {
  const a = rad(-73 * open)
  const [c, s] = [Math.cos(a), Math.sin(a)]
  const [y0, z0] = [4.75, 0.6]
  return [x, y * c - z * s + y0 - (y0 * c - z0 * s) - 0.05 * open, y * s + z * c + z0 - (y0 * s + z0 * c) + 0.55 * open]
}

/** A point of a part, given in the units of its stop as in stops.ts: x, up, z towards the reader. */
export function point(stop: number, part: Part | null, x: number, up: number, z: number, open = 0): P3 {
  const k = 10 / STOPS[stop].plate[0]
  let p: P3 = [x, -z, up]
  if (part?.tilt) {
    // A lid that leans back round its lower edge.
    const [h, a] = [up - part.y, rad(part.tilt)]
    const d = -z + part.z
    p = [x, -part.z + d * Math.cos(a) + h * Math.sin(a), part.y + h * Math.cos(a) - d * Math.sin(a)]
  }
  if (part?.deck) p = onDeck(p, open)
  return p.map((v) => v * k) as P3
}

const corners = (b: Box): P3[] => [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [0, 1].map((h): P3 => [b.x + (i * b.w) / 2, b.y + h * b.h, b.z + (j * b.d) / 2])))

/** The outline of a part in the picture: the hull of its box. */
export function outline(stop: number, part: Part, cam: Cam, open: number): [number, number][] {
  const pts = corners(part).map(([x, y, z]) => seen(cam, point(stop, part, x, y, z, open))).map((p): [number, number] => [p.x, p.y]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (list: [number, number][]) => {
    const out: [number, number][] = []
    for (const p of list) {
      while (out.length > 1 && (out[out.length - 1][0] - out[out.length - 2][0]) * (p[1] - out[out.length - 2][1]) - (out[out.length - 1][1] - out[out.length - 2][1]) * (p[0] - out[out.length - 2][0]) <= 0) out.pop()
      out.push(p)
    }
    return out.slice(0, -1)
  }
  return [...half(pts), ...half(pts.reverse())]
}

export const holds = (poly: [number, number][], x: number, y: number) => poly.reduce((inside, [x1, y1], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !inside : inside }, false)
export const area = (poly: [number, number][]) => Math.abs(poly.reduce((n, [x, y], i) => { const [u, v] = poly[(i + 1) % poly.length]; return n + x * v - u * y }, 0)) / 2
