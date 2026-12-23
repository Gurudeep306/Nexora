/*
  Nexora Motion, discrete: relations as facts, without a drawing. A relation is
  a square matrix over its names. The Python twin is
  content/gate-notes/_checks/dm/rellib.py; tests/discrete-relations.test.js
  compares the two.
*/
import { readGraph } from '../graph.ts'

export type P2 = [a: string, b: string]
export interface Rel {
  names: string[]
  on: boolean[][]
}
export const PROPS = ['reflexive', 'irreflexive', 'symmetric', 'antisymmetric', 'asymmetric', 'transitive', 'circular', 'euclidean'] as const
export type Prop = (typeof PROPS)[number]
/** Why a property fails: the pairs that are there, and the pair that had to be there (or must not be). */
export interface Witness {
  have: P2[]
  missing?: P2
}

export const make = (names: string[], test: (a: string, b: string) => boolean): Rel => ({ names, on: names.map((a) => names.map((b) => test(a, b))) })
export const has = (r: Rel, a: string, b: string) => r.on[r.names.indexOf(a)][r.names.indexOf(b)]
export const pairsOf = (r: Rel): P2[] => r.names.flatMap((a, i) => r.names.flatMap((b, j): P2[] => (r.on[i][j] ? [[a, b]] : [])))
export const fromPairs = (names: string[], pairs: P2[]): Rel => {
  const s = new Set(pairs.map((p) => p.join('>')))
  return make(names, (a, b) => s.has(`${a}>${b}`))
}
/** The shared reader of graphs, with the words of this chapter. */
export function readPairs(text: string, most: number, loops = true) {
  try {
    return readGraph(text, { loops, directed: true, most })
  } catch (e) {
    throw new Error((e as Error).message.replace('vertices', 'elements').replace('is not an edge', 'is not a pair').replace('for each edge', 'for each pair').replace('The edge', 'The pair').replace('one edge', 'one pair'))
  }
}
/** What a reader types: `ab bc cc`, and a name alone for an element in no pair. */
export function readRel(text: string, most = 6): Rel {
  if (/^[∅\s]*$/.test(text)) throw new Error('Name the elements too, such as a b c for the empty relation on three of them.')
  const g = readPairs(text, most)
  return fromPairs(g.names, g.edges.map(([a, b]): P2 => [a, b]))
}
export const write = (p: P2) => `(${p[0]}, ${p[1]})`
export const list = (ps: P2[], most = 6) => (ps.length ? ps.slice(0, most).map(write).join(', ') + (ps.length > most ? ` and ${ps.length - most} more` : '') : 'none')

/** The first pair or pairs that break a property; null when it holds. */
export function broken(r: Rel, p: Prop): Witness | null {
  const all = pairsOf(r)
  if (p === 'reflexive') {
    const x = r.names.find((a) => !has(r, a, a))
    return x === undefined ? null : { have: [], missing: [x, x] }
  }
  if (p === 'transitive' || p === 'circular') {
    for (const [a, b] of all) for (const [c, d] of all) if (b === c && !(p === 'transitive' ? has(r, a, d) : has(r, d, a))) return { have: a === b && b === d ? [[a, b]] : [[a, b], [c, d]], missing: p === 'transitive' ? [a, d] : [d, a] }
    return null
  }
  if (p === 'euclidean') {
    for (const [a, b] of all) for (const [c, d] of all) if (a === c && !has(r, b, d)) return { have: b === d ? [[a, b]] : [[a, b], [c, d]], missing: [b, d] }
    return null
  }
  if (p === 'symmetric') {
    const x = all.find(([a, b]) => !has(r, b, a))
    return x ? { have: [x], missing: [x[1], x[0]] } : null
  }
  const x = all.find(([a, b]) => (p !== 'antisymmetric' && a === b) || (p !== 'irreflexive' && a !== b && has(r, b, a)))
  return x ? { have: x[0] === x[1] ? [x] : [x, [x[1], x[0]]] } : null
}
export const holds = (r: Rel, p: Prop) => broken(r, p) === null
export const isEquivalence = (r: Rel) => holds(r, 'reflexive') && holds(r, 'symmetric') && holds(r, 'transitive')

/** First r, then s. */
export const compose = (r: Rel, s: Rel): Rel => ({ names: r.names, on: r.on.map((row) => r.names.map((_, j) => row.some((x, k) => x && s.on[k][j]))) })
export const same = (r: Rel, s: Rel) => JSON.stringify(r.on) === JSON.stringify(s.on)
export const identity = (names: string[]) => make(names, (a, b) => a === b)

/** Warshall: one stopover after another, with the pairs each of them adds. */
export function stopovers(r: Rel): { via: string; added: P2[]; now: Rel }[] {
  let on = r.on
  return r.names.map((via, k) => {
    const next = on.map((row) => row.map((x, j) => x || (row[k] && on[k][j])))
    const added = r.names.flatMap((a, i) => r.names.flatMap((b, j): P2[] => (next[i][j] && !on[i][j] ? [[a, b]] : [])))
    on = next
    return { via, added, now: { names: r.names, on } }
  })
}
export const transitive = (r: Rel): Rel => stopovers(r).at(-1)?.now ?? r
/** One pass: every pair that two pairs already there ask for. */
export const pass = (r: Rel): Rel => {
  const c = compose(r, r)
  return { names: r.names, on: r.on.map((row, i) => row.map((x, j) => x || c.on[i][j])) }
}
export const reflexive = (r: Rel): Rel => make(r.names, (a, b) => a === b || has(r, a, b))
export const symmetric = (r: Rel): Rel => make(r.names, (a, b) => has(r, a, b) || has(r, b, a))

/** The classes of an equivalence relation, in the order of the names. */
export function classes(r: Rel): string[][] {
  const left = new Set(r.names)
  return r.names.flatMap((a) => {
    if (!left.has(a)) return []
    const c = r.names.filter((b) => has(r, a, b))
    c.forEach((b) => left.delete(b))
    return [c]
  })
}
export const fromBlocks = (blocks: string[][]): Rel => {
  const of = new Map(blocks.flatMap((b, i) => b.map((x) => [x, i] as const)))
  return make([...of.keys()].sort(), (a, b) => of.get(a) === of.get(b))
}
/** `ac|b|de` */
export function readBlocks(text: string, most = 6): string[][] {
  const blocks = text.split(/[|,\s]+/).filter(Boolean).map((b) => [...b])
  const all = blocks.flat()
  if (!all.length || all.some((x) => !/^[a-z0-9]$/i.test(x))) throw new Error('Write the blocks with a bar between them, such as ac|b|de.')
  const twice = all.find((x, i) => all.indexOf(x) !== i)
  if (twice) throw new Error(`${twice} stands in two places. In a partition every element is in exactly one block.`)
  if (all.length > most) throw new Error(`Use at most ${most} elements.`)
  return blocks.map((b) => b.sort())
}
export const say = (blocks: string[][]) => blocks.map((b) => `{${b.join(', ')}}`).join(' ')

/** Every partition of the names, each made by placing the next name in a block or alone. */
export function partitions(names: string[]): string[][][] {
  let out: string[][][] = [[]]
  for (const n of names) out = out.flatMap((p) => [...p.map((_, i) => p.map((b, j) => (i === j ? [...b, n] : b))), [...p, [n]]])
  return out
}
/** The rows of the Bell triangle; row n begins with the number of partitions of n − 1 elements and ends with that of n. */
export function bellRows(n: number): number[][] {
  const rows = [[1]]
  while (rows.length < n) {
    const up = rows.at(-1)!
    const row = [up.at(-1)!]
    up.forEach((x) => row.push(row.at(-1)! + x))
    rows.push(row)
  }
  return rows
}
/** The number of partitions of n elements into k blocks. */
export const stirling = (n: number, k: number): number => (n === k ? 1 : k < 1 || k > n ? 0 : k * stirling(n - 1, k) + stirling(n - 1, k - 1))

export const KINDS = ['any', 'reflexive', 'irreflexive', 'symmetric', 'antisymmetric', 'asymmetric', 'ref-sym', 'ref-anti', 'sym-anti'] as const
export type Kind = (typeof KINDS)[number]
export const KIND_NAME: Record<Kind, string> = { any: 'Any', reflexive: 'Reflexive', irreflexive: 'Irreflexive', symmetric: 'Symmetric', antisymmetric: 'Antisymmetric', asymmetric: 'Asymmetric', 'ref-sym': 'Reflexive and symmetric', 'ref-anti': 'Reflexive and antisymmetric', 'sym-anti': 'Symmetric and antisymmetric' }
/** Choices of one diagonal cell, and of one mirrored pair of cells. */
export const CHOICES: Record<Kind, [diagonal: number, pair: number]> = { any: [2, 4], reflexive: [1, 4], irreflexive: [1, 4], symmetric: [2, 2], antisymmetric: [2, 3], asymmetric: [1, 3], 'ref-sym': [1, 2], 'ref-anti': [1, 3], 'sym-anti': [2, 1] }
export const countOf = (kind: Kind, n: number) => CHOICES[kind][0] ** n * CHOICES[kind][1] ** ((n * (n - 1)) / 2)

/** Where walkers on a graph with one arrow out of each dot go: the longest tail and the lengths of the cycles. */
export function walk(next: Record<string, string>) {
  const names = Object.keys(next)
  const parts: { cycle: string[]; far: string; tail: number }[] = []
  for (const s of names) {
    const path = [s]
    while (!path.includes(next[path.at(-1)!])) path.push(next[path.at(-1)!])
    const at = path.indexOf(next[path.at(-1)!])
    const cycle = path.slice(at)
    const key = [...cycle].sort().join()
    const old = parts.find((p) => [...p.cycle].sort().join() === key)
    if (!old) parts.push({ cycle, far: s, tail: at })
    else if (at > old.tail) Object.assign(old, { far: s, tail: at })
  }
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
  const period = parts.reduce((l, p) => (l * p.cycle.length) / gcd(l, p.cycle.length), 1)
  const tail = Math.max(...parts.map((p) => p.tail))
  /** The smallest m ≥ 1 and n with R^m = R^n. */
  const m = Math.max(1, tail)
  return { parts, period, tail, m, n: m + period }
}
