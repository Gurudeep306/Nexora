/*
  Chapter 4 (Part C): the pieces its figures share. A grammar as rows of
  symbols the figure can put a finger on, a set or a table as small cells, and
  the questions about a grammar that only this chapter asks.
*/
import type { GridApi, Motion } from '../../record.ts'
import type { Tone } from '../../model.ts'
import { END, EPS, ll1Table, readGrammar, vanishes, type Grammar, type Rule } from '../grammar.ts'
import type { Control } from '../view.ts'

export interface Named {
  name: string
  lines: string[]
}
export const grammarControl = (tries: Named[]): Control => ({ kind: 'lines', key: 'grammar', label: 'Your own grammar, one line per variable', tries, max: 220 })

/** The reader's grammar, or a plain sentence that says what is too big about it. */
export function readOwn(text: string): Grammar {
  const g = readGrammar(text.split('\n'))
  if (g.vars.length > 7) throw new Error('Use at most 7 variables.')
  if (g.rules.length > 12) throw new Error('Use at most 12 rules.')
  if (g.terminals.length > 8) throw new Error('Use at most 8 different tokens.')
  if (g.rules.some((r) => r.rhs.length > 6)) throw new Error('Use at most 6 symbols on a right side.')
  return g
}

/** Terminals in the order the rules name them. */
export const tokensOf = (g: Grammar) => [...new Set(g.rules.flatMap((r) => r.rhs.filter((s) => !g.vars.includes(s))))]
export const rhsText = (r: Rule) => r.rhs.join(' ') || EPS
export const list = (xs: Iterable<string>) => {
  const a = [...xs]
  return a.length < 2 ? (a[0] ?? 'nothing') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`
}
export const setText = (xs: Iterable<string>) => `{${[...xs].join(', ')}}`
/** A sentence no longer than a step may be. */
export const short = (parts: string[], max = 258) => {
  let out = ''
  for (const p of parts) if ((out ? out.length + 1 : 0) + p.length <= max) out += (out ? ' ' : '') + p
  return out
}

/** Small cells: a wide table of single symbols that still fits a phone. */
export function cells(m: Motion, id: string, values: (string | null)[][], o: { title?: string; rowHeads?: string[]; colHeads?: string[] }): GridApi {
  const G = m.grid(id, values, o)
  G.s.dense = true
  return G
}

/** The rules, one row each, one cell per symbol. `at(n, i)` is symbol i of rule n (from 0). */
export function rulesGrid(m: Motion, g: Grammar, o: { id?: string; title?: string; numbers?: boolean } = {}) {
  const G = cells(m, o.id ?? 'rules', g.rules.map((r) => (r.rhs.length ? r.rhs : [EPS])), {
    title: o.title ?? 'Rules',
    rowHeads: g.rules.map((r, i) => `${o.numbers ? `${i + 1}. ` : ''}${r.lhs} →`),
  })
  return {
    G,
    mark: (n: number, i: number, tone: Tone) => G.mark(n, i, tone),
    row: (n: number, tone: Tone) => (g.rules[n].rhs.length ? g.rules[n].rhs : [EPS]).forEach((_, i) => G.mark(n, i, tone)),
  }
}

/** A set for each name, drawn as a row: the cell of a symbol is empty until the symbol joins. */
export function setsGrid(m: Motion, id: string, title: string, names: string[], columns: string[]) {
  const G = cells(m, id, names.map(() => columns.map(() => '')), { title, rowHeads: names })
  return {
    G,
    add: (name: string, sym: string, tone: Tone | null = 'active') => {
      const [r, c] = [names.indexOf(name), columns.indexOf(sym)]
      if (r >= 0 && c >= 0) G.set(r, c, sym).mark(r, c, tone)
    },
    mark: (name: string, sym: string, tone: Tone | null) => {
      const [r, c] = [names.indexOf(name), columns.indexOf(sym)]
      if (r >= 0 && c >= 0) G.mark(r, c, tone)
    },
  }
}

/* ------------------------------------------------- questions about a grammar */

/** The first variable that can start with itself, and the way round: ['A', 'B', 'A'] for A → B…, B → A…. Null when there is none. */
export function leftRecursion(g: Grammar): string[] | null {
  const next = (v: string) => {
    const out: string[] = []
    for (const r of g.rules)
      if (r.lhs === v)
        for (let i = 0; i < r.rhs.length; i++) {
          if (g.vars.includes(r.rhs[i])) out.push(r.rhs[i])
          if (!g.nullable.has(r.rhs[i])) break
        }
    return [...new Set(out)]
  }
  for (const v of g.vars) {
    let paths = [[v]]
    const seen = new Set<string>()
    while (paths.length) {
      const more: string[][] = []
      for (const p of paths)
        for (const x of next(p[p.length - 1])) {
          if (x === v) return [...p, v]
          if (!seen.has(x)) {
            seen.add(x)
            more.push([...p, x])
          }
        }
      paths = more
    }
  }
  return null
}

/** Two rules of one variable that begin with the same symbol, or null. */
export function commonStart(g: Grammar): [Rule, Rule] | null {
  for (const [i, r] of g.rules.entries()) {
    const twin = g.rules.slice(i + 1).find((x) => x.lhs === r.lhs && x.rhs.length && x.rhs[0] === r.rhs[0])
    if (twin) return [r, twin]
  }
  return null
}

/**
 * The shortest string found with two parse trees (two leftmost derivations), or null when there is none up to
 * `longest` tokens. No program can decide ambiguity in general, so a figure says "none up to …".
 */
export function twoTrees(g: Grammar, longest = 9, budget = 30000): string[] | null {
  const least: Record<string, number> = Object.fromEntries(g.vars.map((v) => [v, Infinity]))
  const size = (s: string[]) => s.reduce((a, x) => a + (least[x] ?? 1), 0)
  for (let more = true; more; ) {
    more = false
    for (const r of g.rules)
      if (size(r.rhs) < least[r.lhs]) {
        least[r.lhs] = size(r.rhs)
        more = true
      }
  }
  for (let n = 0; n <= longest; n++) {
    const seen = new Set<string>()
    let left = budget
    let forms: string[][] = [[g.start]]
    while (forms.length) {
      const more: string[][] = []
      for (const f of forms) {
        const i = f.findIndex((s) => g.vars.includes(s))
        if (i < 0) {
          if (f.length !== n) continue
          const w = f.join(' ')
          if (seen.has(w)) return f
          seen.add(w)
          continue
        }
        for (const r of g.rules) {
          if (r.lhs !== f[i] || left-- <= 0) continue
          const to = [...f.slice(0, i), ...r.rhs, ...f.slice(i + 1)]
          if (size(to) <= n && to.length <= n + 4) more.push(to)
        }
      }
      forms = more
    }
  }
  return null
}

/** The first cell of the LL(1) table that holds two rules, or null: then the grammar is LL(1). */
export function firstClash(g: Grammar): { v: string; t: string; rules: [Rule, Rule]; byFollow: boolean } | null {
  for (const [key, ns] of ll1Table(g))
    if (ns.length > 1) {
      const [v, t] = key.split(' ')
      const rules = [g.rules[ns[0] - 1], g.rules[ns[1] - 1]] as [Rule, Rule]
      return { v, t, rules, byFollow: rules.some((r) => vanishes(g, r.rhs)) }
    }
  return null
}
export { END, EPS }
