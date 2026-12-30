/* Walks that use every edge once (Euler) or every vertex once (Hamilton). Edges are given by their number, so two bridges between the same places stay two. */
import { count, degrees, near, pieces, type Edge } from './net.ts'

export const odd = (n: number, edges: Edge[]) => degrees(n, edges).flatMap((d, v) => (d % 2 ? [v] : []))
/** Is there a walk through every edge, and may it end where it starts? */
export function euler(n: number, edges: Edge[]): 'circuit' | 'trail' | 'none' {
  const d = degrees(n, edges)
  const p = pieces(n, edges)
  if (new Set(p.filter((_, v) => d[v])).size > 1) return 'none'
  const o = odd(n, edges).length
  return o === 0 ? 'circuit' : o === 2 ? 'trail' : 'none'
}
/** Such a walk that goes on after the edges `used`, standing at v: edge numbers, or null. Hierholzer's cycles, put into each other. */
export function finish(n: number, edges: Edge[], used: number[], v: number): number[] | null {
  const free = edges.map((_, i) => i).filter((i) => !used.includes(i))
  if (!free.length) return []
  const rest = free.map((i) => edges[i])
  const o = odd(n, rest)
  if (euler(n, rest) === 'none' || !degrees(n, rest)[v] || (o.length && !o.includes(v))) return null
  const left = new Set(free)
  const stack: [number, number][] = [[v, -1]]
  const out: number[] = []
  while (stack.length) {
    const [at, by] = stack.at(-1)!
    const next = [...left].find((i) => edges[i].includes(at))
    if (next === undefined) { stack.pop(); if (by >= 0) out.unshift(by) } else { left.delete(next); stack.push([edges[next][0] === at ? edges[next][1] : edges[next][0], next]) }
  }
  return out
}
/** Goes on from the path w to a path, or a cycle, through every vertex; null when that cannot be. Null at once where it is clear that it cannot. */
export function hamilton(n: number, edges: Edge[], w: number[], cycle: boolean): number[] | null {
  const l = near(n, edges)
  const go = (p: number[], on: boolean[]): number[] | null => {
    const v = p.at(-1)!
    if (p.length === n) return !cycle || (n > 2 && l[v].includes(p[0])) ? p : null
    // Each vertex that is left needs two ways out, or one if it may be the end.
    let ends = 0
    for (let u = 0; u < n; u++) if (!on[u]) { const free = l[u].filter((x) => !on[x] || x === v || (cycle && x === p[0])).length; if (free < 2 && (cycle || !free || ++ends > 1)) return null }
    for (const u of [...l[v]].sort((a, b) => l[a].length - l[b].length)) if (!on[u]) { on[u] = true; const r = go([...p, u], on); if (r) return r; on[u] = false }
    return null
  }
  return go(w, Array.from({ length: n }, (_, v) => w.includes(v)))
}
/** A set of vertices whose going leaves more pieces than were taken: then there is no Hamilton cycle. */
export function tooMany(n: number, edges: Edge[]): number[] | null {
  for (let s = 1; s < 2 ** n - 1; s++) { const out = Array.from({ length: n }, (_, v) => v).filter((v) => (s >> v) & 1); if (out.length < n / 2 && count(pieces(n, edges, out)) > out.length) return out }
  return null
}
