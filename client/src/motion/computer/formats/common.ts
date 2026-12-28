/* Small helpers of the figures about the bits of an instruction. */
import type { BitsPanel, FormulaPanel, TablePanel, Tone } from '../../network/picture.ts'
import type { Drawing } from '../picture.ts'

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const commas = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')

export interface Piece { id: string; name: string; bits: number; tone?: Tone; /** What stands in its cells; empty cells when left out. */ code?: string }
/** One instruction, one cell for each bit, a bracket over each field. */
export function word(id: string, pieces: Piece[], o: { title?: string; wrap?: number } = {}): BitsPanel {
  let at = 0
  const ranges: NonNullable<BitsPanel['ranges']> = []
  const cells = pieces.flatMap((p) => {
    if (p.name && p.bits) ranges.push({ id: `r.${p.id}`, row: 'word', from: at, to: at + p.bits - 1, label: p.name, tone: p.tone })
    at += p.bits
    return Array.from({ length: p.bits }, (_, i) => ({ v: p.code?.[i] ?? '', tone: p.tone }))
  })
  return { id, kind: 'bits', title: o.title, wrap: o.wrap ?? 16, rows: [{ id: 'word', cells }], ranges }
}
export const formula = (...lines: (string | [id: string, tex: string])[]): FormulaPanel => ({ id: 'sum', kind: 'formula', lines: lines.map((l, i) => (typeof l === 'string' ? { id: `l${i}`, tex: l } : { id: l[0], tex: l[1] })) })
export const table = (cols: string[], rows: TablePanel['rows'], id = 'table'): TablePanel => ({ id, kind: 'table', cols, rows })
/** A drawing with only the wires that are used, so that no copper lies there without a purpose. */
export const withWires = (d: Drawing, used: Set<string>): Drawing => ({ ...d, wires: d.wires.filter((w) => used.has(w.id)) })
