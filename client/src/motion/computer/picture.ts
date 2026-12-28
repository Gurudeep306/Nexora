/*
  Nexora Motion, computer: the panels of Computer Organisation, beside all those
  of the network figures (../network/picture.ts). The guide is
  docs/ui/computer-figures.md. Panels hold data, never pixels. No React here:
  the notes build loads it in Node.
*/
import { net, type NetLesson, type Tone } from '../network/picture.ts'

export type { Tone }

/**
 * One colour for each kind of part in the whole course (computer.css), always with its name:
 * control (amber), register (blue), alu (violet), memory (jade), io (pink).
 */
export type Hue = 'control' | 'register' | 'alu' | 'memory' | 'io'

interface Base {
  id: string
  title?: string
  beside?: boolean
}

/* ----------------------------------------------------------------- board */

export type Shape =
  /** A block with a name and, when the step gives one, a value under it. */
  | 'box'
  /** Name at the left, value at the right: a register, a row of memory. */
  | 'reg'
  /** An outline around other parts, with its name at the top left. */
  | 'group'
  | 'alu' | 'mux' | 'clock'
  | 'and' | 'or' | 'not' | 'buf' | 'xor' | 'nand' | 'nor' | 'xnor'
  /** A bit the reader sets, a bit that is shown: give them a value "0" or "1". */
  | 'switch' | 'lamp'
  /** A transistor as a switch between its top and its bottom; the gate is at the left. Value "1": closed. 'pfet' has the ring: closed at 0. */
  | 'nfet' | 'pfet'
  | 'power' | 'ground'
  /** Where wires join. */
  | 'dot'
  /** Words alone. */
  | 'text'
  /** A real object, for a story: `photo` names a picture of public/coa/things (4 wide, 3 high). Name and value stand under it. */
  | 'photo'

/** x, y, width, height in units of about 10 px, from the top left. */
export type At = [x: number, y: number, w: number, h: number]
export interface BoardPart {
  id: string
  shape: Shape
  at: At
  name?: string
  /** Used where the name has no room. */
  short?: string
  hue?: Hue
  photo?: string
  /** Where an 'alu' or a 'mux' gives its result; right when left out. */
  dir?: 'right' | 'down' | 'left' | 'up'
}
export interface BoardWire {
  id: string
  /** Corners in the same units. */
  pts: [x: number, y: number][]
  /** An arrow head at the end, or at both. */
  arrow?: 'end' | 'both'
  /** Drawn thick: many wires side by side. */
  bus?: boolean
  /** Its name, and where the middle of the name stands. */
  name?: string
  nameAt?: [x: number, y: number]
  /** Where its bit is written when the step gives one. */
  bitAt?: [x: number, y: number]
}
/** A drawing that stays the same through a run. Ids of parts and wires are shared by the wide one and the narrow one. */
export interface Drawing {
  cols: number
  rows: number
  parts: BoardPart[]
  wires: BoardWire[]
  /** Not hardware (a desk, two clerks, lines of code): drawn quietly on the page instead of on a circuit board. */
  plain?: boolean
}
/** Something that travels: an address, an instruction, a bit. It stops at the end of its last wire. */
export interface Token {
  id: string
  name: string
  /** The wires it goes along, in order; "-id" runs one backwards. */
  via: string[]
  tone?: Tone
}
export interface BoardPanel extends Base {
  kind: 'board'
  /** About 62 units wide for the page, and for a phone one of at most 32 (24 inside a folded example). */
  wide: Drawing
  narrow?: Drawing
  /** What each part holds on this step. */
  values?: Record<string, string>
  tones?: Record<string, Tone>
  /** Wires that carry a bit: 1 is drawn dark, 0 pale. "x" is not known yet. */
  bits?: Record<string, 0 | 1 | 'x'>
  tokens?: Token[]
  /** Parts and wires that are not there yet. */
  hide?: string[]
  /** Parts the reader can tap: to set a control, or to go to a step (0-based). */
  taps?: Record<string, { set?: { key: string; value: string }; step?: number; label: string }>
}

/* ---------------------------------------------------------------- memory */

/** Numbered places under each other, each with what it holds; pointers stand at the left. */
export interface MemoryPanel extends Base {
  kind: 'memory'
  cells: { addr: string; v: string; note?: string; tone?: Tone }[]
  /** PC, SP: `at` is an address. */
  pointers?: { id: string; name: string; at: string; tone?: Tone }[]
}

/* ------------------------------------------------------------------ wave */

export interface Signal {
  id: string
  name: string
  /** clock: high in the first half of every `period`. bit: a line. bus: a band with its value written in. */
  kind: 'clock' | 'bit' | 'bus'
  period?: number
  /** [time, value]: from this time on. A bit is "0" or "1"; a bus "" while nothing drives it. */
  points?: [t: number, v: string][]
  tone?: Tone
}
/** Signals over time, as an oscilloscope shows them. */
export interface WavePanel extends Base {
  kind: 'wave'
  /** The time from the left end to the right one; the same on every step. */
  span: number
  unit?: string
  signals: Signal[]
  /** A dashed line down at a moment. */
  marks?: { id: string; at: number; label: string; tone?: Tone }[]
  /** What lies to the right of it has not happened and is not drawn. */
  now?: number
}

/* ------------------------------------------------------------------ pipe */

/** The space-time diagram: instructions down, clock cycles across. */
export interface PipePanel extends Base {
  kind: 'pipe'
  /** How many cycles are shown; the same on every step. */
  cycles: number
  /** Every row is there from the first step. `cells`: what the instruction does in a cycle (1 is the first). */
  rows: { id: string; name: string; tone?: Tone; cells: { at: number; v: string; hue?: Hue; tone?: Tone }[] }[]
  /** From the end of one cell to the start of another: a value handed over. */
  arrows?: { id: string; from: [row: string, cycle: number]; to: [row: string, cycle: number]; tone?: Tone }[]
  /** The cycle this step is about. */
  now?: number
}

/* ----------------------------------------------------------------- photo */

/** Degrees run clockwise from the top, about a point of the picture. */
export interface Turn { by: number; about: [x: number, y: number] }
export interface PhotoMark {
  id: string
  tone?: Tone
  /** 'box': a frame, at = x, y, w, h; tone 'gone' darkens it. 'ring': a piece of a ring round `c`, between two radii and two angles. 'line': a stroke through points. 'name': words alone. */
  shape: 'box' | 'ring' | 'line' | 'name'
  at?: At
  c?: [x: number, y: number]
  r?: [inner: number, outer: number]
  /** Angles of a ring; 0 to 360 when left out. */
  arc?: [from: number, to: number]
  pts?: [x: number, y: number][]
  /** Filled, not only framed. */
  fill?: boolean
  spin?: Turn
  /** Words on a dark plate; They stand with their middle at `labelAt`, or at the middle of the mark. */
  label?: string
  labelAt?: [x: number, y: number]
}
export interface Shot {
  /** A file of public/coa, without its ending: "memory/disk". */
  src: string
  /** The size of the picture in its own units; every place is given in them. */
  size: [w: number, h: number]
}
/** A rendered picture of real hardware (scripts/coa/parts), with what the step computes drawn over it. */
export interface PhotoPanel extends Base, Shot {
  kind: 'photo'
  /** Another picture for a stage under 480 px; `marks` then gives way to `narrowMarks`. */
  narrow?: Shot
  /** At most this many px high. */
  max?: number
  /** Pictures of the same size laid over it: a part that turns. */
  over?: { id: string; src: string; spin?: Turn }[]
  marks?: PhotoMark[]
  narrowMarks?: PhotoMark[]
}

export type ComputerPanel = BoardPanel | MemoryPanel | WavePanel | PipePanel | PhotoPanel

/** Writes a run: `const c = computer('…'); c.step(title, why, [panels]); return c.done()`. */
export const computer = (title: string) => net(title, 'Computer Organisation')
export type { NetLesson }
