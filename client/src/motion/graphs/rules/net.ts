/* Graphs of at most a few dozen vertices: reading one from a figure file, and what is asked about it. Vertices are 0 … n − 1. */
export type Edge = [number, number]
export type Spot = [number, number]
export interface Net { names: string[]; edges: Edge[]; at: Spot[] }
/** One of: `make` (K5, C7, P8, K3,4, W5, Q3, petersen, grid3x3, empty6) or `names` with `edges` ("AB BC"). `not`: the complement of it. */
export interface NetOf { make?: string; names?: string; edges?: string; at?: Spot[]; not?: boolean }

export const [WIDE, TALL] = [320, 280]
const LETTERS = 'ABCDEFGHIJKLMNOP'
const ring = (n: number, r = 104, turn = -Math.PI / 2, c: Spot = [WIDE / 2, TALL / 2]): Spot[] => Array.from({ length: n }, (_, i) => { const t = turn + (i / n) * 2 * Math.PI; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)] })
export const same = (a: Edge, b: Edge) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0])
const every = (n: number): Edge[] => Array.from({ length: n }, (_, a) => Array.from({ length: n - a - 1 }, (_, k): Edge => [a, a + k + 1])).flat()

function make(name: string): Net {
  const named = (n: number) => LETTERS.slice(0, n).split('')
  let m = /^(K|C|P|W|empty)(\d+)$/.exec(name)
  if (m) {
    const [kind, n] = [m[1], +m[2]]
    if (n < 1 || n > 16 || ((kind === 'C' || kind === 'W') && n < 3)) throw new Error('make: at most 16 vertices')
    const path: Edge[] = Array.from({ length: n - 1 }, (_, i) => [i, i + 1])
    if (kind === 'W') return { names: named(n + 1), edges: [...path, [n - 1, 0], ...path.map(([a]): Edge => [a, n]), [n - 1, n]], at: [...ring(n), [WIDE / 2, TALL / 2]] }
    if (kind === 'P') return { names: named(n), edges: path, at: path.concat([[0, 0]]).map((_, i) => [24 + (i * 272) / Math.max(1, n - 1), TALL / 2 + (i % 2 ? 26 : -26)]) }
    return { names: named(n), edges: kind === 'K' ? every(n) : kind === 'C' ? [...path, [n - 1, 0]] : [], at: ring(n, 104, n === 4 ? -Math.PI * 0.75 : -Math.PI / 2) }
  }
  m = /^K(\d),(\d)$/.exec(name)
  if (m) {
    const [a, b] = [+m[1], +m[2]]
    const row = (n: number, y: number): Spot[] => Array.from({ length: n }, (_, i) => [WIDE / 2 + (i - (n - 1) / 2) * Math.min(76, 270 / Math.max(1, n - 1)), y])
    return { names: named(a + b), edges: Array.from({ length: a }, (_, i) => Array.from({ length: b }, (_, j): Edge => [i, a + j])).flat(), at: [...row(a, 64), ...row(b, 216)] }
  }
  if (name === 'Q3') return { names: ['000', '001', '010', '011', '100', '101', '110', '111'], edges: every(8).filter(([a, b]) => [1, 2, 4].includes(a ^ b)), at: Array.from({ length: 8 }, (_, v) => [64 + (v & 1 ? 128 : 0) + (v & 4 ? 64 : 0), 236 - (v & 2 ? 128 : 0) - (v & 4 ? 64 : 0)]) }
  if (name === 'petersen') return { names: named(10), edges: [0, 1, 2, 3, 4].flatMap((i): Edge[] => [[i, (i + 1) % 5], [i, i + 5], [i + 5, ((i + 2) % 5) + 5]]), at: [...ring(5, 116, -Math.PI / 2, [WIDE / 2, 150]), ...ring(5, 56, -Math.PI / 2, [WIDE / 2, 150])] }
  m = /^grid(\d)x(\d)$/.exec(name)
  if (m) {
    const [r, c] = [+m[1], +m[2]]
    const id = (i: number, j: number) => i * c + j
    const gap = Math.min(78, 210 / Math.max(1, r - 1), 270 / Math.max(1, c - 1))
    const cells = Array.from({ length: r * c }, (_, k) => [Math.floor(k / c), k % c])
    return { names: named(r * c), edges: cells.flatMap(([i, j]): Edge[] => [...(j + 1 < c ? [[id(i, j), id(i, j + 1)] as Edge] : []), ...(i + 1 < r ? [[id(i, j), id(i + 1, j)] as Edge] : [])]), at: cells.map(([i, j]) => [WIDE / 2 + (j - (c - 1) / 2) * gap, TALL / 2 + (i - (r - 1) / 2) * gap]) }
  }
  throw new Error(`make: "${name}" is not known`)
}
/** Parallel edges are allowed only where the figure asks for them. */
export function readNet(o: NetOf, twins = false): Net {
  if (!o.make === !o.names) throw new Error('either make, or names with edges')
  let net: Net
  if (o.make) { net = make(o.make); if (o.names === undefined && o.edges) throw new Error('edges need names') } else {
    const names = o.names!.split(' ')
    if (new Set(names).size !== names.length || names.some((n) => !n || n.length > 3)) throw new Error('names: different, at most 3 signs each')
    const edges = (o.edges ?? '').split(' ').filter(Boolean).map((t): Edge => {
      const [a, b] = t.includes('-') ? t.split('-') : [t[0], t.slice(1)]
      const e: Edge = [names.indexOf(a), names.indexOf(b)]
      if (e[0] < 0 || e[1] < 0 || e[0] === e[1]) throw new Error(`"${t}" is no edge here`)
      return e
    })
    if (!twins && edges.some((e, i) => edges.some((f, j) => j < i && same(e, f)))) throw new Error('an edge stands twice')
    net = { names, edges, at: ring(names.length) }
  }
  if (o.at) { if (o.at.length !== net.names.length || o.at.some(([x, y]) => !(x >= 0 && x <= WIDE && y >= 0 && y <= TALL))) throw new Error('at: a place on the desk for each vertex'); net.at = o.at }
  return o.not ? { ...net, edges: complement(net.names.length, net.edges) } : net
}
export const complement = (n: number, edges: Edge[]) => every(n).filter((e) => !edges.some((f) => same(e, f)))
export const matrix = (n: number, edges: Edge[]) => { const m = Array.from({ length: n }, () => Array<number>(n).fill(0)); for (const [a, b] of edges) { m[a][b]++; m[b][a]++ } return m }
export const near = (n: number, edges: Edge[]) => { const l = Array.from({ length: n }, () => [] as number[]); for (const [a, b] of edges) { l[a].push(b); l[b].push(a) } return l }
export const degrees = (n: number, edges: Edge[]) => near(n, edges).map((l) => l.length)
/** The piece of each vertex, numbered in order of its first vertex; −1 for a vertex that is out. */
export function pieces(n: number, edges: Edge[], out: number[] = []): number[] {
  const l = near(n, edges)
  const p = Array<number>(n).fill(-1)
  let k = 0
  for (let v = 0; v < n; v++) {
    if (p[v] >= 0 || out.includes(v)) continue
    const todo = [v]
    p[v] = k
    while (todo.length) for (const w of l[todo.pop()!]) if (p[w] < 0 && !out.includes(w)) { p[w] = k; todo.push(w) }
    k++
  }
  return p
}
export const count = (p: number[]) => Math.max(-1, ...p) + 1
export const cutVertices = (n: number, edges: Edge[]) => { const k = count(pieces(n, edges)); return Array.from({ length: n }, (_, v) => v).filter((v) => count(pieces(n, edges, [v])) > k) }
export const bridges = (n: number, edges: Edge[]) => { const k = count(pieces(n, edges)); return edges.map((_, i) => i).filter((i) => count(pieces(n, edges.filter((_, j) => j !== i))) > k) }
/** The shortest way from a to b as vertices, or null. */
export function way(n: number, edges: Edge[], a: number, b: number): number[] | null {
  const l = near(n, edges)
  const from = Array<number>(n).fill(-1)
  const line = [a]
  from[a] = a
  for (const v of line) for (const w of l[v]) if (from[w] < 0) { from[w] = v; line.push(w) }
  if (from[b] < 0) return null
  const out = [b]
  while (out[0] !== a) out.unshift(from[out[0]])
  return out
}
/** A smallest set of edges that cuts the graph, by trying the two sides (n at most 14); [] when it is in pieces already. */
export function minCut(n: number, edges: Edge[]): number[] {
  let best = edges.map((_, i) => i)
  for (let s = 1; s < 1 << (n - 1); s++) { const c = edges.flatMap(([a, b], i) => (((s >> a) ^ (s >> b)) & 1 ? [i] : [])); if (c.length < best.length) best = c }
  return best
}
/** A smallest set of vertices whose going leaves more than one piece; null for a complete graph. */
export function minCutVertices(n: number, edges: Edge[]): number[] | null {
  for (let k = 0; k <= n - 2; k++) for (const s of choose(n, k)) if (count(pieces(n, edges, s)) > 1) return s
  return null
}
export function* choose(n: number, k: number, from = 0): Generator<number[]> {
  if (!k) { yield []; return }
  for (let a = from; a <= n - k; a++) for (const r of choose(n, k - 1, a + 1)) yield [a, ...r]
}

/* Degree sequences */
export interface Want { v: number; k: number }
/** Havel and Hakimi: each step takes the largest degree away and pays one to each of the next. `rows` keeps who is who, so the steps also draw a graph: `paid` is whom the first of a row is joined to. */
export function havel(d: number[]): { rows: Want[][]; paid: number[][]; ok: boolean } {
  const order = (l: Want[]) => l.sort((a, b) => b.k - a.k || a.v - b.v)
  const rows = [order(d.map((k, v) => ({ v, k })))]
  const paid: number[][] = []
  for (;;) {
    const [first, ...rest] = rows.at(-1)!
    if (!first?.k) return { rows, paid, ok: true }
    if (first.k > rest.length || rest[first.k - 1].k < 1) return { rows, paid, ok: false }
    paid.push(rest.slice(0, first.k).map((x) => x.v))
    rows.push(order(rest.map((x, i) => ({ v: x.v, k: i < first.k ? x.k - 1 : x.k }))))
  }
}

/* Walks */
export const times = (a: number[][], b: number[][]) => a.map((r) => b[0].map((_, j) => r.reduce((s, x, k) => s + x * b[k][j], 0)))
export const power = (a: number[][], k: number): number[][] => (k === 1 ? a : times(power(a, k - 1), a))
/** Every walk of length k from a to b, as vertices. */
export function walks(n: number, edges: Edge[], a: number, b: number, k: number): number[][] {
  const l = near(n, edges).map((x) => [...x].sort((p, q) => p - q))
  const go = (w: number[]): number[][] => (w.length > k ? (w.at(-1) === b ? [w] : []) : l[w.at(-1)!].flatMap((v) => go([...w, v])))
  return go([a])
}

/* The same graph? */
/** partner[v] in the second graph for each v of the first, or null. */
export function match(n: number, e: Edge[], f: Edge[]): number[] | null {
  if (e.length !== f.length) return null
  const [A, B] = [matrix(n, e), matrix(n, f)]
  const [da, db] = [degrees(n, e), degrees(n, f)]
  const to: number[] = []
  // Along the first graph from vertex to neighbour, so that a wrong choice shows at once.
  const order: number[] = []
  while (order.length < n) { const v = Array.from({ length: n }, (_, i) => i).filter((i) => !order.includes(i)).sort((x, y) => order.filter((o) => A[y][o]).length - order.filter((o) => A[x][o]).length || da[y] - da[x] || x - y)[0]; order.push(v) }
  const go = (i: number): boolean => {
    if (i === n) return true
    const v = order[i]
    for (let w = 0; w < n; w++) {
      if (da[v] !== db[w] || to.includes(w) || order.slice(0, i).some((u) => A[u][v] !== B[to[u]][w])) continue
      to[v] = w
      if (go(i + 1)) return true
      delete to[v]
    }
    return false
  }
  return go(0) ? to : null
}
const sorted = (l: number[]) => [...l].sort((a, b) => b - a)
/** The cycles of length k, each once, as vertices. */
export function cycles(n: number, edges: Edge[], k: number): number[][] {
  const l = near(n, edges)
  const out: number[][] = []
  const go = (w: number[]) => { for (const v of l[w.at(-1)!]) { if (w.length === k) { if (v === w[0] && w[1] < w[k - 1]) out.push(w) } else if (v > w[0] && !w.includes(v)) go([...w, v]) } }
  for (let v = 0; v < n; v++) go([v])
  return out
}
/** What tells two graphs apart: the first thing that differs, in words, or null when nothing here does. */
export function differ(n: number, e: Edge[], m: number, f: Edge[]): { what: string; first: string; second: string } | null {
  const tell = (what: string, a: string, b: string) => (a === b ? null : { what, first: a, second: b })
  const steps: (() => ReturnType<typeof tell>)[] = [
    () => tell('vertices', `${n}`, `${m}`), () => tell('edges', `${e.length}`, `${f.length}`),
    () => tell('degrees', sorted(degrees(n, e)).join(' '), sorted(degrees(m, f)).join(' ')),
    () => tell('pieces', `${count(pieces(n, e))}`, `${count(pieces(m, f))}`),
    ...[3, 4, 5, 6].filter((k) => k <= n).map((k) => () => tell(`cycles of length ${k}`, `${cycles(n, e, k).length}`, `${cycles(m, f, k).length}`)),
    () => { const near2 = (n: number, e: Edge[]) => { const [l, d] = [near(n, e), degrees(n, e)]; return l.map((x, v) => `${d[v]}:${sorted(x.map((w) => d[w])).join('')}`).sort().join(' ') }; return tell('neighbours of the vertices', near2(n, e), near2(m, f)) },
  ]
  for (const s of steps) { const r = s(); if (r) return r }
  return null
}

/* Trees */
/** The number of spanning trees: Kirchhoff's determinant, worked out in whole numbers (Bareiss). */
export function treeCount(n: number, edges: Edge[]): number {
  if (n < 2) return 1
  const a = matrix(n, edges).map((r, i) => r.map((x, j) => (i === j ? r.reduce((s, y) => s + y, 0) : -x))).slice(1).map((r) => r.slice(1))
  let [sign, last] = [1, 1]
  for (let k = 0; k < n - 2; k++) {
    if (!a[k][k]) { const s = a.findIndex((r, i) => i > k && r[k]); if (s < 0) return 0; [a[k], a[s]] = [a[s], a[k]]; sign = -sign }
    for (let i = k + 1; i < n - 1; i++) for (let j = k + 1; j < n - 1; j++) a[i][j] = (a[i][j] * a[k][k] - a[i][k] * a[k][j]) / last
    last = a[k][k]
  }
  return sign * a[n - 2][n - 2]
}
/** Prüfer's code: take the smallest leaf away and write down its neighbour, until two vertices are left. */
export function codeOf(n: number, edges: Edge[]): { leaf: number; to: number }[] {
  let left = [...edges]
  const out: { leaf: number; to: number }[] = []
  while (left.length > 1) { const d = degrees(n, left); const leaf = d.indexOf(1); const e = left.find((x) => x.includes(leaf))!; out.push({ leaf, to: e[0] === leaf ? e[1] : e[0] }); left = left.filter((x) => x !== e) }
  return out
}
/** The tree of a code: the edges in the order in which they are put in. */
export function treeOf(code: number[]): Edge[] {
  const n = code.length + 2
  const d = Array.from({ length: n }, (_, v) => 1 + code.filter((c) => c === v).length)
  const out: Edge[] = []
  for (const c of code) { const leaf = d.indexOf(1); out.push([leaf, c]); d[leaf] = 0; d[c]-- }
  const last = d.flatMap((x, v) => (x === 1 ? [v] : []))
  return [...out, [last[0], last[1]]]
}

/** Places for a tree: its middle vertex in the middle, everyone else on rings round it, each branch with room for its leaves. */
export function layTree(n: number, edges: Edge[]): Spot[] {
  const l = near(n, edges)
  const far = (a: number) => { const d = Array<number>(n).fill(-1); d[a] = 0; const line = [a]; for (const v of line) for (const w of l[v]) if (d[w] < 0) { d[w] = d[v] + 1; line.push(w) } return Math.max(...d) }
  const mid = Array.from({ length: n }, (_, v) => v).sort((a, b) => far(a) - far(b) || l[b].length - l[a].length)[0]
  const leaves = (v: number, from: number): number => l[v].filter((w) => w !== from).reduce((s, w) => s + leaves(w, v), 0) || 1
  const deep = Math.max(1, far(mid))
  const at: Spot[] = Array.from({ length: n }, () => [WIDE / 2, TALL / 2])
  const put = (v: number, from: number, start: number, end: number, ring: number) => {
    if (ring) { const t = (start + end) / 2; at[v] = [WIDE / 2 + Math.cos(t) * (132 / deep) * ring, TALL / 2 + Math.sin(t) * (112 / deep) * ring] }
    const kids = l[v].filter((w) => w !== from)
    const all = kids.reduce((s, w) => s + leaves(w, v), 0)
    let t = start
    for (const w of kids) { const part = ((end - start) * leaves(w, v)) / all; put(w, v, t, t + part, ring + 1); t += part }
  }
  put(mid, -1, -Math.PI / 2 - 0.4, 1.5 * Math.PI - 0.4, 0)
  return at
}

/* Graphs given by a rule */
export type RuleName = 'differ' | 'share' | 'king' | 'steps' | 'permute'
export interface RuleNet { names: string[]; edges: Edge[]; at: Spot[] }
/** differ: subsets of an n-set whose difference has k elements; share: that have k common elements; king: an n × n board; steps: numbers 1 … n, joined when they differ by one of the steps; permute: orders of n letters, one swap of neighbours apart. */
export function byRule(rule: RuleName, n: number, k = 2, steps: number[] = []): RuleNet {
  const ones = (x: number) => { let c = 0; for (; x; x &= x - 1) c++; return c }
  let [names, at]: [string[], Spot[]] = [[], []]
  let joined: (a: number, b: number) => boolean
  if (rule === 'differ' || rule === 'share') {
    const all = Array.from({ length: 2 ** n }, (_, i) => i).sort((a, b) => ones(a) - ones(b) || a - b)
    names = all.map((s) => Array.from({ length: n }, (_, i) => i + 1).filter((i) => (s >> (i - 1)) & 1).join('') || '∅')
    const rows = Array.from({ length: n + 1 }, (_, c) => all.filter((s) => ones(s) === c))
    at = all.map((s) => { const r = rows[ones(s)]; return [WIDE / 2 + (r.indexOf(s) - (r.length - 1) / 2) * Math.min(58, 296 / r.length), TALL - 22 - (ones(s) * (TALL - 44)) / n] })
    joined = rule === 'differ' ? (a, b) => ones(all[a] ^ all[b]) === k : (a, b) => ones(all[a] & all[b]) === k
  } else if (rule === 'king') {
    names = Array.from({ length: n * n }, (_, i) => `${Math.floor(i / n) + 1}${(i % n) + 1}`)
    const g = Math.min(66, 236 / Math.max(1, n - 1))
    at = names.map((_, i) => [WIDE / 2 + ((i % n) - (n - 1) / 2) * g, TALL / 2 + (Math.floor(i / n) - (n - 1) / 2) * g])
    joined = (a, b) => Math.abs((a % n) - (b % n)) <= 1 && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1
  } else if (rule === 'steps') {
    names = Array.from({ length: n }, (_, i) => `${i + 1}`)
    at = ring(n, 118)
    joined = (a, b) => steps.includes(b - a)
  } else if (rule === 'permute') {
    const all = (l: string[]): string[] => (l.length < 2 ? [l.join('')] : l.flatMap((x) => all(l.filter((y) => y !== x)).map((r) => x + r)))
    names = all(LETTERS.slice(0, n).split('').map((c) => c.toLowerCase()))
    joined = (a, b) => { const d = [...names[a]].flatMap((c, i) => (c === names[b][i] ? [] : [i])); return d.length === 2 && d[1] === d[0] + 1 }
    const far = names.map((s) => [...s].reduce((c, x, i) => c + [...s.slice(i + 1)].filter((y) => y < x).length, 0))
    const top = Math.max(...far)
    at = names.map((_, v) => { const r = far.flatMap((f, w) => (f === far[v] ? [w] : [])); return [WIDE / 2 + (r.indexOf(v) - (r.length - 1) / 2) * Math.min(76, 290 / r.length), TALL - 22 - (far[v] * (TALL - 44)) / top] })
  } else throw new Error('rule: differ | share | king | steps | permute')
  return { names, at, edges: every(names.length).filter(([a, b]) => joined(a, b)) }
}
