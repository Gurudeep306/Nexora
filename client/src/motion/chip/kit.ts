/* What a board and a part are, and the few helpers with which parts.ts and choose.ts write them. */
import type { Bit, Circuit, Gate, Kind } from './net.ts'
import type { Side } from './route.ts'

export interface Board {
  w: number; h: number
  /** Corner of every gate, switch and lamp ("out:S0"); 'flip' for a gate that looks to the left. */
  at: Record<string, [x: number, y: number, flip?: 'flip']>
  /** Where the wire of a switch leaves or that of a lamp arrives; below and above when it is not said. */
  sides?: Record<string, Side>
  /** Names beside a wire. */
  tags?: [text: string, x: number, y: number][]
  /** Bits that are read together, the highest first. */
  words?: Word[]
  /** A display of seven segments beside the lamps a to g: its corner and its width. */
  face?: [x: number, y: number, w: number]
  /** The switch that is a clock; the reader gets a button that gives one pulse. `beat`: how long each half of it lasts, in gate times. */
  clock?: string
  beat?: number
  /** What the circuit holds, the highest bit first, and the switches that decide with it where it goes: enough to draw its state diagram. */
  state?: { bits: string[]; ins?: string[]; /** One lamp that is written into every state or beside every arrow. */ out?: string }
  /** The lines whose values over time stand under the drawing. */
  show?: string[]
  /** A keypad: a key puts its bits on the wires, and when all is at rest the clock gives one pulse. `dip`: a switch that goes to 0 for a moment. `code`: the switches that hold the right keys. `demo`: the keys that the figure presses by itself. */
  pad?: { keys: { name: string; set: Record<string, Bit> }[]; clear: { name: string; dip: string }; code: { name: string; bits: string[] }[]; demo: string[] }
  /** What has just been worked out, in a sentence. */
  tell?: (v: (name: string) => number) => { title: string; text: string }
}
export interface Word { name: string; bits: string[]; signed?: boolean }
export interface Part {
  name: string
  /** On the closed tile, when the name does not fit. */
  short: string
  size: [number, number]
  pins: Record<string, [Side, number]>
  scale: number
  circuit: Circuit
  /** The share of the view that it must fill before it opens. */
  opens?: [number, number]
  /** Or the width in pixels from which on it is open anyway. */
  wide?: number
  tell: (i: Bit[], o: Bit[]) => string
}

export const g = (id: string, op: Kind, inn: string, out?: string): Gate => ({ id, op, in: inn.split(' '), ...(out ? { out: out.split(' ') } : {}) })
export const outs = (s: string) => s.split(' ').map((x) => { const [name, from] = x.split('='); return { name, from: from ?? name } })
export const num = (b: Bit[]) => b.reduce<number>((s, x) => s * 2 + x, 0)

export const four = [3, 2, 1, 0]
export const bits = (n: string, list = four) => list.map((k) => n + k)
export const bin = (v: number, n = 4) => v.toString(2).padStart(n, '0')
