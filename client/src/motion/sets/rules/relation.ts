/* Relations on 0 … n − 1 as a square of yes and no. m[a][b]: there is an arrow from a to b. */
export type Rel = boolean[][]
export type Pair = [number, number]
export const PROPS = ['reflexive', 'irreflexive', 'symmetric', 'antisymmetric', 'asymmetric', 'transitive'] as const
export type Prop = (typeof PROPS)[number]

export const empty = (n: number, k = n): Rel => Array.from({ length: n }, () => Array<boolean>(k).fill(false))
export const copy = (m: Rel): Rel => m.map((r) => [...r])
export const pairsOf = (m: Rel): Pair[] => m.flatMap((r, a) => r.flatMap((x, b) => (x ? [[a, b] as Pair] : [])))
/** "1>2, 2>2": numbers from 1, as they are drawn. */
export function readPairs(list: string[], n: number, k = n): Rel {
  const m = empty(n, k)
  for (const t of list) {
    const hit = /^(\d)>(\d)$/.exec(t)
    if (!hit || +hit[1] < 1 || +hit[1] > n || +hit[2] < 1 || +hit[2] > k) throw new Error(`"${t}" is no arrow here`)
    m[+hit[1] - 1][+hit[2] - 1] = true
  }
  return m
}
export const flip = (m: Rel, a: number, b: number): Rel => { const c = copy(m); c[a][b] = !c[a][b]; return c }

/** Why a property fails: the arrows that are there, and the one that is missing. */
export interface Witness { have: Pair[]; miss?: Pair }
export function broken(m: Rel, p: Prop): Witness | null {
  const n = m.length
  for (let a = 0; a < n; a++) {
    if (p === 'reflexive' && !m[a][a]) return { have: [], miss: [a, a] }
    if ((p === 'irreflexive' || p === 'asymmetric') && m[a][a]) return { have: [[a, a]] }
    for (let b = 0; b < n; b++) {
      if (!m[a][b]) continue
      if (p === 'symmetric' && !m[b][a]) return { have: [[a, b]], miss: [b, a] }
      if ((p === 'antisymmetric' || p === 'asymmetric') && a !== b && m[b][a]) return { have: [[a, b], [b, a]] }
      if (p === 'transitive') for (let c = 0; c < n; c++) if (m[b][c] && !m[a][c]) return { have: [[a, b], [b, c]], miss: [a, c] }
    }
  }
  return null
}
export const propsOf = (m: Rel) => Object.fromEntries(PROPS.map((p) => [p, !broken(m, p)])) as Record<Prop, boolean>
/** A name for a relation with these properties. */
export function kindOf(m: Rel): string | null {
  const p = propsOf(m)
  if (!p.transitive) return null
  return p.reflexive && p.symmetric && p.antisymmetric ? 'Equality: both an equivalence relation and a partial order' : p.reflexive && p.symmetric ? 'An equivalence relation' : p.reflexive && p.antisymmetric ? 'A partial order' : p.irreflexive ? 'A strict order' : null
}
/** Adds what is missing until the property holds. Only for the three that can be reached by adding. */
export function close(m: Rel, p: Prop): Rel {
  const c = copy(m)
  for (let w = broken(c, p); w?.miss; w = broken(c, p)) c[w.miss[0]][w.miss[1]] = true
  return c
}
export const compose = (r: Rel, s: Rel): Rel => r.map((row) => s[0].map((_, c) => row.some((x, b) => x && s[b][c])))
export const middle = (r: Rel, s: Rel, a: number, c: number) => r[a].flatMap((x, b) => (x && s[b][c] ? [b] : []))

/** Warshall's rounds: after round k every path that passes only through the first k points has its arrow. */
export interface Round { k: number; before: Rel; after: Rel; fresh: Pair[] }
export function rounds(m: Rel): Round[] {
  let now = copy(m)
  return m.map((_, k) => {
    const before = now
    const after = before.map((r, a) => r.map((x, b) => x || (before[a][k] && before[k][b])))
    now = after
    return { k, before, after, fresh: pairsOf(after).filter(([a, b]) => !before[a][b]) }
  })
}

/* Counting: a relation is a choice for each cell on the diagonal and for each pair of mirrored cells. */
export type Two = [boolean, boolean]
export function choices(rules: Prop[]): { loop: boolean[]; two: Two[] } {
  const loop = [false, true].filter((x) => !(rules.includes('reflexive') && !x) && !((rules.includes('irreflexive') || rules.includes('asymmetric')) && x))
  const all: Two[] = [[false, false], [true, false], [false, true], [true, true]]
  const two = all.filter(([a, b]) => !(rules.includes('symmetric') && a !== b) && !((rules.includes('antisymmetric') || rules.includes('asymmetric')) && a && b))
  return { loop, two }
}
export const countOf = (rules: Prop[], n: number) => { const { loop, two } = choices(rules); return BigInt(loop.length) ** BigInt(n) * BigInt(two.length) ** BigInt((n * (n - 1)) / 2) }

/* Partitions. A partition gives every element the number of its class; classes are numbered in the order in which they appear. */
export const tidy = (p: number[]) => { const seen = [...new Set(p)]; return p.map((c) => seen.indexOf(c)) }
export const blocks = (p: number[]) => Array.from({ length: Math.max(-1, ...p) + 1 }, (_, c) => p.flatMap((d, i) => (d === c ? [i] : [])))
export const relOf = (p: number[]): Rel => p.map((c) => p.map((d) => c === d))
/** All of them, in a fixed order: each new element joins an old class or opens its own. */
export function partitions(n: number): number[][] {
  let all: number[][] = [[]]
  for (let i = 0; i < n; i++) all = all.flatMap((p) => Array.from({ length: Math.max(-1, ...p) + 2 }, (_, c) => [...p, c]))
  return all
}
/** Two partitions at once: who is tied to whom when either tie counts, and how far that reaches. */
export function join(p: number[], q: number[]): number[] {
  const m = close(p.map((_, a) => p.map((__, b) => p[a] === p[b] || q[a] === q[b])), 'transitive')
  return tidy(m.map((r) => r.indexOf(true)))
}
