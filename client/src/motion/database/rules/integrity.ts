/*
  Keys and foreign keys on real rows: which columns tell all rows apart, and what an insert, a delete or an update sets off along the
  foreign keys. No drawing here. content/gate-notes/_checks/dbms/_lib_integrity.py works the same out from the definition;
  tests/database-foundations.test.js compares the two.
*/
import type { Value } from '../picture.ts'

export type Cells = Value[]
/** What happens to a row that points at a row which goes away or changes its key. */
export type Action = 'cascade' | 'set null' | 'restrict'
export interface Ref { from: string; col: string; to: string; onDelete?: Action; onUpdate?: Action }
export interface Tab { name: string; cols: string[]; key: string; rows: Cells[] }
export interface Store { tables: Tab[]; refs: Ref[] }

/* --------------------------------------------------------------- keys */

/** The first two rows that look the same in these columns, or nothing. An empty place never makes two rows equal here. */
export function twins(cols: string[], rows: Cells[], pick: string[]): [number, number] | undefined {
  const at = pick.map((c) => cols.indexOf(c))
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) if (at.every((c) => rows[i][c] === rows[j][c])) return [i, j]
  return undefined
}
/** Every smallest set of columns that tells the rows apart, short ones first. */
export function rowKeys(cols: string[], rows: Cells[]): string[][] {
  const sets = Array.from({ length: 2 ** cols.length - 1 }, (_, m) => cols.filter((_, i) => (m + 1) & (1 << i))).sort((a, b) => a.length - b.length)
  const out: string[][] = []
  for (const s of sets) if (!out.some((k) => k.every((c) => s.includes(c))) && !twins(cols, rows, s)) out.push(s)
  return out
}

/* -------------------------------------------------------- foreign keys */

export type Change =
  | { kind: 'insert'; table: string; row: Cells }
  | { kind: 'delete'; table: string; key: Value }
  | { kind: 'update'; table: string; key: Value; col: string; value: Value }

export interface Hit { table: string; key: Value; what: 'delete' | 'null' | 'change'; /** The row that set it off. */ by?: { table: string; key: Value }; col?: string; value?: Value }
export interface Outcome {
  /** false: the database refuses, and everything stays as it was. */
  ok: boolean
  /** Why it was refused. */
  because?: { rule: 'no such row' | 'key taken' | 'key empty' | 'still in use' | 'nothing there'; table: string; key: Value; ref?: Ref }
  /** Round after round, the rows that are touched. */
  waves: Hit[][]
  after: Store
}

const tab = (s: Store, name: string) => {
  const t = s.tables.find((x) => x.name === name)
  if (!t) throw new Error(`There is no table ${name}.`)
  return t
}
const id = (t: Tab, r: Cells) => r[t.cols.indexOf(t.key)]
const cell = (t: Tab, r: Cells, col: string) => r[t.cols.indexOf(col)]

/** The rows whose foreign key meets no row: [table, key, column]. */
export const dangling = (s: Store): [string, Value, string][] =>
  s.refs.flatMap((f) => {
    const [a, b] = [tab(s, f.from), tab(s, f.to)]
    const there = b.rows.map((r) => id(b, r))
    return a.rows.filter((r) => cell(a, r, f.col) !== null && !there.includes(cell(a, r, f.col))).map((r): [string, Value, string] => [f.from, id(a, r), f.col])
  })

/** Tries one change and follows it along the foreign keys. */
export function change(store: Store, c: Change): Outcome {
  const s = structuredClone(store)
  const no = (because: Outcome['because']): Outcome => ({ ok: false, because, waves: [], after: structuredClone(store) })
  const t = tab(s, c.table)
  const has = (x: Tab, k: Value) => x.rows.some((r) => id(x, r) === k)

  /** A new value in this row, checked against the row's own foreign keys. */
  const missing = (row: Cells) => s.refs.find((f) => f.from === t.name && cell(t, row, f.col) !== null && !has(tab(s, f.to), cell(t, row, f.col)) && !(f.to === t.name && cell(t, row, f.col) === id(t, row)))
  if (c.kind === 'insert') {
    const k = id(t, c.row)
    if (k === null) return no({ rule: 'key empty', table: t.name, key: k })
    if (has(t, k)) return no({ rule: 'key taken', table: t.name, key: k })
    const f = missing(c.row)
    if (f) return no({ rule: 'no such row', table: t.name, key: k, ref: f })
    t.rows.push([...c.row])
    return { ok: true, waves: [], after: s }
  }
  const row = t.rows.find((r) => id(t, r) === c.key)
  if (!row) return no({ rule: 'nothing there', table: t.name, key: c.key })
  if (c.kind === 'update' && c.col !== t.key) {
    row[t.cols.indexOf(c.col)] = c.value
    const f = missing(row)
    return f ? no({ rule: 'no such row', table: t.name, key: c.key, ref: f }) : { ok: true, waves: [], after: s }
  }
  if (c.kind === 'update') {
    if (c.value === null) return no({ rule: 'key empty', table: t.name, key: c.key })
    if (c.value !== c.key && has(t, c.value)) return no({ rule: 'key taken', table: t.name, key: c.key })
  }

  // Delete, or a key that changes: the rows that point here are next.
  const waves: Hit[][] = []
  /** Rows with "restrict" that point at something deleted: they stop the change, unless they go away themselves (NO ACTION, checked at the end). */
  const held: { table: string; key: Value; ref: Ref }[] = []
  const gone = new Set<string>()
  const tag = (name: string, k: Value) => `${name}|${k}`
  let now: { table: string; key: Value; value?: Value }[] = [{ table: t.name, key: c.key, value: c.kind === 'update' ? c.value : undefined }]
  if (c.kind === 'update') row[t.cols.indexOf(t.key)] = c.value
  else gone.add(tag(t.name, c.key))
  while (now.length) {
    const wave: Hit[] = []
    const next: typeof now = []
    for (const n of now) for (const f of s.refs.filter((x) => x.to === n.table)) {
      const a = tab(s, f.from)
      const what = (c.kind === 'delete' ? f.onDelete : f.onUpdate) ?? 'restrict'
      for (const r of a.rows) {
        const k = id(a, r)
        if (gone.has(tag(a.name, k)) || cell(a, r, f.col) !== n.key) continue
        const by = { table: n.table, key: n.key }
        if (what === 'restrict') {
          held.push({ table: a.name, key: k, ref: f })
          continue
        }
        if (what === 'set null') {
          if (f.col === a.key) return no({ rule: 'key empty', table: a.name, key: k, ref: f })
          r[a.cols.indexOf(f.col)] = null
          wave.push({ table: a.name, key: k, what: 'null', by, col: f.col })
        } else if (c.kind === 'delete') {
          gone.add(tag(a.name, k))
          wave.push({ table: a.name, key: k, what: 'delete', by })
          next.push({ table: a.name, key: k })
        } else {
          r[a.cols.indexOf(f.col)] = n.value!
          wave.push({ table: a.name, key: k, what: 'change', by, col: f.col, value: n.value })
          if (f.col === a.key) next.push({ table: a.name, key: k, value: n.value })
        }
      }
    }
    if (wave.length) waves.push(wave)
    now = next
  }
  const stop = held.find((h) => !gone.has(tag(h.table, h.key)))
  if (stop) return no({ rule: 'still in use', ...stop })
  for (const x of s.tables) x.rows = x.rows.filter((r) => !gone.has(tag(x.name, id(x, r))))
  return { ok: true, waves, after: s }
}
