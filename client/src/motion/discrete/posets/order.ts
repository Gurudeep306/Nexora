/*
  Nexora Motion, discrete: partial orders as plain facts, no drawing. The
  figures of chapter 6 ask everything here; tests/discrete-posets.test.js
  compares it with content/gate-notes/_checks/dm/_lib06.py.
*/
import { readGraph } from '../graph.ts'
import type { Pair } from '../net/net.ts'

/** `up[a]` holds everything at or above a, a itself included. */
export interface Order {
  names: string[]
  up: Record<string, Set<string>>
}
export type Kind = 'divides' | 'subset' | 'refine' | 'pairs'

export const le = (o: Order, a: string, b: string) => o.up[a].has(b)
export const lt = (o: Order, a: string, b: string) => a !== b && le(o, a, b)
export const comparable = (o: Order, a: string, b: string) => le(o, a, b) || le(o, b, a)
export const fromTest = (names: string[], test: (a: string, b: string) => boolean): Order => ({ names, up: Object.fromEntries(names.map((a) => [a, new Set(names.filter((b) => a === b || test(a, b)))])) })
export const flip = (o: Order): Order => fromTest(o.names, (a, b) => le(o, b, a))
export const without = (o: Order, gone: string[]): Order => fromTest(o.names.filter((n) => !gone.includes(n)), (a, b) => le(o, a, b))

/** The order that some pairs [below, above] force; a circle is refused. */
export function fromPairs(names: string[], pairs: Pair[]): Order {
  const up = Object.fromEntries(names.map((n) => [n, new Set([n])]))
  for (let more = true; more; ) {
    more = false
    for (const [a, b] of pairs)
      for (const c of up[b])
        if (!up[a].has(c)) {
          up[a].add(c)
          more = true
        }
  }
  for (const a of names) for (const b of names) if (a < b && up[a].has(b) && up[b].has(a)) throw new Error(`${a} is below ${b} and ${b} is below ${a}. That is a circle, so this is not an order.`)
  return { names, up }
}

const once = (names: string[], most: number) => {
  const out = [...new Set(names)]
  if (out.length < 2 || out.length > most) throw new Error(`Write 2 to ${most} different elements.`)
  return out
}
const words = (text: string) => text.trim().split(/[\s,;]+/).filter(Boolean)

/** `a<b<c d` or `ab bc d`: the lower one first. */
export function readPairs(text: string, most = 9): Order {
  const names: string[] = []
  const pairs: Pair[] = []
  for (const w of words(text)) {
    const p = w.includes('<') ? w.split('<') : [...w]
    if (p.some((x) => !/^[A-Za-z0-9]{1,2}$/.test(x)) || (!w.includes('<') && p.length > 2)) throw new Error(`“${w}” is not clear. Write a<b, or ab, when a is below b.`)
    p.forEach((x, i) => {
      names.push(x)
      if (i && p[i - 1] === x) throw new Error(`Leave out ${w}: every element is related to itself anyway.`)
      if (i) pairs.push([p[i - 1], x])
    })
  }
  return fromPairs(once(names, most).sort(), pairs)
}

export function read(kind: Kind, text: string, most = 9): Order {
  if (kind === 'pairs') return readPairs(text, most)
  if (kind === 'divides') {
    const nums = words(text).map(Number)
    if (nums.some((n) => !Number.isInteger(n) || n < 1 || n > 999)) throw new Error('Write whole numbers from 1 to 999.')
    return fromTest(once([...nums].sort((a, b) => a - b).map(String), most), (a, b) => +b % +a === 0)
  }
  if (kind === 'subset') {
    const sets = words(text).map((w) => (['∅', '-', '{}'].includes(w) ? '∅' : [...new Set(w)].sort().join('')))
    if (sets.some((s) => s !== '∅' && !/^[a-z0-9]{1,5}$/.test(s))) throw new Error('Write each set as its members, such as ab for {a, b}, and ∅ for the empty set.')
    return fromTest(once(sets.sort((a, b) => size(a) - size(b) || (a < b ? -1 : 1)), most), within)
  }
  const parts = words(text).map(blocks)
  const all = parts.map((p) => p.join('')).map((s) => [...s].sort().join(''))
  if (all.some((s) => s !== all[0] || new Set(s).size !== s.length || s.length > 5)) throw new Error('Every partition must use each letter once, such as ab|c and a|b|c.')
  const sorted = [...parts].sort((a, b) => b.length - a.length || (a.join() < b.join() ? -1 : 1))
  return fromTest(once(sorted.map((p) => p.join('|')), most), (a, b) => a.split('|').every((x) => b.split('|').some((y) => within(x, y))))
}
const size = (s: string) => (s === '∅' ? 0 : s.length)
const within = (a: string, b: string) => a === '∅' || [...a].every((x) => b.includes(x))
const blocks = (w: string) => w.split('|').filter(Boolean).map((b) => [...b].sort().join('')).sort()

/** The edges of the Hasse diagram, [below, above]. */
export const covers = (o: Order): Pair[] => o.names.flatMap((a) => o.names.filter((b) => lt(o, a, b) && between(o, a, b) === undefined).map((b): Pair => [a, b]))
export const between = (o: Order, a: string, b: string) => o.names.find((c) => lt(o, a, c) && lt(o, c, b))
export const strict = (o: Order): Pair[] => o.names.flatMap((a) => o.names.filter((b) => lt(o, a, b)).map((b): Pair => [a, b]))
export const minimal = (o: Order, among = o.names) => among.filter((a) => !among.some((b) => lt(o, b, a)))
export const maximal = (o: Order, among = o.names) => minimal(flip(o), among)
export const above = (o: Order, set: string[]) => o.names.filter((x) => set.every((s) => le(o, s, x)))
export const below = (o: Order, set: string[]) => above(flip(o), set)
/** The lowest common upper bounds: one is the join, none or more means there is no join. */
export const lowest = (o: Order, set: string[]) => minimal(o, above(o, set))
export const highest = (o: Order, set: string[]) => maximal(o, below(o, set))
const single = (x: string[]) => (x.length === 1 ? x[0] : undefined)
/** In a finite order one lowest bound is under all the others. */
export const join = (o: Order, a: string, b: string) => single(lowest(o, [a, b]))
export const meet = (o: Order, a: string, b: string) => single(highest(o, [a, b]))
export const apart = (o: Order): [string, string][] => o.names.flatMap((a, i) => o.names.slice(i + 1).filter((b) => !comparable(o, a, b)).map((b): [string, string] => [a, b]))
/** The first pair without a join or a meet. */
export const noLattice = (o: Order) => apart(o).find(([a, b]) => join(o, a, b) === undefined || meet(o, a, b) === undefined)

/** Level 1 holds the minimal elements; an element stands one level over the highest one under it. */
export function slices(o: Order): string[][] {
  const at: Record<string, number> = {}
  const level = (x: string): number => (at[x] ??= Math.max(-1, ...o.names.filter((y) => lt(o, y, x)).map(level)) + 1)
  const out: string[][] = []
  for (const x of o.names) (out[level(x)] ??= []).push(x)
  return out
}
/** One longest chain, from the lowest element. */
export function longest(o: Order): string[] {
  const s = slices(o)
  const out = [s[s.length - 1][0]]
  for (let i = s.length - 2; i >= 0; i--) out.unshift(s[i].find((x) => lt(o, x, out[0]))!)
  return out
}
/** The fewest chains that hold every element, from a largest matching of “stands right after”. */
export function chains(o: Order): string[][] {
  const after: Record<string, string> = {}
  const before: Record<string, string> = {}
  const grow = (a: string, seen: Set<string>): boolean =>
    o.names.some((b) => {
      if (!lt(o, a, b) || seen.has(b)) return false
      seen.add(b)
      if (before[b] !== undefined && !grow(before[b], seen)) return false
      after[a] = b
      before[b] = a
      return true
    })
  for (const a of o.names) grow(a, new Set())
  return o.names.filter((a) => before[a] === undefined).map((a) => {
    const c = [a]
    while (after[c[c.length - 1]] !== undefined) c.push(after[c[c.length - 1]])
    return c
  })
}
export function widest(o: Order): string[] {
  let best: string[] = []
  const grow = (from: number, on: string[]) => {
    if (on.length > best.length) best = on
    for (let i = from; i < o.names.length; i++) if (on.every((x) => !comparable(o, x, o.names[i]))) grow(i + 1, [...on, o.names[i]])
  }
  grow(0, [])
  return best
}

/** The sets that hold everything below each of their members, by size: the possible beginnings of a total order. */
export function beginnings(o: Order): string[][][] {
  const rows: string[][][] = [[[]]]
  for (let k = 0; k < o.names.length; k++) {
    const next = new Map<string, string[]>()
    for (const s of rows[k]) for (const x of minimal(o, o.names.filter((n) => !s.includes(n)))) next.set([...s, x].sort().join(), [...s, x].sort())
    rows.push([...next.values()])
  }
  return rows
}
export function countOrders(o: Order): number {
  const ways = new Map<string, number>([['', 1]])
  let last = 1
  for (const row of beginnings(o).slice(1))
    for (const s of row) {
      last = maximal(o, s).reduce((n, x) => n + ways.get(s.filter((y) => y !== x).join())!, 0)
      ways.set(s.join(), last)
    }
  return last
}

/** Two different elements that meet some x in the same place and join it in the same place: the sign of a lattice that is not distributive.
    The five form a pentagon (y and z comparable) or a diamond, closed under join and meet. */
export function twins(o: Order): { x: string; y: string; z: string; low: string; high: string } | undefined {
  for (const x of o.names)
    for (const [i, y] of o.names.entries())
      for (const z of o.names.slice(i + 1)) {
        const [low, high] = [meet(o, x, y)!, join(o, x, y)!]
        const five = comparable(o, y, z) || (join(o, y, z) === high && meet(o, y, z) === low)
        if (five && low === meet(o, x, z) && high === join(o, x, z)) return { x, y, z, low, high }
      }
  return undefined
}
export function complements(o: Order, x: string): string[] {
  const [low, high] = [minimal(o)[0], maximal(o)[0]]
  return o.names.filter((y) => join(o, x, y) === high && meet(o, x, y) === low)
}

/** The arrows of a relation, with the pairs (a, a) when they are written: `aa ab bc`. */
export const readRelation = (text: string) => readGraph(text, { loops: true, directed: true, most: 5 })
export const list = (x: string[]) => (x.length < 2 ? (x[0] ?? 'nothing') : `${x.slice(0, -1).join(', ')} and ${x[x.length - 1]}`)
