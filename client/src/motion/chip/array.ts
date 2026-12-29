/*
  ROM, PLA and PAL: two planes of crossings. In the first a row is the AND of
  the columns it is joined to, in the second an output is the OR of the rows it
  is joined to. What the reader may join depends on the kind; everything else
  is worked out. No React here: the notes build loads it in Node.
*/
import type { Bit } from './net.ts'

export type Type = 'rom' | 'pla' | 'pal'
export interface ArraySpec {
  kind: 'planes'
  title: string
  hint?: string
  types: Type[]
  /** One letter for each input, the highest first. */
  ins: string
  outs: string[]
  /** For each output, the rows of the truth table that shall give 1. */
  want: number[][]
  /** The program of the PLA: each term with the outputs that use it. */
  pla?: { term: string; outs: number[] }[]
  /** The program of the PAL: for each output the terms of its own group. */
  pal?: string[][]
  /** The outputs are the upper bits of a number; `low` are the bits behind them that need no storage: "0", "1" or an input. */
  number?: { name: string; low: string[] }
}
/** `and[row][column]`, with the columns A, A', B, B', …; `or[row][output]`. */
export interface Program { and: boolean[][]; or: boolean[][] }
export const TYPE: Record<Type, string> = { rom: 'ROM', pla: 'PLA', pal: 'PAL' }

export const literals = (ins: string) => [...ins].flatMap((n) => [n, `${n}'`])
const joined = (ins: string, term: string) => { const has = new Set(term.match(/[A-Z]'?/g)); return literals(ins).map((l) => has.has(l)) }
const code = (r: number, n: number) => r.toString(2).padStart(n, '0')
/** The decoder of a ROM: row r is the minterm r. */
const minterm = (ins: string, r: number) => [...code(r, ins.length)].flatMap((b) => [b === '1', b === '0'])

export function programOf(s: ArraySpec, type: Type): Program {
  if (type === 'rom') { const rows = Array.from({ length: 2 ** s.ins.length }, (_, r) => r); return { and: rows.map((r) => minterm(s.ins, r)), or: rows.map((r) => s.want.map((w) => w.includes(r))) } }
  if (type === 'pla') return { and: s.pla!.map((t) => joined(s.ins, t.term)), or: s.pla!.map((t) => s.outs.map((_, k) => t.outs.includes(k))) }
  return { and: s.pal!.flatMap((g) => g.map((t) => joined(s.ins, t))), or: s.pal!.flatMap((g, k) => g.map(() => s.outs.map((_, i) => i === k))) }
}
/** Nothing set yet: only what the factory has joined. */
export function blank(s: ArraySpec, type: Type): Program {
  const p = programOf(s, type)
  const none = (rows: boolean[][]) => rows.map((r) => r.map(() => false))
  return { and: type === 'rom' ? p.and : none(p.and), or: type === 'pal' ? p.or : none(p.or) }
}
/** Which planes the reader may set. */
export const free = (type: Type) => ({ and: type !== 'rom', or: type !== 'pal' })
export const crossings = (s: ArraySpec, type: Type) => { const p = programOf(s, type); return (free(type).and ? p.and.length * s.ins.length * 2 : 0) + (free(type).or ? p.or.length * s.outs.length : 0) }

export interface Live { cols: Bit[]; rows: Bit[]; outs: Bit[] }
export function run(s: ArraySpec, p: Program, at: number): Live {
  const cols = [...code(at, s.ins.length)].flatMap((b): Bit[] => (b === '1' ? [1, 0] : [0, 1]))
  // A row that nothing pulls down is 1, also when it is joined to nothing.
  const rows = p.and.map((r): Bit => (r.every((on, c) => !on || cols[c]) ? 1 : 0))
  return { cols, rows, outs: s.outs.map((_, k): Bit => (rows.some((v, r) => v && p.or[r][k]) ? 1 : 0)) }
}
export const termOf = (s: ArraySpec, row: boolean[]) => literals(s.ins).filter((_, c) => row[c]).join('') || '1'
/** Rows of the table in which this output is not what was asked for. */
export const wrong = (s: ArraySpec, p: Program): number[][] => {
  const all = Array.from({ length: 2 ** s.ins.length }, (_, r) => run(s, p, r).outs)
  return s.want.map((w, k) => all.flatMap((o, r) => (o[k] === (w.includes(r) ? 1 : 0) ? [] : [r])))
}
const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

export type Cross = { plane: 'and' | 'or'; row: number; col: number }
export function sayArray(s: ArraySpec, type: Type, p: Program, at: number): { title: string; text: string } {
  const { rows, outs } = run(s, p, at)
  const bits = code(at, s.ins.length)
  const on = rows.flatMap((v, r) => (v ? [r] : []))
  const lamps = `${list(s.outs.map((o, k) => `${o} = ${outs[k]}`))}`
  if (type === 'rom') {
    if (s.number) {
      const low = s.number.low.map((l) => (l === '0' || l === '1' ? l : bits[s.ins.indexOf(l)])).join('')
      const word = outs.join('')
      return { title: `Word ${at} holds ${word}.`, text: `The decoder switches on row ${at}, and every joined crossing in it lifts its column to 1. With ${low} wired behind it, the word reads ${word}${low}, which is ${parseInt(word + low, 2)}.` }
    }
    return { title: `Address ${bits}: row ${at} is on, so ${lamps}.`, text: 'The decoder of a ROM builds every row of the truth table, and exactly one is on. The second plane only says which outputs hear it.' }
  }
  const names = [...new Set(on.map((r) => termOf(s, p.and[r])))]
  const twice = type === 'pal' ? p.and.map((r) => termOf(s, r)).find((t, i, a) => t !== '1' && a.indexOf(t) !== i) : undefined
  return {
    title: `${s.ins} = ${bits}, so ${lamps}.`,
    text: `${!on.length ? 'No row is on.' : names.length === 1 && on.length === 1 ? `Only the row ${names[0]} is on.` : `The rows ${list(on.map((r) => termOf(s, p.and[r])))} are on.`} ${type === 'pla' ? 'A row may serve several outputs, so a shared term is built once.' : twice ? `Each output owns its rows, so ${twice} had to be built twice.` : 'Each output owns its rows, and no other output can use them.'}`,
  }
}
/** One crossing seen from near. */
export function sayCross(s: ArraySpec, type: Type, p: Program, at: number, x: Cross): { title: string; text: string } {
  const { cols, rows, outs } = run(s, p, at)
  const on = p[x.plane][x.row][x.col]
  const col = x.plane === 'and' ? literals(s.ins)[x.col] : s.outs[x.col]
  const row = type === 'rom' ? `row ${x.row}` : `row ${termOf(s, p.and[x.row])}`
  const set = free(type)[x.plane]
  if (!on) return { title: `Column ${col} and this row cross, but do not touch.`, text: set ? 'The fuse is blown, so nothing passes from one to the other. On a real chip it stays blown; here a tap puts it back.' : 'The factory left the diode out, and nobody can add it later.' }
  if (x.plane === 'and') return cols[x.col]
    ? { title: `${col} is 1, so the diode here blocks.`, text: `It leaves the row alone. The row is ${rows[x.row]}${rows[x.row] ? ', because no column pulls it down.' : ', because another column pulls it down.'}` }
    : { title: `${col} is 0, so the diode pulls the row down to 0.`, text: 'One such column is enough. That is why a row is an AND: it stays at 1 only when every joined column is 1.' }
  return rows[x.row]
    ? { title: `The ${row} is 1, so the diode lifts ${col} to 1.`, text: 'One such row is enough. That is why an output is an OR.' }
    : { title: `The ${row} is 0, so the diode here blocks.`, text: `${col} is ${outs[x.col]}${outs[x.col] ? ', because another row lifts it.' : ': no row lifts it.'}` }
}

const KEYS = new Set(['kind', 'title', 'hint', 'types', 'ins', 'outs', 'want', 'pla', 'pal', 'number'])
export function arrayProblems(v: unknown): string[] {
  const s = v as ArraySpec
  const out = Object.keys(s).filter((k) => !KEYS.has(k)).map((k) => `there is no field “${k}”`)
  if (typeof s.title !== 'string' || !s.title) out.push('title is missing')
  if (!/^[A-Z]{2,4}$/.test(s.ins ?? '') || new Set(s.ins).size < s.ins.length) return [...out, 'ins: two to four letters']
  if (!s.types?.length || s.types.some((t) => !Object.hasOwn(TYPE, t))) return [...out, 'types: rom, pla or pal']
  if (!s.outs?.length || s.outs.length > 6 || s.want?.length !== s.outs.length || s.want.flat().some((r) => !(r >= 0 && r < 2 ** s.ins.length))) return [...out, 'want: for each output the rows that give 1']
  if (s.types.includes('pla') && !s.pla || s.types.includes('pal') && s.pal?.length !== s.outs.length) return [...out, 'pla and pal need their programs']
  for (const t of s.types) wrong(s, programOf(s, t)).forEach((r, k) => { if (r.length) out.push(`${TYPE[t]}: ${s.outs[k]} is wrong in rows ${r}`) })
  return out
}
