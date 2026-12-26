/*
  Is a script the answer to a problem? Both it and our own solution run on the
  problem's tables and on harder ones (an empty table, a tie, a NULL), and their
  answers are compared as SQL compares them: as bags of rows, and in order only
  where the question asks for an order. The first difference is shown as rows.
*/
import type { Cell, Rows } from './lens/trace.ts'
import type { SqlError } from './errors.ts'
import { statements, tokens } from './lens/tokens.ts'
import type { Outcome, Ran } from './lab.ts'

export interface Case {
  /** What is special about it: "a department without students". */
  name: string
  /** What to change in the tables before the answer runs. */
  sql: string
}
export interface Problem {
  /** The question asks for an order. */
  ordered?: boolean
  /** For statements that change tables: the query that reads what they left. The script itself may give no table. */
  probe?: string
  solutions: { name?: string; sql: string }[]
  /** The tables of the lesson come first by themselves; these follow. */
  cases?: Case[]
  /** Answers people really give, and what is wrong with them. */
  wrong?: { sql: string; why: unknown }[]
  /** Words the question rules out ("without LIMIT"), and words it asks for. */
  avoid?: string[]
  uses?: string[]
}

export interface Difference {
  kind: 'error' | 'nothing' | 'words' | 'columns' | 'missing' | 'extra' | 'both' | 'repeated' | 'order'
  say: string
  /** Rows that should be there; rows that should not. */
  missing?: Cell[][]
  extra?: Cell[][]
  mine?: Rows
  expected?: Rows
  error?: SqlError
}
export interface Verdict {
  ok: boolean
  /** How many cases were right, of how many. */
  passed: number
  cases: number
  /** The case that went wrong; '' for the tables of the lesson. */
  at?: string
  diff?: Difference
  /** The mistake we know that gives the same rows: its place in `wrong`. */
  known?: number
}

/** 8.20 and 8.2 are one number, and 0.1 + 0.2 is 0.3 for this purpose. */
const plain = (v: Cell) => (v !== null && /^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(v) ? String(Number(Number(v).toPrecision(10))) : v)
const key = (r: Cell[]) => JSON.stringify(r.map(plain))
const count = (rows: Cell[][]) => {
  const m = new Map<string, number>()
  for (const r of rows) m.set(key(r), (m.get(key(r)) ?? 0) + 1)
  return m
}
/** Rows of `a` that `b` does not have as often. */
function beyond(a: Cell[][], b: Cell[][]): Cell[][] {
  const left = count(b)
  return a.filter((r) => {
    const n = left.get(key(r)) ?? 0
    left.set(key(r), n - 1)
    return n <= 0
  })
}
const n = (k: number, one: string, many = `${one}s`) => `${k} ${k === 1 ? one : many}`

export function compare(mine: Rows, expected: Rows, ordered: boolean): Difference | undefined {
  const both = { mine, expected }
  if (mine.cols.length !== expected.cols.length) return { kind: 'columns', say: `Your answer has ${n(mine.cols.length, 'column')}, the question asks for ${expected.cols.length}: ${expected.cols.join(', ')}.`, ...both }
  const [missing, extra] = [beyond(expected.rows, mine.rows), beyond(mine.rows, expected.rows)]
  if (!missing.length && !extra.length) {
    if (ordered && mine.rows.some((r, i) => key(r) !== key(expected.rows[i]))) return { kind: 'order', say: 'The rows are right, but not in the order the question asks for.', ...both }
    return undefined
  }
  const known = new Set(expected.rows.map(key))
  if (!missing.length && extra.every((r) => known.has(key(r)))) return { kind: 'repeated', say: `${n(extra.length, 'row comes', 'rows come')} more often than asked.`, extra, ...both }
  if (!missing.length) return { kind: 'extra', say: `${n(extra.length, 'row does', 'rows do')} not belong in the answer.`, extra, ...both }
  if (!extra.length) return { kind: 'missing', say: `${n(missing.length, 'row is', 'rows are')} missing.`, missing, ...both }
  return { kind: 'both', say: `${n(missing.length, 'row is', 'rows are')} missing, and ${n(extra.length, 'row does', 'rows do')} not belong.`, missing, extra, ...both }
}

interface Bench {
  open: (data: string, quick?: boolean) => Promise<void>
  run: (sql: string, limit?: number) => Promise<Ran>
}
const ALL = 5000
/** Only reads: then the next answer can use the same tables. */
const reads = (sql: string) => {
  const ts = tokens(sql)
  return statements(sql).every((x) => /^[\s(]*(select|with|values|table)\b/i.test(x.text)) && !ts.some((t) => t.k === 'word' && ['insert', 'update', 'delete', 'merge', 'into', 'nextval', 'setval', 'set_config'].includes(t.v))
}
const last = (r: Ran): Outcome | undefined => r.outcomes.findLast((o) => o.cols.length)

/** What a script answers on the open tables: its last table, or what the probe finds after it. */
async function answer(b: Bench, p: Problem, sql: string): Promise<Rows | { error: SqlError } | undefined> {
  const r = await b.run(sql, ALL)
  if (r.error) return { error: r.error }
  if (!p.probe) return last(r)
  const after = await b.run(`${r.open ? 'COMMIT; ' : ''}${p.probe}`, ALL)
  return after.error ? { error: after.error } : last(after)
}

export async function judge(b: Bench, p: Problem, data: string, sql: string): Promise<Verdict> {
  const cases: Case[] = [{ name: '', sql: '' }, ...(p.cases ?? [])]
  const bad = (at: string, passed: number, diff: Difference): Verdict => ({ ok: false, passed, cases: cases.length, at, diff })
  if (!statements(sql).length) return bad('', 0, { kind: 'nothing', say: 'There is no statement yet.' })
  const words = new Set(tokens(sql).filter((t) => t.k === 'word').map((t) => t.v))
  const banned = p.avoid?.find((w) => words.has(w.toLowerCase()))
  if (banned) return bad('', 0, { kind: 'words', say: `The question asks for a way without ${banned.toUpperCase()}.` })
  const wanted = p.uses?.find((w) => !words.has(w.toLowerCase()))

  for (const [i, c] of cases.entries()) {
    let clean = false
    const fresh = async () => {
      if (!clean) await b.open(`${data};\n${c.sql}`, true)
      clean = true
    }
    const ask = async (text: string) => {
      await fresh()
      clean = reads(text)
      return answer(b, p, text)
    }
    const expected = await ask(p.solutions[0].sql)
    if (!expected || 'error' in expected) throw new Error(`our own solution fails${c.name ? ` with ${c.name}` : ''}: ${expected?.error.message ?? 'no table'}`)
    const mine = await ask(sql)
    if (!mine) return bad(c.name, i, { kind: 'nothing', say: 'This script gives no table. The answer is a SELECT.' })
    if ('error' in mine) return bad(c.name, i, { kind: 'error', say: mine.error.message, error: mine.error })
    const diff = compare(mine, expected, !!p.ordered)
    if (!diff) continue
    const v = bad(c.name, i, diff)
    for (const [k, w] of (p.wrong ?? []).entries()) {
      const theirs = await ask(w.sql)
      if (theirs && !('error' in theirs) && !compare(theirs, mine, !!p.ordered)) return { ...v, known: k }
    }
    return v
  }
  if (wanted) return bad('', cases.length, { kind: 'words', say: `The rows are right. The question asks for a way that uses ${wanted.toUpperCase()}.` })
  return { ok: true, passed: cases.length, cases: cases.length }
}
