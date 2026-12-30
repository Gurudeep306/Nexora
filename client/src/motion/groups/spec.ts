/*
  Discrete Mathematics, chapter 5 (docs/ui/group-figures.md): what a figure file about operations, groups and rings holds, and
  the check that the notes build runs on it. No React here.
*/
import { eachItem, headProblems } from '../sets/spec.ts'
import { outside, readOp, rung, stuck, TURNS, type Body, type OpOf } from './rules/group.ts'
import { readRule, orderMod } from './rules/number.ts'

interface Item { name: string }
export type TableItem = Item & OpOf & { /** How the operation is written; · if left out. */ sign?: string; about?: string }
export interface RuleItem extends Item { rule: string; /** A second operation, to see which one spreads over the other. */ second?: string; try: [number, number, number]; /** Smallest number of the set; −6 stands for all integers. */ from: number }
export interface SolidItem extends Item { body: Body; first: string; then: string }
export type LatinItem = Item & { names: string; table: string[]; about: string }
export interface WheelItem extends Item { add?: number; mod?: number; pick: number }
export type CosetItem = Item & OpOf & { /** Names that H is made from. */ from: string[] }
export interface PowerItem extends Item { a: number; k: number; n: number }
export interface RingItem extends Item { n: number; row: number }
type Views = { table: TableItem; rule: RuleItem; solid: SolidItem; latin: LatinItem; wheel: WheelItem; cosets: CosetItem; power: PowerItem; ring: RingItem }
export type GroupSpec = { [V in keyof Views]: { kind: 'group'; view: V; title: string; hint?: string; items: Views[V][] } }[keyof Views]
export type GroupOf<V extends keyof Views> = Extract<GroupSpec, { view: V }>

export function groupProblems(v: unknown): string[] {
  const out = headProblems(v)
  if (out.length) return out
  const spec = v as GroupSpec
  switch (spec.view) {
    case 'table': return eachItem(spec.items, (i) => { const n = readOp(i).names.length; if (n < 2 || n > 8) throw new Error('2 to 8 elements') })
    case 'rule': return eachItem(spec.items, (i) => { readRule(i.rule); if (i.second) readRule(i.second); if (![-6, 0, 1].includes(i.from)) throw new Error('from: -6, 0 or 1'); if (i.try?.length !== 3 || i.try.some((x) => x < i.from || x > 6)) throw new Error('try: three numbers of the set, at most 6') })
    case 'solid': return eachItem(spec.items, (i) => { const b = TURNS[i.body]; if (!b) throw new Error('body: triangle | square | brick'); if (![i.first, i.then].every((x) => b.names.includes(x))) throw new Error(`first and then: of ${b.names.join(' ')}`) })
    case 'latin': return eachItem(spec.items, (i) => { const { names, t } = readOp(i); if (names.length > 5) throw new Error('at most 5 elements'); if (!outside(t)) throw new Error('leave something to fill in'); if (stuck(t)) throw new Error('it cannot be filled'); if (t.some((r) => { const l = r.filter((x) => x >= 0); return new Set(l).size !== l.length })) throw new Error('an element stands twice in a row') })
    case 'wheel': return eachItem(spec.items, (i) => { const n = i.add ?? i.mod ?? 0; if (!i.add === !i.mod || n < 3 || n > 18) throw new Error('either add or mod, 3 to 18'); if (i.mod ? !orderMod(i.pick, n) || i.pick >= n : !(i.pick >= 0 && i.pick < n)) throw new Error('pick: an element of the group') })
    case 'cosets': return eachItem(spec.items, (i) => { const { names, t } = readOp(i); if (names.length > 12 || rung(t) < 4) throw new Error('a group of at most 12 elements'); if (i.from.some((x) => !names.includes(x))) throw new Error('from: names of elements') })
    case 'power': return eachItem(spec.items, (i) => { if (![i.a, i.k, i.n].every((x) => Number.isInteger(x) && x > 0) || i.n < 2 || i.n > 999) throw new Error('a, k and n: whole numbers, n from 2 to 999') })
    case 'ring': return eachItem(spec.items, (i) => { if (!(i.n >= 2 && i.n <= 12) || !(i.row >= 0 && i.row < i.n)) throw new Error('n: 2 to 12, row: below n') })
    default: return ['view must be one of those in docs/ui/group-figures.md']
  }
}
