/*
  Chapter 3: parse trees and short strings of a grammar with word-like tokens.
  Pure, no drawing. The lessons' check scripts do the same in Python
  (cdlib.Grammar.trees, _lib03.py); tests/compiler-repair.test.js compares them.
*/
import type { Grammar } from '../grammar.ts'

/** A variable with the rule it used (its number from 1) and its children, or a token (no `rule`). An ε-rule has no children. */
export interface Tree {
  sym: string
  rule?: number
  kids: Tree[]
}

/** Which pieces of the word each variable can make, by a fixed point (so ε-rules and unit loops are safe). */
function pieces(g: Grammar, word: string[]) {
  const has = new Set<string>()
  const seq = (rhs: string[], k: number, i: number, j: number): boolean => {
    if (k === rhs.length) return i === j
    const s = rhs[k]
    if (!g.vars.includes(s)) return i < j && word[i] === s && seq(rhs, k + 1, i + 1, j)
    for (let e = i; e <= j; e++) if (has.has(`${s} ${i} ${e}`) && seq(rhs, k + 1, e, j)) return true
    return false
  }
  for (let more = true; more; ) {
    more = false
    for (let n = 0; n <= word.length; n++)
      for (let i = 0; i + n <= word.length; i++)
        for (const r of g.rules) {
          const key = `${r.lhs} ${i} ${i + n}`
          if (!has.has(key) && seq(r.rhs, 0, i, i + n)) more = !!has.add(key)
        }
  }
  /** Can these symbols together make the piece from i to j? */
  return (rhs: string[], i: number, j: number) => seq(rhs, 0, i, j)
}

/** The parse trees of a word, at most `limit`. `endless`: a variable can turn back into itself, so there is no last tree. */
export function parses(g: Grammar, word: string[], limit = 50): { trees: Tree[]; endless: boolean } {
  const can = pieces(g, word)
  let endless = false
  function* of(s: string, i: number, j: number, busy: string[]): Generator<Tree> {
    if (!can([s], i, j)) return
    if (!g.vars.includes(s)) return void (yield { sym: s, kids: [] })
    const key = `${s} ${i} ${j}`
    if (busy.includes(key)) return void (endless = true)
    for (let n = 0; n < g.rules.length; n++) if (g.rules[n].lhs === s) for (const kids of split(g.rules[n].rhs, i, j, [...busy, key])) yield { sym: s, rule: n + 1, kids }
  }
  function* split(rhs: string[], i: number, j: number, busy: string[]): Generator<Tree[]> {
    if (!rhs.length) return void (i === j && (yield []))
    const [head, ...rest] = rhs
    for (let k = rest.length ? i : j; k <= j; k++) {
      // The rest must fit as well, or a loop would be reported that no tree can use.
      if (!can([head], i, k) || !can(rest, k, j)) continue
      for (const h of of(head, i, k, i === busyFrom(busy) && k === busyTo(busy) ? busy : [])) for (const t of split(rest, k, j, busy)) yield [h, ...t]
    }
  }
  const trees: Tree[] = []
  for (const t of of(g.start, 0, word.length, [])) {
    trees.push(t)
    if (trees.length >= limit) break
  }
  return { trees, endless }
}
const at = (busy: string[], n: number) => Number(busy[busy.length - 1]?.split(' ')[n] ?? -1)
const busyFrom = (busy: string[]) => at(busy, 1)
const busyTo = (busy: string[]) => at(busy, 2)

export const makes = (g: Grammar, word: string[]): boolean => pieces(g, word)([g.start], 0, word.length)
export const treeCount = (g: Grammar, word: string[], limit = 50): number => parses(g, word, limit).trees.length
/** "14", "at least 50", "endlessly many" */
export function countText(g: Grammar, word: string[], limit = 50): string {
  const { trees, endless } = parses(g, word, limit)
  return endless ? 'endlessly many' : trees.length >= limit ? `at least ${limit}` : String(trees.length)
}

/** Every string of at most n tokens, shortest first (tokens joined by spaces; '' is ε). */
export function language(g: Grammar, n: number, cap = 6000): string[] {
  const lang: Record<string, Set<string>[]> = Object.fromEntries(g.vars.map((v) => [v, Array.from({ length: n + 1 }, () => new Set<string>())]))
  let size = 0
  for (let more = true; more; ) {
    more = false
    for (const r of g.rules) {
      let part: Set<string>[] = [new Set([''])]
      for (const s of r.rhs) {
        const next: Set<string>[] = Array.from({ length: n + 1 }, () => new Set<string>())
        part.forEach((xs, i) => {
          for (const x of xs)
            if (!lang[s]) {
              if (i < n) next[i + 1].add(x ? `${x} ${s}` : s)
            } else for (let k = 0; i + k <= n; k++) for (const y of lang[s][k]) next[i + k].add(x && y ? `${x} ${y}` : x || y)
        })
        part = next
      }
      part.forEach((xs, i) => {
        for (const x of xs)
          if (!lang[r.lhs][i].has(x)) {
            lang[r.lhs][i].add(x)
            more = true
            if (++size > cap) throw new Error('This grammar makes too many short strings to list here. Try a smaller one.')
          }
      })
    }
  }
  return lang[g.start].flatMap((xs) => [...xs].sort())
}
export const words = (s: string) => (s ? s.split(' ') : [])

/** The shortest string only one of the two grammars makes, up to n tokens; null when there is none. */
export function difference(a: Grammar, b: Grammar, n: number): { word: string; from: 'a' | 'b' } | null {
  const [la, lb] = [language(a, n), language(b, n)]
  const [sa, sb] = [new Set(la), new Set(lb)]
  const x = la.find((w) => !sb.has(w))
  const y = lb.find((w) => !sa.has(w))
  if (x === undefined && y === undefined) return null
  return y === undefined || (x !== undefined && words(x).length <= words(y).length) ? { word: x!, from: 'a' } : { word: y, from: 'b' }
}

/** The shortest string with two parse trees, up to n tokens. */
export function witness(g: Grammar, n: number): string | null {
  return language(g, n).find((w) => treeCount(g, words(w), 2) > 1) ?? null
}

/** The longest length whose strings can be listed quickly. */
export function depthFor(g: Grammar, most = 7, cap = 1500): number {
  for (let n = 2; n < most; n++)
    try {
      language(g, n + 1, cap)
    } catch {
      return n
    }
  return most
}
