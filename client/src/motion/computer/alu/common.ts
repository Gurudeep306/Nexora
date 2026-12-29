/* Small tools of the ALU figures: numbers the reader types, rows of bits, a formula. */
import type { Control } from '../../compiler/view.ts'
import type { Bar, BitRow, FormulaPanel, LinePanel } from '../../network/picture.ts'
import type { BoardPart, BoardWire, Tone } from '../picture.ts'
import { signedOf, show, type Bit } from '../rules/alu.ts'

export const number = (key: string, label: string, min: number, max: number, value: number, step?: number): Control => ({ kind: 'number', key, label, min, max, value, step })
export const choice = (key: string, label: string, options: [string, string][], value?: string): Control => ({ kind: 'choice', key, label, options, value })
export const tap = (key: string, label: string, value: string): Control => ({ kind: 'tap', key, label, options: ['0', '1'], value })
/** Switches of the drawing the reader can tap. */
export const switches = (set: Record<string, string>, names: Record<string, string> = {}) =>
  Object.fromEntries(Object.entries(set).map(([k, v]) => [k, { set: { key: k, value: v === '1' ? '0' : '1' }, label: `${names[k] ?? k} is ${v}. Tap to change it.` }]))

export const part = (id: string, shape: BoardPart['shape'], at: BoardPart['at'], more: Partial<BoardPart> = {}): BoardPart => ({ id, shape, at, ...more })
export const wire = (id: string, pts: BoardWire['pts'], more: Partial<BoardWire> = {}): BoardWire => ({ id, pts, ...more })

export const formula = (...tex: string[]): FormulaPanel => ({ id: 'f', kind: 'formula', lines: tex.map((t, i) => ({ id: `l${i}`, tex: t })) })
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
/** 1101 as an unsigned and as a signed number: "13, or −3". */
export const minus = (v: number) => (v < 0 ? `−${-v}` : String(v))
export const both = (b: readonly number[]) => {
  const [u, s] = [b.reduce<number>((a, x, i) => a + x * 2 ** i, 0), signedOf(b)]
  return u === s ? String(u) : `${u}, or ${minus(s)} with a sign`
}
export const word = (b: readonly number[]) => show(b)

/** A row of bits, highest first. `lit`: places (0 is the lowest) with a tone; `known`: how many places are there yet. */
export const row = (id: string, name: string, b: readonly (Bit | number | string)[], o: { lit?: Record<number, Tone>; known?: number; shift?: number; rule?: boolean; ids?: string } = {}): BitRow => ({
  id, name, shift: o.shift, rule: o.rule,
  cells: [...b].map((v, i) => ({ v: o.known === undefined || i < o.known ? String(v) : '', tone: o.lit?.[i], ...(o.ids ? { id: `${o.ids}${i}` } : {}) })).reverse(),
})
export const bars = (id: string, max: number, ticks: number[], rows: { id: string; name: string; bars: Bar[] }[], more: Partial<LinePanel> = {}): LinePanel => ({ id, kind: 'line', max, ticks: ticks.map((at) => ({ at, label: String(at) })), rows, ...more })
