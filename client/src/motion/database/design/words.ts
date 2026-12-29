/* What the figures of chapters 7 and 8 share: how sets are written, and the panels they use again and again. */
import type { Control } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import type { FdsPanel, Relation, Row, Tone, Value } from '../picture.ts'
import { show, type Fd } from '../rules/fd.ts'

/** A set as it is written before ⁺ and after =: AB, or {roll, name}. */
export const setOf = (a: string[]) => (a.length ? (/^[^,]*$/.test(show(a)) ? show(a) : `{${show(a)}}`) : '∅')
/** "A, B and C" */
export const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : (a[0] ?? 'nothing'))
export const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
export const isAre = (a: unknown[]) => (a.length === 1 ? 'is' : 'are')
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Attributes with their dependencies under them. */
export const fdsPanel = (all: string[], fs: Fd[], tone: (a: string) => Tone | undefined, of: (i: number) => Tone | undefined = () => undefined, groups?: FdsPanel['groups']): FdsPanel => ({
  id: 'f', kind: 'fds', attrs: all.map((a) => ({ id: a, tone: tone(a) })), fds: fs.map((f, i) => ({ id: `f${i}`, left: f.left, right: f.right, tone: of(i) })), groups,
})
export const tablePanel = (id: string, cols: string[], rows: TablePanel['rows'], o: Partial<TablePanel> = {}): TablePanel => ({ id, kind: 'table', cols, rows, ...o })
export const formula = (tex: string, o: { beside?: boolean } = {}) => ({ id: 'sum', kind: 'formula' as const, lines: [{ id: 'l', tex }], ...o })

export interface Given { name?: string; cols: string[]; key?: string[]; rows: Value[][] }
/** A table of a figure file as rows on the stage. A cell's tone is asked for by row number and column. */
export function relation(id: string, t: Given, o: { row?: (i: number) => Partial<Row> | undefined; cell?: (i: number, c: string) => Tone | undefined; head?: (c: string) => Tone | undefined; only?: number[]; tone?: Tone } = {}): Relation {
  const which = o.only ?? t.rows.map((_, i) => i)
  return {
    id, name: t.name, tone: o.tone, cols: t.cols.map((c) => ({ name: c, mark: t.key?.includes(c) ? ('key' as const) : undefined, tone: o.head?.(c) })),
    rows: which.map((i) => ({ id: `r${i}`, cells: t.rows[i], tones: t.cols.map((c) => o.cell?.(i, c)), ...o.row?.(i) })),
  }
}
/** Several cases of one figure as buttons; nothing when there is only one. */
export const cases = <T extends { name: string }>(key: string, label: string, all: T[]): Control[] => (all.length > 1 ? [{ kind: 'choice', key, label, options: all.map((x, i): [string, string] => [String(i), x.name]) }] : [])
export const chosen = <T,>(all: T[], v: string | undefined) => all[Number(v ?? 0)] ?? all[0]
/** A small number written as a power: 2³. */
export const raised = (n: number) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')
