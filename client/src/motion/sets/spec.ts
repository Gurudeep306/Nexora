/*
  Discrete Mathematics, chapter 3 (docs/ui/sets-figures.md): what a figure file about sets holds, and the check that the
  notes build runs on it. No React here.
*/
import { depth, isSet, readBox, readThing } from './rules/boxes.ts'
import { lettersOf, readSet } from './rules/expr.ts'
import { CLAIMS, type Walk } from './rules/infinite.ts'
import type { Kind } from './rules/map.ts'
import { covers, heights, inBlock, isLattice, places, readOrder, through, type OrderOf } from './rules/order.ts'
import { close, propsOf, PROPS, readPairs, type Prop } from './rules/relation.ts'

interface Item { name: string }
export interface RegionItem extends Item { left: string; right?: string; /** Region of each number: "" outside, "AB" in both. */ put?: string[] }
export interface BoxItem extends Item { set: string; try: string[] }
export interface ChoiceItem extends Item { n: number; allowed: number[] }
/** Something to reach, or never with the reason why it cannot be. */
interface Task { task?: string; why?: string }
export interface TwinItem extends Item, Task { n: number; labels?: string[]; pairs: string[]; want?: Partial<Record<Prop, boolean>>; answer?: string[] | 'never' }
export interface WarshallItem extends Item { n: number; pairs: string[] }
export interface ChainItem extends Item, Task { a: string[]; b: string[]; c: string[]; first: string[]; second: string[]; functions?: boolean; want?: Record<string, boolean>; answer?: { first: string[]; second: string[] } | 'never' }
export interface CellItem extends Item { n: number; rules: Prop[] }
export interface ClassItem extends Item { labels: string[]; part?: number[]; /** mod m, or: the product is a square. */ rule?: { mod?: number; square?: true }; about?: string }
export interface CrossItem extends Item { rows: number[]; cols: number[] }
/** `want`: one-to-one, onto. */
export interface MapItem extends Item, Task { f: number[]; n: number; want?: [boolean, boolean]; sizes?: 'fixed'; answer?: { f: number[]; n: number } | 'never' }
export interface ImageItem extends Item { f: number[]; n: number; side: 'A' | 'B'; first: number[]; second: number[]; op: '∩' | '∪' }
export interface FuncsItem extends Item { of: Kind; m: number; n: number }
export interface DiagonalItem extends Item { rows: string[]; subsets?: boolean }
export interface WalkItem extends Item { by: Walk }
export interface DominoItem extends Item { claim: string; about: string; push: number[]; gap?: string }
export type CombItem = Item & OrderOf
/** `pick`: the points that are chosen at the start, by name. */
export type BoundsItem = Item & OrderOf & { pick: string[] }
export type PartnersItem = Item & OrderOf & { pick: string }
export interface BlockItem extends Item { tops: number[]; as: 'numbers' | 'sets' | 'bits'; primes?: number[]; pick: string[] }
type Views = {
  comb: CombItem; bounds: BoundsItem; line: CombItem; layers: CombItem; join: BoundsItem; partners: PartnersItem; triple: BoundsItem; block: BlockItem
  regions: RegionItem; boxes: BoxItem; choices: ChoiceItem; twin: TwinItem; warshall: WarshallItem; chain: ChainItem; cells: CellItem; classes: ClassItem; cross: CrossItem
  map: MapItem; image: ImageItem; funcs: FuncsItem; diagonal: DiagonalItem; walk: WalkItem; domino: DominoItem
}
export type SetsSpec = { [V in keyof Views]: { kind: 'discrete'; view: V; title: string; hint?: string; items: Views[V][] } }[keyof Views]
export type SetsOf<V extends keyof Views> = Extract<SetsSpec, { view: V }>

export const codeOf = (put: string) => [...put].reduce((n, c) => n + 2 ** 'ABC'.indexOf(c), 0)
/** Title, hint and the names of the items: the same for every figure with a list. */
export function headProblems(v: unknown, list = 'items', most = 6): string[] {
  const s = v as Record<string, unknown>
  const items = s[list]
  if (typeof s.title !== 'string' || !s.title || s.title.length > 90) return ['title: 1 to 90 characters']
  if (s.hint !== undefined && (typeof s.hint !== 'string' || s.hint.length > 160)) return ['hint: at most 160 characters']
  if (!Array.isArray(items) || !items.length || items.length > most) return [`${list}: 1 to ${most} of them`]
  const names = items.map((i: Item) => i?.name)
  if (names.some((n) => typeof n !== 'string' || !n || n.length > 30) || new Set(names).size !== names.length) return [`${list}: each needs its own name of at most 30 characters`]
  return []
}
export function eachItem<T extends Item>(items: T[], f: (i: T) => void): string[] {
  return items.flatMap((i) => { try { f(i); return [] } catch (e) { return [`${i.name}: ${(e as Error).message}`] } })
}
export function setsProblems(v: unknown): string[] {
  const out = headProblems(v)
  if (out.length) return out
  const spec = v as SetsSpec
  switch (spec.view) {
    case 'regions': return eachItem(spec.items, (i) => {
      const used = new Set([i.left, i.right].flatMap((t) => (t ? lettersOf(readSet(t)) : [])))
      if ([i.left, i.right].some((t) => t && t.length > 34)) throw new Error('at most 34 characters on a side')
      if (i.put && (i.put.length > 6 || i.put.some((p) => !/^A?B?C?$/.test(p)))) throw new Error('put: at most 6 regions such as "" or "AB"')
      if (i.put?.some((p) => p.includes('C')) && !used.has('C')) throw new Error('put uses C, but the sides do not')
    })
    case 'boxes': return eachItem(spec.items, (i) => {
      if (depth(readBox(i.set)) > 4) throw new Error('at most four boxes inside each other')
      if (!i.try?.length || i.try.length > 6) throw new Error('try: 1 to 6 things')
      for (const t of i.try) { const x = readThing(t); if (isSet(x) && t.length > 16) throw new Error(`"${t}" is too long for a button`) }
    })
    case 'choices': return eachItem(spec.items, (i) => {
      if (!(i.n >= 1 && i.n <= 10)) throw new Error('n: 1 to 10')
      if (!i.allowed?.length || new Set(i.allowed).size !== i.allowed.length || i.allowed.some((p) => ![0, 1, 2, 3].includes(p))) throw new Error('allowed: some of 0, 1, 2, 3')
    })
    case 'twin': return eachItem(spec.items, (i) => {
      if (!(i.n >= 1 && i.n <= 5) || (i.labels && i.labels.length !== i.n)) throw new Error('n: 1 to 5, with a label for each')
      const good = (m: ReturnType<typeof readPairs>) => { const p = propsOf(m); return Object.entries(i.want!).every(([k, v]) => p[k as Prop] === v) }
      const m = readPairs(i.pairs, i.n)
      if (!i.want) return
      if (Object.keys(i.want).some((k) => !PROPS.includes(k as Prop))) throw new Error('want: an unknown property')
      task(i, good(m), i.answer === 'never' ? null : () => good(readPairs(i.answer as string[], i.n)))
    })
    case 'warshall': return eachItem(spec.items, (i) => { if (!(i.n >= 2 && i.n <= 5)) throw new Error('n: 2 to 5'); const m = readPairs(i.pairs, i.n); if (close(m, 'transitive').flat().join() === m.flat().join()) throw new Error('it is transitive already') })
    case 'chain': return eachItem(spec.items, (i) => {
      const [r, s] = [readPairs(i.first, i.a.length, i.b.length), readPairs(i.second, i.b.length, i.c.length)]
      if ([i.a, i.b, i.c].some((l) => l.length > 4)) throw new Error('at most 4 points in a column')
      if (i.functions && [...r, ...s].some((l) => l.filter(Boolean).length !== 1)) throw new Error('a function has one arrow from each point')
      if (i.want && !i.functions) throw new Error('want is for functions')
      if (i.want && (!i.task || !i.answer || (i.answer === 'never' && !i.why))) throw new Error('want needs a task and an answer, and never a why')
    })
    case 'cells': return eachItem(spec.items, (i) => { if (!(i.n >= 2 && i.n <= 5) || i.rules.some((r) => r === 'transitive' || !PROPS.includes(r))) throw new Error('n: 2 to 5, and rules without transitive') })
    case 'classes': return eachItem(spec.items, (i) => { const n = i.labels.length; if (n < 2 || n > 8) throw new Error('2 to 8 labels'); if (!i.part === !i.rule || (i.part && i.part.length !== n)) throw new Error('either part, with a class for each, or rule'); if (n > 5 && !i.about) throw new Error('more than 5 elements need about') })
    case 'cross': return eachItem(spec.items, (i) => { if (i.rows.length !== i.cols.length || i.rows.length > 6 || [...i.rows, ...i.cols].some((x) => x < 0 || x > 2)) throw new Error('rows and cols: up to 6 numbers from 0 to 2') })
    case 'map': return eachItem(spec.items, (i) => {
      arrows(i.f, i.n)
      const good = (f: number[], n: number) => (new Set(f).size === f.length) === i.want![0] && (new Set(f).size === n) === i.want![1]
      if (i.want) task(i, good(i.f, i.n), i.answer === 'never' ? null : () => { const a = i.answer as { f: number[]; n: number }; return good(a.f, a.n) && (i.sizes !== 'fixed' || (a.f.length === i.f.length && a.n === i.n)) })
    })
    case 'image': return eachItem(spec.items, (i) => { arrows(i.f, i.n); if ([...i.first, ...i.second].some((x) => x < 0 || x >= (i.side === 'A' ? i.f.length : i.n))) throw new Error('first and second: points of that side') })
    case 'funcs': return eachItem(spec.items, (i) => { if (![i.m, i.n].every((x) => x >= 1 && x <= 5)) throw new Error('m and n: 1 to 5') })
    case 'diagonal': return eachItem(spec.items, (i) => { if (i.rows.length !== 7 || i.rows.some((r) => !/^[01]{7}$/.test(r))) throw new Error('7 rows of 7 digits, 0 or 1') })
    case 'walk': return eachItem(spec.items, (i) => { if (!['pairs', 'fractions', 'power'].includes(i.by)) throw new Error('by: pairs | fractions | power') })
    case 'domino': return eachItem(spec.items, (i) => { const c = CLAIMS[i.claim]; if (!c) throw new Error('an unknown claim'); if (i.push.some((n) => n < c.first || n >= c.first + c.count)) throw new Error('push: numbers that are shown') })
    case 'comb': case 'line': case 'layers': return eachItem(spec.items, (i) => { drawn(i) })
    case 'bounds': return eachItem(spec.items, (i) => chosen(drawn(i), i.pick))
    case 'join': return eachItem(spec.items, (i) => chosen(drawn(i), i.pick, 2))
    case 'triple': return eachItem(spec.items, (i) => { const n = drawn(i); chosen(n, i.pick, 3); if (!isLattice(readOrder(i))) throw new Error('it is no lattice') })
    case 'partners': return eachItem(spec.items, (i) => { const n = drawn(i); chosen(n, [i.pick]); if (!isLattice(readOrder(i))) throw new Error('it is no lattice') })
    case 'block': return eachItem(spec.items, (i) => {
      if (!i.tops?.length || i.tops.length > 3 || i.tops.some((t) => !(t >= 1 && t <= 3)) || inBlock(i.tops).length > 18) throw new Error('tops: 1 to 3 numbers from 1 to 3, at most 18 points')
      if (!['numbers', 'sets', 'bits'].includes(i.as) || (i.as === 'numbers' && i.primes?.length !== i.tops.length) || (i.as !== 'numbers' && i.tops.some((t) => t > 1))) throw new Error('as: numbers with primes, or sets or bits with all tops 1')
      if (i.pick?.length !== 2) throw new Error('pick: two names')
    })
    default: return ['view must be one of those in docs/ui/sets-figures.md']
  }
}

/** Reads an order and sees that it can be drawn: greater above smaller, no line through a point. Gives the names. */
function drawn(i: OrderOf): string[] {
  const o = readOrder(i)
  const n = o.names.length
  if (n < 2 || n > 12) throw new Error('2 to 12 points')
  if (i.at && i.at.length !== n) throw new Error('at: a place for each point')
  const [p, h] = [places(o, i.at), heights(o)]
  if (Math.max(...h) > 5) throw new Error('at most 6 levels')
  for (const [a, b] of covers(o)) {
    if (p[b][1] <= p[a][1]) throw new Error(`${o.names[b]} must stand above ${o.names[a]}`)
    if (p.some((q, k) => k !== a && k !== b && through(q, p[a], p[b]))) throw new Error(`the line from ${o.names[a]} to ${o.names[b]} runs through a point; give the places with at`)
  }
  if (p.some((q, k) => p.some((r, j) => j < k && Math.hypot(q[0] - r[0], q[1] - r[1]) < 0.7))) throw new Error('two points stand on each other')
  return o.names
}
function chosen(names: string[], pick: string[] | undefined, n?: number) { if (!pick || (n && pick.length !== n) || pick.some((x) => !names.includes(x))) throw new Error(`pick: ${n ?? 'some'} of ${names.join(' ')}`) }
function arrows(f: number[], n: number) { if (!f.length || f.length > 5 || n > 5 || f.some((y) => !(y >= 0 && y < n))) throw new Error('f: 1 to 5 arrows to 0 … n − 1, n at most 5') }
function task(i: Task & { answer?: unknown }, already: boolean, solved: (() => boolean) | null) {
  if (!i.task || !i.answer) throw new Error('want needs a task and an answer')
  if (already) throw new Error('the task is done before the reader begins')
  if (!solved && !i.why) throw new Error('never needs a why')
  if (solved && !solved()) throw new Error('the answer does not solve the task')
}
