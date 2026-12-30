import type { Edge } from './net.ts'

/** Every spanning tree as edge numbers, at most `most` of them. */
export function trees(n: number, edges: Edge[], most = 400): number[][] {
  const out: number[][] = []
  const go = (i: number, got: number[], p: number[]) => {
    if (got.length === n - 1) { out.push(got); return }
    for (let j = i; j < edges.length && out.length < most; j++) { const [a, b] = edges[j]; if (p[a] !== p[b]) go(j + 1, [...got, j], p.map((x) => (x === p[b] ? p[a] : x))) }
  }
  go(0, [], Array.from({ length: n }, (_, v) => v))
  return out
}
