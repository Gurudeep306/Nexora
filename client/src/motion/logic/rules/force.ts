/*
  "Try to make it false": the value wanted at the top forces values further down. Where a node leaves a choice, both
  ways are tried. Every way ends in a clash (the wanted value is impossible) or in a world that gives it.
*/
import { evaluate, type Formula } from '../../../gate/notes/labs/logicLogic.ts'
import type { Env, Tree, TreeNode } from './tree.ts'

export interface Mark { id: string; value: boolean; /** The node that forced it; null for the wish at the top or a choice. */ by: string | null; /** Another place of the same letter. */ same?: boolean; chosen?: boolean }
export interface Choice { id: string; value: boolean; /** The other way has already ended in a clash. */ last?: boolean }
export interface Search {
  marks: Mark[]
  end: { kind: 'clash'; id: string; at: string } | { kind: 'found'; env: Env } | { kind: 'ask'; id: string; for: string }
}

const BOOL = [true, false]
const gives = (f: Formula, a: boolean, b: boolean): boolean => (f.k === 'not' ? !a : evaluate({ ...f, a: { k: 'const', value: a }, b: { k: 'const', value: b } } as Formula, {}))

/** All (value, left, right) of a node that agree with what is known of it. */
const fits = (n: TreeNode, known: Map<string, boolean>) => {
  const [v, a, b] = [known.get(n.id), known.get(n.kids[0]), n.kids[1] === undefined ? false : known.get(n.kids[1])]
  return BOOL.flatMap((x) => BOOL.map((y) => ({ v: gives(n.f, x, y), a: x, b: n.kids[1] === undefined ? false : y })))
    .filter((r) => (v === undefined || r.v === v) && (a === undefined || r.a === a) && (b === undefined || r.b === b))
}

export function search(t: Tree, want: boolean, choices: Choice[]): Search {
  const known = new Map<string, boolean>()
  const marks: Mark[] = []
  const at = new Map(t.nodes.map((n) => [n.id, n]))
  let clash: { kind: 'clash'; id: string; at: string } | null = null
  const put = (id: string, value: boolean, by: string | null, more: Partial<Mark> = {}) => {
    if (clash || known.has(id)) return
    const n = at.get(id)!
    known.set(id, value)
    marks.push({ id, value, by, ...more })
    if (n.f.k === 'const' && n.f.value !== value) { clash = { kind: 'clash', id, at: by ?? id }; return }
    if (n.f.k !== 'var') return
    // A letter has one value, wherever it stands.
    for (const m of t.nodes) if (m.f.k === 'var' && m.sign === n.sign && m.id !== id) {
      if (known.get(m.id) === !value) { clash = { kind: 'clash', id, at: m.id }; return }
      if (!known.has(m.id)) { known.set(m.id, value); marks.push({ id: m.id, value, by: id, same: true }) }
    }
  }
  /** Follows everything that is forced. */
  const flow = () => {
    for (let moved = true; moved && !clash;) {
      moved = false
      for (const n of t.nodes) {
        if (!n.kids.length || clash) continue
        if (!known.has(n.id) && !n.kids.every((k) => known.has(k))) continue
        const rows = fits(n, known)
        if (!rows.length) { clash = { kind: 'clash', id: n.id, at: n.id }; break }
        const sure: [string, boolean][] = []
        if (!known.has(n.id)) sure.push([n.id, rows[0].v])
        ;(['a', 'b'] as const).forEach((side, i) => {
          const id = n.kids[i]
          if (id !== undefined && !known.has(id) && rows.every((r) => r[side] === rows[0][side])) sure.push([id, rows[0][side]])
        })
        for (const [id, v] of sure) if (!clash) {
          if (known.get(id) === !v) clash = { kind: 'clash', id, at: n.id }
          else if (!known.has(id)) { put(id, v, n.id); moved = true }
        }
      }
    }
  }
  put('', want, null)
  flow()
  for (const c of choices) if (!clash) { put(c.id, c.value, null, { chosen: true }); flow() }
  if (clash) return { marks, end: clash }
  for (const n of t.nodes) {
    if (!n.kids.length || !known.has(n.id)) continue
    // Whatever the open sides turn out to be, does the node keep its value?
    const free = new Map([...known].filter(([id]) => id !== n.id))
    if (fits(n, free).every((r) => r.v === known.get(n.id))) continue
    return { marks, end: { kind: 'ask', id: n.kids.find((k) => !known.has(k))!, for: n.id } }
  }
  const env = Object.fromEntries(t.vars.map((v) => [v, known.get(t.nodes.find((n) => n.f.k === 'var' && n.sign === v)!.id) ?? false]))
  return { marks, end: { kind: 'found', env } }
}
/** After a clash: the last choice that still has another way, turned round. null: every way is closed. */
export function other(choices: Choice[]): Choice[] | null {
  const list = [...choices]
  while (list.length && list.at(-1)!.last) list.pop()
  const c = list.pop()
  return c ? [...list, { id: c.id, value: !c.value, last: true }] : null
}
/** The whole search: the world it finds, or null; and how many ways ended in a clash. */
export function settle(t: Tree, want: boolean): { env: Env | null; closed: number } {
  let [choices, closed]: [Choice[] | null, number] = [[], 0]
  while (choices) {
    const { end } = search(t, want, choices)
    if (end.kind === 'found') return { env: end.env, closed }
    if (end.kind === 'ask') choices = [...choices, { id: end.id, value: true }]
    else { closed++; choices = other(choices) }
  }
  return { env: null, closed }
}
