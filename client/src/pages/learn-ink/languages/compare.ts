/*
  "Your next language": what someone who knows one language meets in another
  (docs/languages/PLAN.md §2, §5), worked out from compare-data.ts. Pure: no
  React and no "@/" imports (tests/languages-home.test.js loads it directly).

  The labels follow the transfer model the plan is built on (Tshukudu, 2022):
  same look and result is Same; a different look with the same result is New
  words; the same look with a different result is a Trap; no such thing is Not
  here. When both the look and the result differ it is New words, with
  `differs` set, so the page also says that the result changes.
*/
import { FACTS, type Cell, type CompareLang, type Fact } from './compare-data.ts'

export type { CompareLang }
export const COMPARE_LANGS: readonly CompareLang[] = ['python', 'c', 'cpp', 'java', 'js', 'go', 'rust']
export const canCompare = (id: string): id is CompareLang => (COMPARE_LANGS as readonly string[]).includes(id)

export type Mark = 'same' | 'words' | 'trap' | 'not'
export interface Change {
  id: string
  job: string
  from: Cell
  to: Cell
  mark: Mark
  /** The result changes too, not only the words. */
  differs: boolean
}

/** What the eye takes in: spacing, semicolons, brackets around a condition, the opening brace and the kind of quote don't make code look new. */
export const look = (code: string) =>
  code
    .replace(/\bconst\s+/g, '')
    .replace(/^if\s*\((.*)\)$/, 'if $1')
    .replace(/[:{;]+\s*$/, '')
    .replace(/'/g, '"')
    .replace(/[\s;]/g, '')

export function compareCells(from: Cell, to: Cell): { mark: Mark; differs: boolean } {
  if (to[0] === null) return { mark: from[0] === null ? 'same' : 'not', differs: false }
  if (from[0] === null) return { mark: 'words', differs: false }
  const differs = from[1] !== to[1]
  if (look(from[0]) !== look(to[0])) return { mark: 'words', differs }
  return { mark: differs ? 'trap' : 'same', differs }
}

export function changesAt(stop: string, from: CompareLang, to: CompareLang): Change[] {
  return (FACTS[stop] ?? []).map((f: Fact) => ({ id: f.id, job: f.job, from: f.in[from], to: f.in[to], ...compareCells(f.in[from], f.in[to]) }))
}

/** A stop's one mark: the most important thing in it. */
export function stopMark(changes: readonly Change[]): Mark | undefined {
  if (!changes.length) return undefined
  for (const m of ['trap', 'not', 'words'] as const) if (changes.some((c) => c.mark === m)) return m
  return 'same'
}

export interface Tally {
  total: number
  same: number
  words: number
  trap: number
  not: number
}
export function tally(from: CompareLang, to: CompareLang): Tally {
  const t: Tally = { total: 0, same: 0, words: 0, trap: 0, not: 0 }
  for (const stop of Object.keys(FACTS))
    for (const c of changesAt(stop, from, to)) {
      t.total++
      t[c.mark]++
    }
  return t
}

/** The small job a stop is previewed by on the home: its first one, in one language. */
export function peek(stop: string, lang: string): { job: string; code: string; result: string } | null {
  if (!canCompare(lang)) return null
  const f = (FACTS[stop] ?? []).find((x) => x.in[lang][0] !== null)
  return f ? { job: f.job, code: f.in[lang][0]!, result: f.in[lang][1] } : null
}
