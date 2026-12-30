/*
  Discrete Mathematics, chapter 8 (docs/ui/graph-figures.md): what a figure file about graphs holds, and the check that the notes
  build runs on it. No React here.
*/
import { eachItem, headProblems } from '../sets/spec.ts'
import { byRule, complement, count, degrees, match, pieces, readNet, type NetOf, type RuleName, type Spot } from './rules/net.ts'
import { covered, crossings, planar, whole } from './rules/plane.ts'
import { BODIES, type BodyName } from './rules/body.ts'

interface Item { name: string }
/** Something to reach, or never with the reason why it cannot be. */
interface Task { task?: string; why?: string }
export interface Want { odd?: number; distinct?: true; regular?: number }
export type DegreeItem = Item & NetOf & Task & { want?: Want; answer?: string | 'never' }
export interface HavelItem extends Item { d: number[] }
export type MatrixItem = Item & NetOf & { pick: [number, number]; k?: number }
export interface RuleItem extends Item { rule: RuleName; n: number; from: number; to: number; k?: number; steps?: number[]; pick: string; about: string }
export interface IsoItem extends Item { first: NetOf; second: NetOf }
export type ComplementItem = Item & NetOf & Task & { answer?: string | 'never' }
export type CutItem = Item & NetOf
export interface SplitItem extends Item { sizes: number[] }
export type SpanItem = Item & NetOf
export interface PruferItem extends Item { code: number[] }
export type WalkItem = Item & NetOf & { mode: 'edges' | 'vertices'; start: number }
/** `flat`: places without a crossing. `cut`: the reader may take edges out. */
export type PlaneItem = Item & NetOf & { flat?: Spot[]; cut?: true }
export interface SolidItem extends Item { body: BodyName }
export type ColourItem = Item & NetOf & { of?: 'edges' }
export type MatchItem = Item & NetOf & { start?: number[] }
export type SetItem = Item & NetOf
type Views = { degrees: DegreeItem; havel: HavelItem; matrix: MatrixItem; rule: RuleItem; iso: IsoItem; complement: ComplementItem; cut: CutItem; split: SplitItem; span: SpanItem; prufer: PruferItem; walk: WalkItem; plane: PlaneItem; solid: SolidItem; colour: ColourItem; match: MatchItem; set: SetItem }
export type GraphSpec = { [V in keyof Views]: { kind: 'graph'; view: V; title: string; hint?: string; items: Views[V][] } }[keyof Views]
export type GraphOf<V extends keyof Views> = Extract<GraphSpec, { view: V }>

export const reached = (w: Want, d: number[]) => (w.odd === undefined || d.filter((x) => x % 2).length === w.odd) && (!w.distinct || new Set(d).size === d.length) && (w.regular === undefined || d.every((x) => x === w.regular))
/** A graph from a file, small enough to be worked on and drawn so that it can be read. */
function small(i: NetOf, most = 10, twins = false) {
  const g = readNet(i, twins)
  const n = g.names.length
  if (n < 2 || n > most) throw new Error(`2 to ${most} vertices`)
  if (g.at.some((p, a) => g.at.some((q, b) => b < a && Math.hypot(p[0] - q[0], p[1] - q[1]) < 34))) throw new Error('two vertices stand on each other')
  if (covered(g.at, g.edges, 17)) throw new Error('an edge runs through a vertex; give the places with at')
  return { ...g, n }
}
function task(i: Task & { answer?: unknown }, already: boolean, solved: () => boolean) {
  if (!i.task || !i.answer) throw new Error('a task needs an answer')
  if (already) throw new Error('the task is done before the reader begins')
  if (i.answer === 'never' ? !i.why : !solved()) throw new Error(i.answer === 'never' ? 'never needs a why' : 'the answer does not solve the task')
}
export const answerOf = (i: NetOf & { answer?: string }) => readNet({ names: readNet(i).names.join(' '), edges: i.answer }).edges

export function graphProblems(v: unknown): string[] {
  const out = headProblems(v)
  if (out.length) return out
  const spec = v as GraphSpec
  switch (spec.view) {
    case 'degrees': return eachItem(spec.items, (i) => { const g = small(i, 8); if (i.want) task(i, reached(i.want, degrees(g.n, g.edges)), () => reached(i.want!, degrees(g.n, answerOf(i)))) })
    case 'havel': return eachItem(spec.items, (i) => { if (!i.d || i.d.length < 2 || i.d.length > 8 || i.d.some((x) => !Number.isInteger(x) || x < 0 || x > 8)) throw new Error('d: 2 to 8 degrees from 0 to 8') })
    case 'matrix': return eachItem(spec.items, (i) => { const g = small(i, 6); if (i.pick?.length !== 2 || i.pick.some((x) => !(x >= 0 && x < g.n)) || !((i.k ?? 2) >= 1 && (i.k ?? 2) <= 4)) throw new Error('pick: two vertices, k: 1 to 4') })
    case 'rule': return eachItem(spec.items, (i) => { if (!(i.from <= i.n && i.n <= i.to) || !i.about) throw new Error('n between from and to, and about'); for (let n = i.from; n <= i.to; n++) if (byRule(i.rule, n, i.k, i.steps).names.length > 36) throw new Error('at most 36 vertices'); if (!byRule(i.rule, i.n, i.k, i.steps).names.includes(i.pick)) throw new Error('pick: the name of a vertex') })
    case 'iso': return eachItem(spec.items, (i) => { const [a, b] = [small(i.first), small(i.second)]; if (a.n !== b.n) throw new Error('as many vertices on both sides') })
    case 'complement': return eachItem(spec.items, (i) => { const g = small(i, 6); const good = (e: typeof g.edges) => !!match(g.n, e, complement(g.n, e)); if (i.task) task(i, good(g.edges), () => good(answerOf(i))) })
    case 'cut': return eachItem(spec.items, (i) => { const g = small(i); if (!whole(g.n, g.edges)) throw new Error('it is in pieces already') })
    case 'split': return eachItem(spec.items, (i) => { const n = i.sizes?.reduce((a, b) => a + b, 0); if (!n || n > 12 || i.sizes.length < 2 || i.sizes.length > 4 || i.sizes.some((s) => s < 1)) throw new Error('sizes: 2 to 4 pieces, at most 12 vertices') })
    case 'span': return eachItem(spec.items, (i) => { const g = small(i, 8); if (!whole(g.n, g.edges)) throw new Error('it is not connected') })
    case 'prufer': return eachItem(spec.items, (i) => { const n = i.code?.length + 2; if (!(n >= 3 && n <= 8) || i.code.some((c) => !(c >= 1 && c <= n))) throw new Error('code: 1 to 6 numbers, each a vertex') })
    case 'walk': return eachItem(spec.items, (i) => { const g = small(i, 10, i.mode === 'edges'); if (!['edges', 'vertices'].includes(i.mode) || !(i.start >= 0 && i.start < g.n)) throw new Error('mode: edges | vertices, start: a vertex'); if (count(pieces(g.n, g.edges)) > 1) throw new Error('it is not connected') })
    case 'plane': return eachItem(spec.items, (i) => { const g = small(i, 10); if (!whole(g.n, g.edges)) throw new Error('it is not connected'); if (planar(g.n, g.edges) !== !!i.flat) throw new Error(i.flat ? 'it cannot be drawn flat' : 'it can be drawn flat: give flat'); if (i.flat && (i.flat.length !== g.n || crossings(i.flat, g.edges).length || covered(i.flat, g.edges, 17))) throw new Error('flat has a crossing') })
    case 'solid': return eachItem(spec.items, (i) => { if (!Object.hasOwn(BODIES, i.body)) throw new Error(`body: ${Object.keys(BODIES).join(' | ')}`) })
    case 'colour': return eachItem(spec.items, (i) => { small(i) })
    case 'match': return eachItem(spec.items, (i) => { const g = small(i); const used = (i.start ?? []).flatMap((e) => g.edges[e] ?? [-1]); if (used.includes(-1) || new Set(used).size !== used.length) throw new Error('start: edges without a common end') })
    case 'set': return eachItem(spec.items, (i) => { small(i) })
    default: return ['view must be one of those in docs/ui/graph-figures.md']
  }
}
