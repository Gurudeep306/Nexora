/* Drawing in the plane: crossings, the faces of a drawing without crossings, and why some graphs have no such drawing. */
import { count, degrees, near, pieces, same, type Edge, type Spot } from './net.ts'

const turn = (a: Spot, b: Spot, c: Spot) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
/** Every two edges that cross, with the place. */
export function crossings(at: Spot[], edges: Edge[]): { e: number; f: number; x: number; y: number }[] {
  const out: { e: number; f: number; x: number; y: number }[] = []
  edges.forEach(([a, b], e) => edges.forEach(([c, d], f) => {
    if (f >= e || [c, d].includes(a) || [c, d].includes(b)) return
    const [p, q, r, s] = [turn(at[c], at[d], at[a]), turn(at[c], at[d], at[b]), turn(at[a], at[b], at[c]), turn(at[a], at[b], at[d])]
    if (p * q < 0 && r * s < 0) { const t = p / (p - q); out.push({ e, f, x: at[a][0] + (at[b][0] - at[a][0]) * t, y: at[a][1] + (at[b][1] - at[a][1]) * t }) }
  }))
  return out
}
/** Does an edge run through a vertex that is not its own? Then the drawing cannot be read. */
export const covered = (at: Spot[], edges: Edge[], far = 13) => edges.some(([a, b]) => at.some((p, v) => { if (v === a || v === b) return false; const [dx, dy] = [at[b][0] - at[a][0], at[b][1] - at[a][1]]; const t = ((p[0] - at[a][0]) * dx + (p[1] - at[a][1]) * dy) / (dx * dx + dy * dy || 1); return t > 0 && t < 1 && Math.hypot(at[a][0] + dx * t - p[0], at[a][1] + dy * t - p[1]) < far }))
/** The faces of a drawing with straight edges and no crossing, for a connected graph: each as the walk round it. The outer face comes first. */
export function faces(at: Spot[], edges: Edge[]): number[][] {
  const l = near(at.length, edges).map((x, v) => [...x].sort((a, b) => Math.atan2(at[a][1] - at[v][1], at[a][0] - at[v][0]) - Math.atan2(at[b][1] - at[v][1], at[b][0] - at[v][0])))
  const seen = new Set<string>()
  const out: number[][] = []
  for (const [a, b] of edges.flatMap(([a, b]): Edge[] => [[a, b], [b, a]])) {
    let [u, v] = [a, b]
    const walk: number[] = []
    while (!seen.has(`${u}>${v}`)) { seen.add(`${u}>${v}`); walk.push(u); const w = l[v][(l[v].indexOf(u) + 1) % l[v].length]; [u, v] = [v, w] }
    if (walk.length) out.push(walk)
  }
  const area = (w: number[]) => w.reduce((s, v, i) => { const q = w[(i + 1) % w.length]; return s + at[v][0] * at[q][1] - at[q][0] * at[v][1] }, 0)
  // The walk round the outside goes round the most room.
  const big = out.reduce((m, w) => (Math.abs(area(w)) > Math.abs(area(m)) ? w : m), out[0])
  return out.length ? [big, ...out.filter((w) => w !== big)] : []
}

const cache = new Map<string, boolean>()
/** Can it be drawn without a crossing? Vertices of degree one and two do not matter; what is left is tried by drawing two vertices into one. */
export function planar(n: number, edges: Edge[]): boolean {
  let e = edges.filter(([a, b]) => a !== b)
  e = e.filter((x, i) => e.findIndex((y) => same(x, y)) === i)
  for (;;) {
    const d = degrees(n, e)
    const one = d.indexOf(1)
    if (one >= 0) { e = e.filter((x) => !x.includes(one)); continue }
    const two = d.indexOf(2)
    if (two < 0) break
    const [p, q] = e.filter((x) => x.includes(two)).map((x) => (x[0] === two ? x[1] : x[0]))
    e = e.filter((x) => !x.includes(two))
    if (!e.some((x) => same(x, [p, q]))) e.push([p, q])
  }
  const used = [...new Set(e.flat())].sort((a, b) => a - b)
  if (e.length < 9) return true
  if (e.length > 3 * used.length - 6) return false
  const m = used.length
  e = e.map(([a, b]): Edge => [used.indexOf(a), used.indexOf(b)].sort((x, y) => x - y) as Edge).sort((x, y) => x[0] - y[0] || x[1] - y[1])
  const key = `${m}:${e.join(';')}`
  const known = cache.get(key)
  if (known !== undefined) return known
  // Wagner: a graph that cannot be drawn becomes K5 or K3,3 by drawing neighbours together and leaving out edges.
  const ok = !hasK33(m, e) && !e.some(([a, b]) => !planar(m, join(e, a, b)))
  cache.set(key, ok)
  return ok
}
const join = (e: Edge[], a: number, b: number) => e.map(([x, y]): Edge => [x === b ? a : x, y === b ? a : y])
/** K3,3 inside a graph on six vertices. */
function hasK33(n: number, e: Edge[]) {
  if (n !== 6) return false
  const has = (a: number, b: number) => e.some((x) => same(x, [a, b]))
  for (let i = 1; i < 6; i++) for (let j = i + 1; j < 6; j++) { const s = [0, i, j]; const t = [1, 2, 3, 4, 5].filter((v) => v !== i && v !== j); if (s.every((a) => t.every((b) => has(a, b)))) return true }
  return false
}
/** The heart of a graph that cannot be drawn: edges are left out as long as it stays impossible. What is left is K5 or K3,3 with vertices put on its edges (Kuratowski). */
export function heart(n: number, edges: Edge[]): { edges: number[]; kind: 'K5' | 'K3,3'; corners: number[] } | null {
  if (planar(n, edges)) return null
  let keep = edges.map((_, i) => i)
  for (let i = 0; i < edges.length; i++) { const less = keep.filter((x) => x !== i); if (!planar(n, less.map((x) => edges[x]))) keep = less }
  const d = degrees(n, keep.map((i) => edges[i]))
  const corners = d.flatMap((x, v) => (x > 2 ? [v] : []))
  return { edges: keep, kind: corners.length === 5 ? 'K5' : 'K3,3', corners }
}
export const whole = (n: number, edges: Edge[]) => count(pieces(n, edges)) === 1
