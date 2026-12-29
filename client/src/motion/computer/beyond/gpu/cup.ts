/*
  The cup of lesson 15-01 as corners and triangles, its camera, and a count of the pixels that its triangles cover.
  Rough or fine: the same outline with fewer or more corners. What is drawn is in cupPicture.ts. No React here.
*/

export type V3 = [number, number, number]

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

/* ---------------------------------------------------------------- the model */

/** What a surface is made of: 0 table, 1 blue glaze, 2 white glaze, 3 coffee. */
type Stuff = 0 | 1 | 2 | 3
export interface Mesh { at: V3[]; out: V3[]; tri: [number, number, number][]; stuff: Stuff[] }

/** Radius and height along the outline of the cup, from the foot up, over the rim and down inside. */
const CUP: [number, number][] = [[0.62, 0.12], [0.66, 0.06], [0.72, 0.06], [0.76, 0.16], [0.92, 0.3], [1.1, 0.55], [1.22, 0.9], [1.29, 1.3], [1.33, 1.72], [1.34, 1.79], [1.31, 1.82], [1.27, 1.79], [1.25, 1.72], [1.21, 1.42]]
const SAUCER: [number, number][] = [[0, 0.1], [0.72, 0.1], [0.84, 0.13], [1.3, 0.2], [1.75, 0.31], [2.02, 0.42], [2.06, 0.4], [2.03, 0.36], [1.7, 0.22], [1.2, 0.1], [0.95, 0.03], [0.9, 0]]

export function model(round: number): Mesh {
  const m: Mesh = { at: [], out: [], tri: [], stuff: [] }
  const add = (p: V3, n: V3) => { m.out.push(n); return m.at.push(p) - 1 }
  const quad = (a: number, b: number, c: number, d: number, s: Stuff) => { m.tri.push([a, b, c], [a, c, d]); m.stuff.push(s, s) }
  const lathe = (line: [number, number][], stuff: (i: number) => Stuff) => {
    const rows = line.map(([r, y], i) => {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]]
      const [nr, ny] = [b[1] - a[1], -(b[0] - a[0])]
      return Array.from({ length: round + 1 }, (_, k) => {
        const t = (2 * Math.PI * k) / round
        return add([r * Math.cos(t), y, r * Math.sin(t)], unit([nr * Math.cos(t), ny, nr * Math.sin(t)]))
      })
    })
    for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < round; k++) quad(rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k], stuff(i))
  }
  lathe(CUP, (i) => (i < 8 ? 1 : 2))
  lathe(SAUCER, () => 2)
  // The coffee: a flat disc.
  const mid = add([0, 1.44, 0], [0, 1, 0])
  const rim = Array.from({ length: round + 1 }, (_, k) => add([1.225 * Math.cos((2 * Math.PI * k) / round), 1.44, 1.225 * Math.sin((2 * Math.PI * k) / round)], [0, 1, 0]))
  for (let k = 0; k < round; k++) { m.tri.push([mid, rim[k], rim[k + 1]]); m.stuff.push(3) }
  // The handle: a ring of rings along an open curve.
  const [along, about] = [Math.max(4, round / 2), Math.max(4, Math.round(round / 3))]
  const way = (t: number): V3 => { const a = -1.95 + 3.4 * t; return [1.24 + 0.62 * Math.cos(a) * (1 + 0.1 * Math.sin(a)), 0.98 + 0.55 * Math.sin(a), 0] }
  const rings = Array.from({ length: along + 1 }, (_, i) => {
    const t = i / along
    const dir = unit(sub(way(t + 0.01), way(t - 0.01)))
    const side = unit(cross(dir, [0, 0, 1]))
    return Array.from({ length: about + 1 }, (_, k) => {
      const a = (2 * Math.PI * k) / about
      const n: V3 = [side[0] * Math.cos(a), side[1] * Math.cos(a), Math.sin(a)]
      const p = way(t)
      return add([p[0] + n[0] * 0.1, p[1] + n[1] * 0.1, n[2] * 0.17], n)
    })
  })
  for (let i = 0; i < along; i++) for (let k = 0; k < about; k++) quad(rings[i][k], rings[i][k + 1], rings[i + 1][k + 1], rings[i + 1][k], 1)
  return m
}

/* --------------------------------------------------------------- the camera */

export interface View { eye: V3; right: V3; up: V3; to: V3; zoom: number }
const looking = (eye: V3, at: V3, zoom: number): View => {
  const to = unit(sub(at, eye))
  const right = unit(cross(to, [0, 1, 0]))
  return { eye, right, up: cross(right, to), to, zoom }
}
export const EYE = looking([-1.1, 4.7, 8.2], [0.1, 0.72, 0], 3.35)
export const LAMP = unit([-5.5, 8.5, 2.6])
/** The lamp looks from far away, without perspective. */
export const FROM = looking([LAMP[0] * 12, LAMP[1] * 12, LAMP[2] * 12], [0, 0.5, 0], 1 / 3.4)

export const turned = ([x, y, z]: V3, angle: number): V3 => [x * Math.cos(angle) + z * Math.sin(angle), y, z * Math.cos(angle) - x * Math.sin(angle)]
/** A place in the picture: half its height is 1, the middle 0, y up. */
export function onScreen(p: V3): [x: number, y: number] {
  const q = sub(p, EYE.eye)
  const k = EYE.zoom / dot(q, EYE.to)
  return [dot(q, EYE.right) * k, dot(q, EYE.up) * k]
}

/** How many pixels the cup covers, and how often a triangle wanted one: most are wanted by several. */
export function measure(mesh: Mesh, width: number, height: number, angle: number): { pixels: number; wanted: number } {
  const half = height / 2
  const at = mesh.at.map((p) => { const [x, y] = onScreen(turned(p, angle)); return [width / 2 + x * half, half - y * half] })
  const seen = new Uint8Array(width * height)
  let [pixels, wanted] = [0, 0]
  for (const [a, b, c] of mesh.tri) {
    const [A, B, C] = [at[a], at[b], at[c]]
    const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])
    if (Math.abs(area) < 1e-9) continue
    const [y0, y1] = [Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)), Math.min(height - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5))]
    const [x0, x1] = [Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)), Math.min(width - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5))]
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const u = ((C[0] - B[0]) * (y + 0.5 - B[1]) - (C[1] - B[1]) * (x + 0.5 - B[0])) / area
      const v = ((A[0] - C[0]) * (y + 0.5 - C[1]) - (A[1] - C[1]) * (x + 0.5 - C[0])) / area
      if (u < 0 || v < 0 || u + v > 1) continue
      wanted++
      if (!seen[y * width + x]) { seen[y * width + x] = 1; pixels++ }
    }
  }
  return { pixels, wanted }
}
