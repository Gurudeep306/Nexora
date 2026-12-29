/* Chapters 4 and 5: the tables of a figure file, and a relation as a table of the `relations` panel. */
import { COLLEGE, type Table } from '../college.ts'
import type { Column, PlanPanel, Relation, Row, Tone, Value } from '../picture.ts'
import { RAILWAY } from '../railway.ts'
import { colName, isUnary, kids, label, parse, run, type Database, type Expr, type Rel, type Run, type Tuple } from '../rules/algebra.ts'

/**
 * One table of a figure: a table of the train bookings or of the college ("booking", "student"), a part of it, the answer of a query on
 * them, or rows of its own.
 * Columns are names between spaces. An underlined column has a star: "roll* name".
 */
export type Given = string | { ask: string } | { of: string; cols?: string; keep?: string[] } | { cols: string; rows: Value[][] }
export interface Tables { [name: string]: Given }
type Marks = Record<string, (Column['mark'] | undefined)[]>

/** The names of the two databases are different, so a table is found by its name alone. */
const SHARED: Record<string, Table | undefined> = { ...COLLEGE, ...RAILWAY }

/** A database to ask, and the underlines of its columns. The id of a row is its key, or its place. */
export function load(tables: Tables): { db: Database; marks: Marks } {
  const db: Database = {}
  const marks: Marks = {}
  for (const [name, g] of Object.entries(tables)) {
    if (typeof g === 'object' && 'rows' in g) {
      const cols = g.cols.split(' ')
      marks[name] = cols.map((c) => (c.endsWith('*') ? 'key' : undefined))
      db[name] = { cols: cols.map((c) => ({ name: c.replace('*', '') })), rows: g.rows.map((cells, i) => ({ id: String(i + 1), cells, from: [] })) }
      continue
    }
    if (typeof g === 'object' && 'ask' in g) {
      const { out } = run(parse(g.ask), load(Object.fromEntries(Object.keys(SHARED).map((t) => [t, t]))).db)
      marks[name] = []
      db[name] = { cols: out.cols.map((c) => ({ name: c.name })), rows: out.rows.map((r) => ({ id: r.id, cells: r.cells, from: [] })) }
      continue
    }
    const { of, cols, keep } = typeof g === 'string' ? { of: g, cols: undefined, keep: undefined } : g
    const t = SHARED[of]
    if (!t) throw new Error(`neither the train bookings nor the college have a table ${of}`)
    const at = cols ? cols.split(' ').map((c) => t.cols.findIndex((x) => x.name === c)) : t.cols.map((_, i) => i)
    if (at.includes(-1)) throw new Error(`${of} has not all of ${cols}`)
    const keys = t.cols.flatMap((c, i) => (c.mark === 'key' || c.mark === 'both' ? [i] : []))
    const rows = t.rows.map((r): Tuple => ({ id: keys.map((k) => r[k]).join('-').replace(/ /g, ''), cells: at.map((i) => r[i]), from: [] })).filter((r) => !keep || keep.includes(r.id))
    marks[name] = at.map((i) => t.cols[i].mark)
    db[name] = { cols: at.map((i) => ({ name: t.cols[i].name })), rows }
  }
  return { db, marks }
}

export interface Draw {
  /** Tone of a row, by its id. */
  rows?: Record<string, Tone | undefined>
  /** Tone of a column, by its place; `cells` colours it in every row as well. */
  cols?: (Tone | undefined)[]
  cells?: Record<string, (Tone | undefined)[]>
  marks?: (Column['mark'] | undefined)[]
  /** Where a row of this step flies from: ids "table.row" of the step before. */
  from?: (r: Tuple) => string | string[] | undefined
  only?: (r: Tuple) => boolean
  tone?: Tone
}
/** A relation as a table on the stage. Ids of rows may not hold a dot. */
export function sheet(id: string, name: string, rel: Rel, o: Draw = {}): Relation {
  return {
    id, name, tone: o.tone,
    cols: rel.cols.map((c, i): Column => ({ name: colName(c, rel.cols), mark: o.marks?.[i], tone: o.cols?.[i] })),
    rows: rel.rows.filter(o.only ?? (() => true)).map((r): Row => ({ id: r.id, cells: r.cells, tone: o.rows?.[r.id], tones: o.cells?.[r.id], from: o.from?.(r) })),
  }
}

/** ρ directly on a table is that table under another name; the figures do not make a step of it. */
export const isLeaf = (e: Expr): boolean => e.op === 'table' || (e.op === 'ρ' && e.of.op === 'table')
export const leafName = (e: Expr): string => (e.op === 'ρ' && e.of.op === 'table' ? (e.name ? `${e.name} (${e.of.name})` : e.of.name) : e.op === 'table' ? e.name : '')
export const marksOf = (e: Expr, marks: Marks) => (e.op === 'table' ? marks[e.name] : e.op === 'ρ' && e.of.op === 'table' ? marks[e.of.name] : undefined)

/** The operator tree of a run. A node's id is its place in it, so that the tree stands still while the work climbs. */
export function tree(id: string, r: Run, o: { tone?: (r: Run) => Tone | undefined; note?: (r: Run) => string | undefined; ids?: (r: Run, place: string) => string; beside?: boolean; title?: string } = {}): PlanPanel {
  const nodes: PlanPanel['nodes'] = []
  const go = (x: Run, place: string): string => {
    const me = o.ids?.(x, place) ?? place
    const leaf = isLeaf(x.e)
    const node: PlanPanel['nodes'][number] = { id: me, label: leaf ? leafName(x.e) : label(x.e), note: o.note?.(x), tone: o.tone?.(x) }
    nodes.push(node)
    if (!leaf) node.children = x.kids.map((k, i) => go(k, `${place}${i}`))
    return me
  }
  const root = go(r, 'n')
  return { id, kind: 'plan', root, nodes, beside: o.beside, title: o.title }
}
export const count = (n: number, one = 'row', many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const list = (a: string[], and = 'and') => (a.length > 1 ? `${a.slice(0, -1).join(', ')} ${and} ${a.at(-1)}` : (a[0] ?? ''))
/** The columns that a condition or an operator looks at. */
export const depth = (e: Expr): number => (e.op === 'table' ? 0 : 1 + Math.max(...(isUnary(e) ? [e.of] : kids(e)).map(depth)))
