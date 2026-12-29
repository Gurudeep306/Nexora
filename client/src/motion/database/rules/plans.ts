/*
  Operator trees that run on real rows. A tree is written as nested lists in a figure file:

    ["project", "train.name", ["select", "status = WL", ["join", "train_no", "booking", "train"]]]

  Leaves are tables of the train bookings (../railway.ts), or of the small college (../college.ts). A join keeps the shared column once; another name that stands on both sides gets its table's name in front.
*/
import { COLLEGE, table, type Pick, type Table } from '../college.ts'
import { RAILWAY, rail, type RailTable } from '../railway.ts'
import type { PlanNode, Value } from '../picture.ts'
import { passes } from './cost.ts'

export type Plan = string | ['select' | 'project' | 'sort' | 'distinct', string, Plan] | ['join', string, Plan, Plan] | ['product', Plan, Plan]
export interface Rows { cols: string[]; rows: Value[][] }

const TABLES: Record<string, Table> = { ...COLLEGE, ...RAILWAY }
/** A base table as a `relations` panel draws it. */
export const sheet = (name: string, o?: Pick) => (name in RAILWAY ? rail(name as RailTable, o) : table(name as keyof typeof COLLEGE, o))
export const tableOf = (name: string): Table => {
  if (!TABLES[name]) throw new Error(`There is no table ${name}.`)
  return TABLES[name]
}

const list = (s: string) => s.split(',').map((x) => x.trim())
export const parts = (cond: string) => cond.split(' and ').map((c) => c.trim())
function test(cond: string, cols: string[]): (r: Value[]) => boolean {
  const all = parts(cond).map((c) => {
    const m = /^(\S+) (=|≠|<|≤|>|≥) (.+)$/.exec(c)
    if (!m) throw new Error(`“${c}” is not a condition like marks > 80.`)
    const i = cols.indexOf(m[1])
    if (i < 0) throw new Error(`${m[1]} is not a column of this table, so the condition cannot be tested here.`)
    const v = /^-?\d+(\.\d+)?$/.test(m[3]) ? Number(m[3]) : m[3]
    // A comparison with NULL is never true.
    return (r: Value[]) => r[i] !== null && (typeof v === 'number' ? passes(m[2], Number(r[i]), v) : (r[i] === v) === (m[2] === '='))
  })
  return (r) => all.every((f) => f(r))
}
export const childrenOf = (p: Plan): Plan[] => (typeof p === 'string' ? [] : p[0] === 'join' ? [p[2], p[3]] : p[0] === 'product' ? [p[1], p[2]] : [p[2]])

/** The name of what comes in, for columns that would stand there twice. */
const nameOf = (p: Plan): string => (typeof p === 'string' ? p : nameOf(childrenOf(p).at(-1)!))
/** One operator on finished inputs. */
export function apply(p: Plan, input: Rows[]): Rows {
  if (typeof p === 'string') {
    const t = tableOf(p)
    return { cols: t.cols.map((c) => c.name), rows: t.rows }
  }
  const [a, b] = input
  if (p[0] === 'select') return { cols: a.cols, rows: a.rows.filter(test(p[1], a.cols)) }
  if (p[0] === 'project') {
    const at = list(p[1]).map((c) => a.cols.indexOf(c))
    if (at.includes(-1)) throw new Error(`${list(p[1])[at.indexOf(-1)]} is not a column of this table.`)
    return { cols: list(p[1]), rows: a.rows.map((r) => at.map((i) => r[i])) }
  }
  if (p[0] === 'sort') {
    const i = a.cols.indexOf(p[1])
    return { cols: a.cols, rows: a.rows.toSorted((x, y) => (x[i]! < y[i]! ? -1 : x[i]! > y[i]! ? 1 : 0)) }
  }
  if (p[0] === 'distinct') return { cols: a.cols, rows: a.rows.filter((r, i) => a.rows.findIndex((q) => q.every((v, k) => v === r[k])) === i) }
  const on = p[0] === 'join' ? p[1] : undefined
  const [i, j] = on ? [a.cols.indexOf(on), b.cols.indexOf(on)] : [-1, -1]
  if (on && (i < 0 || j < 0)) throw new Error(`${on} is not on both sides of the join.`)
  const other = nameOf(childrenOf(p)[1])
  const right = b.cols.flatMap((c, k) => (k === j ? [] : [{ k, name: a.cols.includes(c) ? `${other}.${c}` : c }]))
  return {
    cols: [...a.cols, ...right.map((c) => c.name)],
    rows: a.rows.flatMap((r) => b.rows.flatMap((q) => (on && (r[i] === null || r[i] !== q[j]) ? [] : [[...r, ...right.map((c) => q[c.k])]]))),
  }
}
export const run = (p: Plan): Rows => apply(p, childrenOf(p).map(run))

export const labelOf = (p: Plan): string =>
  typeof p === 'string' ? p : p[0] === 'select' ? `σ ${p[1].replaceAll(' and ', ' ∧ ')}` : p[0] === 'project' ? `π ${p[1]}` : p[0] === 'join' ? `⋈ ${p[1]}` : p[0] === 'product' ? '×' : p[0] === 'sort' ? `sort by ${p[1]}` : 'distinct'
export interface Op extends PlanNode { plan: Plan; rows: number; cols: number }
/** The nodes for a `plan` panel. An operator keeps its id wherever it moves, as long as it does the same. */
export function nodesOf(p: Plan): { root: string; nodes: Op[] } {
  const nodes: Op[] = []
  const go = (q: Plan): string => {
    const children = childrenOf(q).map(go)
    const label = labelOf(q)
    const base = label.replace(/[.\s]+/g, '_')
    const id = nodes.some((n) => n.id === base) ? `${base}_${nodes.length}` : base
    const out = run(q)
    nodes.push({ id, label, children: children.length ? children : undefined, plan: q, rows: out.rows.length, cols: out.cols.length })
    return id
  }
  return { root: go(p), nodes }
}
/** The rows that leave all operators but the root: what has to be made on the way. */
export const middle = (p: Plan) => nodesOf(p).nodes.filter((n) => n.children).slice(0, -1).reduce((a, n) => a + n.rows, 0)
