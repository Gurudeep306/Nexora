/*
  The check the notes build runs on every figure file with "kind": "chip"
  (docs/ui/chip-figures.md), and how a file and the reader's choices become
  one circuit. No React here: the build loads it in Node.
*/
import { canonical, count, depth, MOST_INS, read, table, transistors, type Bit, type Circuit, type Form, type Op } from './net.ts'
import { BOARDS } from './parts.ts'

export interface Choice {
  name: string
  /** Formulas, separated by ";". The last names that nothing uses are the lamps. */
  made?: string
  /** Instead: a board of blocks (parts.ts). */
  board?: string
  /** How the switches stand at first: "101". */
  start?: string
}
export interface ChipSpec {
  kind: 'chip'
  title: string
  hint?: string
  wide?: boolean
  circuits: Choice[]
  /** The reader may write a formula of their own. */
  own?: boolean
  /** The same function from other gates. */
  forms?: Form[]
  /** Instead of `circuits`' formulas the reader sets the truth table, and the circuit follows. `ones`: the rows that give 1 at first. */
  rows?: { vars: string; ones: number[] }
  /** Two lamps are compared row by row. */
  same?: boolean
  /** Keep the two circuits apart, even where they share a gate. */
  apart?: boolean
  /** Signals over time under the drawing; `span` in gate times. */
  wave?: { span?: number }
  /** Gate times that are not 1. */
  delays?: Partial<Record<Op, number>>
  /** Which switches move while the figure plays by itself: "A" flips only A. All rows when left out. */
  plays?: string
  /** Settings to choose from, one bit for every switch; the figure plays them one after another. */
  tries?: { name: string; bits: string }[]
  /** The first two circuits get every change at the same moment, and the times of their lamps are compared. */
  race?: boolean
  /** Every line can be broken, and inputs are collected until they show every fault. */
  faults?: boolean
}
export type Pick = { which: number; own: string | null; form: string; ones: number[] }

export const formsOf = (s: ChipSpec): string[] => (s.rows ? ['sop', 'pos'] : (s.forms ?? ['plain']))
export const FORM: Record<string, string> = { plain: 'as written', nand: 'only NAND', nor: 'only NOR', sop: 'products of the 1s', pos: 'sums of the 0s' }

export const formulaOf = (s: ChipSpec, p: Pick): string => (s.rows ? canonical([...s.rows.vars], p.ones, p.form as 'sop') : (p.own ?? s.circuits[p.which].made ?? ''))
export function circuitOf(s: ChipSpec, p: Pick): Circuit {
  const board = !s.rows && p.own === null ? s.circuits[p.which].board : undefined
  if (board !== undefined) {
    if (!Object.hasOwn(BOARDS, board)) throw new Error(`there is no board “${board}”`)
    return BOARDS[board]
  }
  const c = read(formulaOf(s, p), s.rows ? 'plain' : (p.form as Form), s.apart)
  if (s.same && c.outs.length !== 2) throw new Error('Two formulas are compared here, such as F = A(B+C); G = AB+AC')
  // A table keeps all its switches, also those that a constant function ignores.
  return s.rows ? { ...c, ins: [...s.rows.vars] } : c
}
export function startOf(s: ChipSpec, p: Pick, c: Circuit): Record<string, Bit> {
  const start = p.own === null ? (s.circuits[p.which]?.start ?? '') : ''
  return Object.fromEntries(c.ins.map((n, i) => [n, start[i] === '1' ? 1 : 0]))
}
export const firstPick = (s: ChipSpec): Pick => ({ which: 0, own: null, form: formsOf(s)[0], ones: s.rows?.ones ?? [] })
export const sizeOf = (c: Circuit) => ({ gates: count(c), transistors: transistors(c), depth: depth(c) })
/** Rows in which all lamps agree. */
export const agree = (c: Circuit) => table(c).filter((r) => new Set(r).size === 1).length

const KEYS = new Set(['kind', 'title', 'hint', 'wide', 'circuits', 'own', 'forms', 'rows', 'same', 'apart', 'wave', 'delays', 'plays', 'tries', 'race', 'faults'])
export function chipProblems(v: unknown): string[] {
  const s = v as ChipSpec
  const out: string[] = []
  for (const k of Object.keys(s)) if (!KEYS.has(k)) out.push(`there is no field “${k}”`)
  if (typeof s.title !== 'string' || !s.title) out.push('title is missing')
  if (!Array.isArray(s.circuits)) return [...out, 'circuits is missing']
  if (!s.rows && !s.circuits.length) out.push('give at least one circuit, or rows')
  if (s.rows && (!/^[A-Z]{2,3}$/.test(s.rows.vars) || new Set(s.rows.vars).size < s.rows.vars.length || s.rows.ones.some((r) => !Number.isInteger(r) || r < 0 || r >= 2 ** s.rows!.vars.length))) out.push('rows: two or three letters, and rows that exist')
  if (s.rows && (s.own || s.forms || s.circuits.length)) out.push('rows stands alone: no own, forms or circuits')
  for (const f of s.forms ?? []) if (!['plain', 'nand', 'nor'].includes(f)) out.push(`there is no form “${f}”`)
  if (out.length) return out
  if (new Set(s.circuits.map((c) => c.name)).size < s.circuits.length) out.push('two circuits have the same name')
  for (const [which, x] of (s.rows ? [{ name: 'table', made: '' }] : s.circuits).entries()) for (const form of formsOf(s)) {
    try {
      const c = circuitOf(s, { ...firstPick(s), which, form })
      const { start } = x as Choice
      if (start !== undefined && (start.length !== c.ins.length || /[^01]/.test(start))) out.push(`${x.name}: start needs ${c.ins.length} bits, for ${c.ins.join(' ')}`)
      if (s.plays && [...s.plays].some((n) => !c.ins.includes(n))) out.push(`${x.name}: plays names a switch that is not there`)
      for (const t of s.tries ?? []) if (t.bits.length !== c.ins.length || /[^01]/.test(t.bits)) out.push(`${x.name}: ${t.name} needs ${c.ins.length} bits, for ${c.ins.join(' ')}`)
      if (c.board && (s.wave || s.own || s.same || s.plays || s.forms || s.faults)) out.push(`${x.name}: a board has no wave, own, same, plays, forms or faults`)
      if (!c.board && c.ins.length > MOST_INS) out.push(`${x.name}: too many switches`)
    } catch (e) {
      out.push(`${x.name}: ${(e as Error).message}`)
    }
  }
  if (s.race && !out.length) {
    const two = s.circuits.slice(0, 2).map((_, which) => circuitOf(s, { ...firstPick(s), which }))
    if (two.length < 2 || two[0].ins.join() !== two[1].ins.join() || two[0].outs.map((o) => o.name).join() !== two[1].outs.map((o) => o.name).join()) out.push('race: two circuits with the same switches and the same lamps')
  }
  return out
}
