/*
  Nexora Motion, strings and languages: laws that hold for every language, and
  claims that only look like laws. Both sides are worked out one operation at a
  time on the reader's own small sets. No drawing here.
*/
import { byLength, setOf } from './rules.ts'

type Name = 'L' | 'M' | 'N'
type Op = 'cat' | 'cup' | 'cap' | 'star' | 'rev'
export type Expr = Name | [Op, Expr, Expr?]
export type Sets = Record<Name, string[]>

export interface Law {
  left: Expr
  right: Expr
  /** Why it always holds, or null for a false claim. */
  why: string | null
  /** Sets that show the point at once; for a false claim they are a counterexample. */
  try: Partial<Sets>
}

export const LAWS = {
  reverse: { left: ['rev', ['cat', 'L', 'M']], right: ['cat', ['rev', 'M'], ['rev', 'L']], why: 'Read a joined string backwards and the second half comes first.', try: { L: ['ab'], M: ['a', 'bb'] } },
  reverseSame: { left: ['rev', ['cat', 'L', 'M']], right: ['cat', ['rev', 'L'], ['rev', 'M']], why: null, try: { L: ['a'], M: ['b'] } },
  reverseStar: { left: ['rev', ['star', 'L']], right: ['star', ['rev', 'L']], why: 'Read the pieces from the last to the first, each one backwards.', try: { L: ['ab', 'b'] } },
  order: { left: ['cat', 'L', 'M'], right: ['cat', 'M', 'L'], why: null, try: { L: ['a'], M: ['b'] } },
  overUnion: { left: ['cat', 'L', ['cup', 'M', 'N']], right: ['cup', ['cat', 'L', 'M'], ['cat', 'L', 'N']], why: 'The second half comes from M or from N. Decide that before or after joining: the same strings.', try: { L: ['a', 'b'], M: ['a'], N: ['', 'b'] } },
  overCap: { left: ['cat', 'L', ['cap', 'M', 'N']], right: ['cap', ['cat', 'L', 'M'], ['cat', 'L', 'N']], why: null, try: { L: ['', 'a'], M: ['a'], N: [''] } },
  starUnion: { left: ['star', ['cup', 'L', 'M']], right: ['star', ['cat', ['star', 'L'], ['star', 'M']]], why: 'One round of L*M* can be a single piece of L or of M, so repeating it gives every order.', try: { L: ['a'], M: ['b'] } },
  starSplit: { left: ['star', ['cup', 'L', 'M']], right: ['cup', ['star', 'L'], ['star', 'M']], why: null, try: { L: ['a'], M: ['b'] } },
  shift: { left: ['cat', ['star', ['cat', 'L', 'M']], 'L'], right: ['cat', 'L', ['star', ['cat', 'M', 'L']]], why: 'Both sides are L, M, L, M, … L. Only the brackets sit in another place.', try: { L: ['a'], M: ['b'] } },
  starProduct: { left: ['star', ['cat', 'L', 'M']], right: ['cat', ['star', 'L'], ['star', 'M']], why: null, try: { L: ['a'], M: ['b'] } },
  tail: { left: ['star', ['cup', 'L', 'M']], right: ['cat', ['star', ['cat', ['star', 'L'], 'M']], ['star', 'L']], why: 'Cut after every piece of M. What is left at the end is pieces of L only, and the last star takes them.', try: { L: ['a'], M: ['b'] } },
} satisfies Record<string, Law>
export type LawId = keyof typeof LAWS

const PLACE: Record<Op, number> = { cup: 1, cap: 2, cat: 3, star: 4, rev: 4 }
/** How a book writes it: star and reversal bind first, then joining, then ∩, then ∪. */
export function write(e: Expr, above = 0): string {
  if (typeof e === 'string') return e
  const [op, a, b] = e
  const at = PLACE[op]
  const text = op === 'star' ? `${write(a, at)}*` : op === 'rev' ? `${write(a, at)}ᴿ` : op === 'cat' ? `${write(a, at)}${write(b!, at)}` : `${write(a, at)} ${op === 'cup' ? '∪' : '∩'} ${write(b!, at)}`
  return at < above || (at === 4 && above === 4) ? `(${text})` : text
}
export const usedNames = (e: Expr): Name[] => (typeof e === 'string' ? [e] : ([...new Set([...usedNames(e[1]), ...(e[2] ? usedNames(e[2]) : [])])].sort() as Name[]))
const infinite = (e: Expr, s: Sets): boolean => {
  if (typeof e === 'string') return false
  const [op, a, b] = e
  if (op === 'star') return value(a, s, 4).some(Boolean) || infinite(a, s)
  if (op === 'rev') return infinite(a, s)
  if (op === 'cup') return infinite(a, s) || infinite(b!, s)
  if (op === 'cat') return (infinite(a, s) && value(b!, s, 4).length > 0) || (infinite(b!, s) && value(a, s, 4).length > 0)
  return infinite(a, s) && infinite(b!, s)
}

/** The strings of `e` with at most `max` symbols. Exact: every operation only ever joins shorter strings. */
export function value(e: Expr, s: Sets, max: number): string[] {
  if (typeof e === 'string') return setOf(s[e].filter((w) => w.length <= max))
  const [op, x, y] = e
  const a = value(x, s, max)
  if (op === 'rev') return setOf(a.map((w) => [...w].reverse().join('')))
  if (op === 'star') {
    const out = new Set([''])
    for (const w of out) for (const p of a) if (p && w.length + p.length <= max) out.add(w + p)
    return setOf(out)
  }
  const b = value(y!, s, max)
  if (op === 'cup') return setOf([...a, ...b])
  if (op === 'cap') return a.filter((w) => b.includes(w))
  return setOf(a.flatMap((u) => b.map((v) => u + v)).filter((w) => w.length <= max))
}

/** Longest strings drawn, and how far the two sides are compared. */
export const SHOWN = 3
export const COMPARED = 8

/** The shortest string on one side only, or null. Without a star this is exact; with one, up to COMPARED symbols. */
export function lawDifference(id: LawId, s: Sets): { word: string; left: boolean } | null {
  const law: Law = LAWS[id]
  const [a, b] = [value(law.left, s, COMPARED), value(law.right, s, COMPARED)]
  const [inA, inB] = [new Set(a), new Set(b)]
  const only = [...a.filter((w) => !inB.has(w)).map((word) => ({ word, left: true })), ...b.filter((w) => !inA.has(w)).map((word) => ({ word, left: false }))]
  return only.sort((x, y) => byLength(x.word, y.word))[0] ?? null
}

export interface LawRow {
  name: string
  side: 'left' | 'right'
  words: string[]
  more: boolean
  /** This row is the whole side. */
  whole: boolean
}
/** One row for each operation, the inside first. */
export function lawRows(id: LawId, s: Sets): LawRow[] {
  const law: Law = LAWS[id]
  const rows: LawRow[] = []
  const walk = (e: Expr, side: 'left' | 'right', whole: boolean) => {
    if (typeof e === 'string') return
    walk(e[1], side, false)
    if (e[2]) walk(e[2], side, false)
    const words = value(e, s, COMPARED)
    const kept = infinite(e, s) || words.some((w) => w.length > 4) ? words.filter((w) => w.length <= SHOWN) : words
    rows.push({ name: write(e), side, words: kept, more: infinite(e, s) || kept.length < words.length, whole })
  }
  walk(law.left, 'left', true)
  walk(law.right, 'right', true)
  return rows
}
export const claim = (id: LawId) => `${write(LAWS[id].left as Expr)} = ${write(LAWS[id].right as Expr)}`
