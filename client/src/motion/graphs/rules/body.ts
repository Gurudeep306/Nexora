/* The five regular bodies, worked out from their vertices: edges are the shortest distances, faces are found on the outside. And each one laid flat by looking in through one face. */
import type { Edge } from './net.ts'

export type V3 = [number, number, number]
export type BodyName = 'tetrahedron' | 'cube' | 'octahedron' | 'dodecahedron' | 'icosahedron'
const g = (1 + Math.sqrt(5)) / 2
const signs = (n: number) => Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, k) => ((i >> k) & 1 ? 1 : -1)))
const spin = ([a, b, c]: V3): V3[] => [[a, b, c], [b, c, a], [c, a, b]]
const RAW: Record<BodyName, V3[]> = {
  tetrahedron: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
  cube: signs(3) as V3[],
  octahedron: signs(1).flatMap(([s]) => spin([s, 0, 0])),
  dodecahedron: [...(signs(3) as V3[]), ...signs(2).flatMap(([s, t]) => spin([0, s / g, t * g]))],
  icosahedron: signs(2).flatMap(([s, t]) => spin([0, s, t * g])),
}
const minus = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l] }
const mean = (l: V3[]): V3 => [0, 1, 2].map((k) => l.reduce((s, p) => s + p[k], 0) / l.length) as V3
export interface Body { v: V3[]; edges: Edge[]; /** Vertices in order round each face; the first one is on top. */ faces: number[][] }
function build(raw: V3[]): Body {
  let v = raw.map(unit)
  const d = (a: number, b: number) => Math.hypot(...minus(v[a], v[b]))
  const all = v.flatMap((_, a) => v.slice(0, a).map((_, b): Edge => [b, a]))
  const least = Math.min(...all.map(([a, b]) => d(a, b)))
  const edges = all.filter(([a, b]) => d(a, b) < least + 1e-6)
  const found = new Map<string, number[]>()
  for (const [a, b] of edges) for (const c of v.keys()) {
    if (c === a || c === b) continue
    const n = unit(cross(minus(v[b], v[a]), minus(v[c], v[a])))
    const h = dot(n, v[a])
    if (Math.abs(h) < 1e-6 || v.some((p) => dot(n, p) * Math.sign(h) > Math.abs(h) + 1e-6)) continue
    const on = [...v.keys()].filter((p) => Math.abs(dot(n, v[p]) - h) < 1e-6)
    const m = mean(on.map((p) => v[p]))
    const x = unit(minus(v[on[0]], m))
    const y = cross(unit(m), x)
    found.set(on.join(), on.sort((p, q) => Math.atan2(dot(minus(v[p], m), y), dot(minus(v[p], m), x)) - Math.atan2(dot(minus(v[q], m), y), dot(minus(v[q], m), x))))
  }
  const faces = [...found.values()]
  // The first face is turned to the top.
  const up = unit(mean(faces[0].map((p) => v[p])))
  const x = unit(cross(up, unit(minus(v[faces[0][0]], mean(faces[0].map((p) => v[p]))))))
  const z = cross(x, up)
  v = v.map((p) => [dot(p, x), dot(p, up), dot(p, z)])
  return { v, edges, faces }
}
export const BODIES = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, build(v)])) as Record<BodyName, Body>
/** The body laid flat: every vertex as it is seen from a point just above the top face. That face becomes the outside. */
export function flat(b: Body, wide = 2.3): V3[] {
  const top = b.v[b.faces[0][0]][1]
  const eye = top + (b.faces.length > 12 ? 0.15 : 0.45)
  const seen = b.v.map(([x, y, z]): V3 => [x / (eye - y), 0, z / (eye - y)])
  const far = Math.max(...seen.map((p) => Math.hypot(p[0], p[2])))
  return seen.map(([x, , z]) => [(x / far) * wide, 0, (z / far) * wide])
}
