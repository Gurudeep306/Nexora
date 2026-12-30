/* Colours for vertices and edges, independent sets, covers and matchings. All exact, for graphs of at most about 16 vertices. */
import { choose, near, type Edge } from './net.ts'

/** Colours 0, 1, … so that neighbours differ, with at most k of them and `fixed` kept; null when it cannot be. */
export function paint(n: number, edges: Edge[], k: number, fixed: (number | null)[] = []): number[] | null {
  const l = near(n, edges)
  const c: number[] = Array.from({ length: n }, (_, v) => fixed[v] ?? -1)
  if (c.some((x, v) => x >= k || (x >= 0 && l[v].some((w) => c[w] === x)))) return null
  const free = (v: number) => Array.from({ length: k }, (_, i) => i).filter((i) => !l[v].some((w) => c[w] === i))
  const go = (): boolean => {
    let [best, room]: [number, number[]] = [-1, []]
    for (let v = 0; v < n; v++) if (c[v] < 0) { const f = free(v); if (best < 0 || f.length < room.length || (f.length === room.length && l[v].length > l[best].length)) [best, room] = [v, f] }
    if (best < 0) return true
    const top = Math.max(-1, ...c)
    for (const x of room) { if (x > top + 1) break; c[best] = x; if (go()) return true; c[best] = -1 }
    return false
  }
  return go() ? c : null
}
export const chromatic = (n: number, edges: Edge[]) => { let k = n ? 1 : 0; while (!paint(n, edges, k)) k++; return k }
/** The colours that the greedy rule gives in this order. */
export function greedy(n: number, edges: Edge[], order: number[]): number[] {
  const l = near(n, edges)
  const c = Array<number>(n).fill(-1)
  for (const v of order) { let x = 0; while (l[v].some((w) => c[w] === x)) x++; c[v] = x }
  return c
}
/** Edges that share an end are neighbours: the line graph. */
export const lineEdges = (edges: Edge[]) => edges.flatMap((e, i) => edges.slice(0, i).flatMap((f, j): Edge[] => (e.some((v) => f.includes(v)) ? [[j, i]] : [])))
const has = (edges: Edge[], a: number, b: number) => edges.some((e) => e.includes(a) && e.includes(b))
/** A largest set of vertices that are all neighbours. */
export function clique(n: number, edges: Edge[]): number[] { for (let k = n; k > 0; k--) for (const s of choose(n, k)) if (s.every((a, i) => s.slice(0, i).every((b) => has(edges, a, b)))) return s; return [] }
export const free = (edges: Edge[], s: number[]) => !edges.some(([a, b]) => s.includes(a) && s.includes(b))
export function independent(n: number, edges: Edge[]): number[] { for (let k = n; k > 0; k--) for (const s of choose(n, k)) if (free(edges, s)) return s; return [] }
/** Independent, and no vertex can be added. The smallest and the largest of them. */
export function maximal(n: number, edges: Edge[]): { small: number[]; large: number[] } {
  let small: number[] | null = null
  for (let k = 1; k <= n && !small; k++) for (const s of choose(n, k)) if (full(n, edges, s)) { small = s; break }
  return { small: small ?? [], large: independent(n, edges) }
}
export const full = (n: number, edges: Edge[], s: number[]) => free(edges, s) && Array.from({ length: n }, (_, v) => v).every((v) => s.includes(v) || !free(edges, [...s, v]))
export const covers = (edges: Edge[], s: number[]) => edges.every(([a, b]) => s.includes(a) || s.includes(b))
export const smallCover = (n: number, edges: Edge[]) => { const i = independent(n, edges); return Array.from({ length: n }, (_, v) => v).filter((v) => !i.includes(v)) }
export const isMatching = (edges: Edge[], m: number[]) => { const v = m.flatMap((i) => edges[i]); return new Set(v).size === v.length }
/** A path that begins and ends at a vertex without a partner and changes between free and matched edges: edge numbers, or null when there is none. */
export function augment(n: number, edges: Edge[], m: number[]): number[] | null {
  const taken = new Set(m.flatMap((i) => edges[i]))
  const go = (v: number, seen: number[], path: number[]): number[] | null => {
    for (let i = 0; i < edges.length; i++) {
      if (!edges[i].includes(v) || m.includes(i) !== (path.length % 2 === 1)) continue
      const w = edges[i][0] === v ? edges[i][1] : edges[i][0]
      if (seen.includes(w)) continue
      if (path.length % 2 === 0 && !taken.has(w)) return [...path, i]
      const r = go(w, [...seen, w], [...path, i])
      if (r) return r
    }
    return null
  }
  for (let v = 0; v < n; v++) if (!taken.has(v)) { const r = go(v, [v], []); if (r) return r }
  return null
}
export const flip = (m: number[], path: number[]) => [...m.filter((i) => !path.includes(i)), ...path.filter((i) => !m.includes(i))].sort((a, b) => a - b)
export function largest(n: number, edges: Edge[]): number[] { let m: number[] = []; for (;;) { const p = augment(n, edges, m); if (!p) return m; m = flip(m, p) } }
/** All matchings of each size: how many. The empty one counts. */
export function matchings(edges: Edge[]): number[] {
  const out: number[] = []
  const go = (i: number, used: number[], k: number) => { if (i === edges.length) { out[k] = (out[k] ?? 0) + 1; return } go(i + 1, used, k); if (!edges[i].some((v) => used.includes(v))) go(i + 1, [...used, ...edges[i]], k + 1) }
  go(0, [], 0)
  return out
}
