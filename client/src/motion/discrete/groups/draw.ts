/* Chapter 7: what its table pictures share. */
import type { Control, Input } from '../../compiler/view.ts'
import type { Tone } from '../../model.ts'
import { motion, type GridApi, type Motion } from '../../record.ts'
import { readStructure, readTable, type Table } from './algebra.ts'

export const start = (id: string, title: string) => motion({ id: `groups-${id}`, eyebrow: 'Monoids and groups', title })

/** A figure's structure: `tries` typed in one line, or `tables` typed row by row. */
export interface Source {
  tries?: string[]
  tables?: { name: string; lines: string[] }[]
}
export const controlsOf = (d: Source): Control[] =>
  d.tables
    ? [{ kind: 'lines', key: 't', label: 'Your own table: first the headings, then one row for each element', tries: d.tables, max: 200 }]
    : [{ kind: 'text', key: 's', label: 'Your own, such as xy mod 8 on 1 3 5 7', tries: d.tries!, max: 48 }]
export const structureOf = (d: Source, i: Input, most?: number): Table => (d.tables ? readTable(i.t, most) : readStructure(i.s, most))

/** The operation table: the left element names the row. */
export function cayley(m: Motion, t: Table, o: { empty?: boolean; title?: string; id?: string } = {}): GridApi {
  const g = m.grid(o.id ?? 'table', t.cells.map((r) => r.map((v) => (o.empty ? '' : v))), { title: o.title, rowHeads: t.names, colHeads: t.names })
  g.s.dense = true
  return g
}
export const paintAll = (g: GridApi, tone: Tone | null = null) => {
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) g.mark(r, c, tone)
}
/** a ∘ b as it is read: `3 × 5`, or `ab` for a group written without a sign. */
export const say = (t: Table, a: string, b: string) => (t.sign ? `${a} ${t.sign} ${b}` : `${a}·${b}`)
