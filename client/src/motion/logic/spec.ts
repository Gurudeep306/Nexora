/*
  Discrete Mathematics, live figures (docs/ui/logic-figures.md): what a figure file holds, and the check that the notes
  build runs on it. No React here.
*/
import { allVariables, argument, parse } from '../../gate/notes/labs/logicLogic.ts'
import { MAX, treeOf } from './rules/tree.ts'
import { OPS, type OpId } from './rules/kit.ts'
import { letters, read } from './rules/clauses.ts'
import { holds, sentence, worldOf, type World } from './rules/world.ts'

interface Item { name: string }
export interface TreeItem extends Item { text: string; /** What the letters stand for. */ means?: Record<string, string> }
export interface SameItem extends Item { /** The first is compared with all others. */ all: string[] }
export interface ArgueItem extends Item { /** A formula, or a formula with what somebody said. */ premises: (string | [formula: string, said: string])[]; then?: string; means?: Record<string, string> }
export interface CubeItem extends Item { /** Each cuts corners away. */ clauses?: string[]; /** Or a function to change: its values from TTT to FFF, 1 or 0. */ ones?: string }
export interface KitItem extends Item { kit: OpId[] }
export interface ResolveItem extends Item { clauses: string[]; /** What stands behind the clauses, in words. */ about?: string }
type Views = { tree: TreeItem; falsify: TreeItem; same: SameItem; argue: ArgueItem; cube: CubeItem; kit: KitItem; resolve: ResolveItem }
export type LogicSpec = { [V in keyof Views]: { kind: 'logic'; view: V; title: string; hint?: string; items: Views[V][] } }[keyof Views]
export type Of<V extends keyof Views> = Extract<LogicSpec, { view: V }>

export interface Scene {
  name: string
  pieces: string[]
  links?: string[]
  says: string[]
  /** The values the reader has to reach by changing the world. */
  want?: boolean[]
  /** A world that reaches them; or never, when no world of this size can. */
  answer?: { pieces: string[]; links?: string[] } | 'never'
  /** For never: why, in a sentence or two. */
  why?: string
  /** Arrows can be drawn. */
  arrows?: boolean
  /** What to try, in a sentence. */
  task?: string
}
export interface WorldSpec { kind: 'world'; title: string; hint?: string; scenes: Scene[] }

export const premise = (p: ArgueItem['premises'][number]) => (typeof p === 'string' ? p : p[0])
/** Room on a phone: characters of a formula in a list, and of a name on a button. */
const LONG = 44
const NAME = 30

const attempt = (out: string[], where: string, f: () => void) => { try { f() } catch (e) { out.push(`${where}: ${(e as Error).message}`) } }
const head = (v: unknown, list: string): string[] => {
  const s = v as Record<string, unknown>
  const items = s[list]
  if (typeof s.title !== 'string' || !s.title || s.title.length > 90) return ['title: 1 to 90 characters']
  if (s.hint !== undefined && (typeof s.hint !== 'string' || s.hint.length > 160)) return ['hint: at most 160 characters']
  if (!Array.isArray(items) || !items.length || items.length > 6) return [`${list}: 1 to 6 of them`]
  const names = items.map((i: Item) => i?.name)
  if (names.some((n) => typeof n !== 'string' || !n || n.length > NAME) || new Set(names).size !== names.length) return [`${list}: each needs its own name of at most ${NAME} characters`]
  return []
}

export function logicProblems(v: unknown): string[] {
  const out = head(v, 'items')
  if (out.length) return out
  const spec = v as LogicSpec
  const small = (texts: string[]) => {
    for (const t of texts) if (t.length > LONG) throw new Error(`"${t}" is too long for a phone (${LONG})`)
    const n = allVariables(texts.map(parse)).length
    if (n < 1 || n > MAX.vars) throw new Error(`1 to ${MAX.vars} letters`)
  }
  for (const i of spec.items) attempt(out, i.name, () => {
    switch (spec.view) {
      case 'tree': case 'falsify': {
        const t = treeOf((i as TreeItem).text)
        for (const k of Object.keys((i as TreeItem).means ?? {})) if (!t.vars.includes(k)) throw new Error(`means: there is no ${k}`)
        return
      }
      case 'same': {
        const { all } = i as SameItem
        if (all.length < 2 || all.length > 4) throw new Error('2 to 4 formulas')
        return small(all)
      }
      case 'argue': {
        const a = i as ArgueItem
        const ps = a.premises.map(premise)
        if (!ps.length || ps.length > 4) throw new Error('1 to 4 premises')
        small([...ps, ...(a.then ? [a.then] : [])])
        if (!a.then && argument(ps.map(parse), parse(ps[0])).critical.length > 2) throw new Error('without a conclusion, one or two worlds have to be left')
        return
      }
      case 'cube': {
        const c = i as CubeItem
        if (!c.clauses === !c.ones) throw new Error('either clauses or ones')
        if (c.ones && !/^[01]{8}$/.test(c.ones)) throw new Error('ones: eight digits, 1 or 0')
        const cs = (c.clauses ?? []).map(read)
        if (cs.length > 6 || letters(cs).some((l) => !'pqr'.includes(l))) throw new Error('at most 6 clauses over p, q and r')
        return
      }
      case 'kit': if ((i as KitItem).kit.some((k) => !OPS.some((o) => o.id === k))) throw new Error('an unknown connective'); return
      case 'resolve': {
        const cs = (i as ResolveItem).clauses.map(read)
        if (cs.length < 2 || cs.length > 6) throw new Error('2 to 6 clauses')
        return
      }
      default: throw new Error('view must be tree | falsify | same | argue | cube | kit | resolve')
    }
  })
  return out
}

export const reached = (s: Scene, w: World) => s.says.every((t, i) => holds(sentence(t), w) === s.want![i])
export function worldProblems(v: unknown): string[] {
  const out = head(v, 'scenes')
  if (out.length) return out
  for (const s of (v as WorldSpec).scenes) attempt(out, s.name, () => {
    const start = worldOf(s.pieces, s.links)
    if (!s.says?.length || s.says.length > 4) throw new Error('says: 1 to 4 sentences')
    s.says.forEach(sentence)
    if (s.links && !s.arrows) throw new Error('links need arrows: true')
    if (!s.want) { if (s.answer) throw new Error('answer without want'); return }
    if (s.want.length !== s.says.length) throw new Error('want: one value for each sentence')
    if (!s.task || !s.answer) throw new Error('want needs a task and an answer')
    if (reached(s, start)) throw new Error('the task is done before the reader begins')
    if (s.answer === 'never' && !s.why) throw new Error('never needs a why')
    if (s.answer !== 'never' && !reached(s, worldOf(s.answer.pieces, s.answer.links))) throw new Error('the answer does not solve the task')
  })
  return out
}
