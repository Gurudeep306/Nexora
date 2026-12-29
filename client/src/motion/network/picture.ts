/*
  Nexora Motion, network: what one step of a network figure shows. A step is a
  list of panels: the network map, a space-time picture, a header, rows of bits,
  a wrapped unit, a table, a formula, a curve. Panels hold data, never pixels;
  panels/<kind>.ts places each one for the width there is. The guide is
  docs/ui/network-figures.md. No React here: the notes build loads it in Node.

  Ids carry the movement: the same id on the next step glides to its new place,
  a new id fades in. A panel keeps its id, kind and place through a run.
*/
import type { Lesson } from '../model.ts'
import { motion } from '../record.ts'
import type { RelPanel, SqlPanel } from '../sql/panels.ts'

/** now: the one thing this step is about. seen: used on the way. done: settled. bad: wrong or lost. gone: no longer there. */
export type Tone = 'now' | 'seen' | 'done' | 'bad' | 'gone'

/** One colour for each layer in the whole course (network.css). */
export type Layer = 'app' | 'transport' | 'network' | 'link' | 'physical'

interface Base {
  id: string
  title?: string
  /** Stand to the right of the panel before it when there is room (640 px and more). */
  beside?: boolean
}

/** A piece of a unit on its way: a header, the data, a trailer. */
export interface Seg {
  id: string
  layer: Layer
  /** "TCP", "IP", "GET /". */
  name: string
  /** A few small words under the name: "20 B". */
  note?: string
  /** Its share of the width; all the same when left out. */
  size?: number
  tone?: Tone
  /** New on this step: the drawing it comes out of, "panel.row.seg". */
  from?: string
}

/* ------------------------------------------------------------------- map */

export type Part = 'laptop' | 'phone' | 'host' | 'server' | 'dns' | 'router' | 'switch' | 'hub' | 'bridge' | 'access' | 'cloud' | 'person' | 'house' | 'post' | 'shop' | 'tower' | 'satellite' | 'gate' | 'database' | 'file'
export interface MapNode {
  id: string
  part: Part
  name: string
  /** One small line under the name: an address, a counter. */
  note?: string
  /** Column and row; on a phone the map turns, unless `turn: false`. */
  at: [col: number, row: number]
  tone?: Tone
}
export interface MapLink {
  a: string
  b: string
  /** "10 Mbps · 1 ms", or a cost. */
  label?: string
  /** Port numbers at the two ends (switches, bridges). */
  ports?: [string | number | undefined, string | number | undefined]
  tone?: Tone
  /** wireless: dotted. cut: broken in the middle. blocked: dashed, closed by the spanning tree. */
  state?: 'wireless' | 'cut' | 'blocked'
  /** Blocked at this end: the bar stands at the closed port, not in the middle. */
  shut?: 'a' | 'b'
}
export interface MapPacket {
  id: string
  /** At a node, or on a link: 0 is at a, 1 at b. */
  at: string | [a: string, b: string, t: number]
  /** The nodes it passes on the way here, when it is more than one link away. */
  via?: string[]
  /** New on this step: the packet it was copied or cut from, whose place it starts at (a flood, fragments). */
  from?: string
  /** One word on it; or its headers, the outermost first. */
  name?: string
  segs?: Pick<Seg, 'layer' | 'name'>[]
  tone?: Tone
}
export interface MapPanel extends Base {
  kind: 'map'
  nodes: MapNode[]
  links: MapLink[]
  packets?: MapPacket[]
  turn?: false
  /** The camera moves in on these machines; the whole map when left out. */
  focus?: string[]
}

/* ------------------------------------------------------------ space-time */

/** One lifeline: a machine, at its distance along the path (any unit; only the proportions count). */
export interface Lane {
  id: string
  name: string
  x: number
  /** What it is doing: "SYN-SENT", "cwnd 4". One text holds from this step's `now`; a list says when each begins. */
  note?: string | { at: number; text: string }[]
  tone?: Tone
}
/** A frame sent from one lane towards another: a slanted band, `tt` thick, that arrives `tp` later. */
export interface Send {
  id: string
  from: string
  to: string
  /** When its first bit leaves. */
  at: number
  tt: number
  tp: number
  name?: string
  layer?: Layer
  tone?: Tone
  /** It ends on the way, at this share of the distance. */
  lost?: number
}
/** A length of time beside a lane, with a bracket and its name: Tt, 2 Tp, a timer. */
export interface Brace {
  id: string
  lane: string
  from: number
  to: number
  label: string
  side?: 'left' | 'right'
  tone?: Tone
}
/** A point on a lane: "timer runs out". */
export interface Moment {
  id: string
  lane: string
  at: number
  label: string
  side?: 'left' | 'right'
  tone?: Tone
}
/** Distance across, time down, both true to scale. */
export interface TimePanel extends Base {
  kind: 'time'
  lanes: Lane[]
  /** The time from the top to the bottom; the same on every step of a run. */
  span: number
  /** What the clock shows at the top, for a piece of a longer story; 0 when left out. */
  zero?: number
  unit?: string
  sends: Send[]
  braces?: Brace[]
  moments?: Moment[]
  /** One cable everybody hears: where frames of different senders overlap, the panel hatches a collision by itself. */
  shared?: boolean
  /** A line across: the present moment. Nothing below it has happened, so it is not drawn yet: give all sends at once and move `now`. */
  now?: number
  /** false: no number at that line, for a story in which only the order counts. */
  clock?: false
}

/* ------------------------------------------------- headers, bits, units */

export interface HeaderField {
  id: string
  name: string
  /** Used where the name has no room: "HLEN" for "Header length". */
  short?: string
  bits: number
  value?: string
  /** What stood here before this step: shown beside the new value. */
  was?: string
  tone?: Tone
}
/** A header as the books draw it: `width` bits to a row, fields in order. */
export interface HeaderPanel extends Base {
  kind: 'header'
  layer: Layer
  /** 32 when left out. */
  width?: number
  fields: HeaderField[]
}

export interface Cell {
  /** Give one to a cell that moves or stays while others come and go. */
  id?: string
  v: string
  tone?: Tone
  /** The reader can tap it: it sets this control. */
  tap?: { label: string; set: { key: string; value: string } }
}
export interface BitRow {
  id: string
  name?: string
  cells: Cell[]
  /** Columns this row starts from the left (a division, a window). */
  shift?: number
  /** A line above it: the sum of the rows before. */
  rule?: boolean
}
/** Bits, numbered frames, slots: rows of equal cells under each other, with named ranges. */
export interface BitsPanel extends Base {
  kind: 'bits'
  rows: BitRow[]
  /** A bracket with a name over some columns: "network", "window". `to` is included. */
  ranges?: { id: string; row: string; from: number; to: number; label: string; tone?: Tone; side?: 'over' | 'under' }[]
  /** Small numbers over the columns of the first row. */
  heads?: string[]
  /** Leave a gap after every n cells (octets, nibbles). */
  group?: number
  /** Where the stage is too narrow for a row, break every row after n cells: 16 for an address on a phone. */
  wrap?: number
}

/** Bars on one line of numbers, to scale: blocks on the line of addresses, pieces on the bytes of a datagram, a lease in hours. */
export interface LinePanel extends Base {
  kind: 'line'
  /** The line goes from 0 to here; the same on every step of a run. */
  max: number
  ticks?: { at: number; label: string }[]
  /** Every row is there from the first step, empty until its bars come. */
  rows: { id: string; name: string; bars: Bar[] }[]
  /** A line across all rows: one address, one moment. */
  pointer?: { at: number; label: string }
}
export interface Bar {
  id: string
  from: number
  to: number
  label: string
  /** Stands in where the label has no room; '' for nothing at all. */
  tag?: string
  /** seen: an outline only (the whole, for comparison). gone: dashed (unused, a hole). */
  tone?: Tone
}

/** Units as bars cut into their headers and data, one row for each layer or fragment. */
export interface UnitPanel extends Base {
  kind: 'unit'
  rows: { id: string; name: string; segs: Seg[] }[]
}

export interface TablePanel extends Base {
  kind: 'table'
  cols: string[]
  rows: { id: string; cells: string[]; tone?: Tone; tones?: (Tone | undefined)[]; /** The whole row is the reader's choice. */ tap?: { label: string; set: { key: string; value: string } } }[]
}

/** A stretch of numbers, `to` not included. `out`: outside the window, drawn dashed. */
export interface RulerCell {
  id: string
  from: number
  to: number
  name?: string
  /** seen: on its way, or kept behind a hole. done: acknowledged. bad: lost. now: this step's. */
  tone?: Tone
  out?: boolean
}
/** Data along its own numbers, with windows and edges that slide over it. Write it with `sender()` and `receiver()` of panels/ruler.ts. */
export interface RulerPanel extends Base {
  kind: 'ruler'
  /** The same on every step of a run. */
  from: number
  to: number
  /** Numbers in a cell: 1000 bytes in a segment. The whole range for stretches of uneven length: one row, to scale. */
  step?: number
  /** The numbers come round: 8 for 3 bits. Go on counting (8, 9, …); the ruler writes 0, 1, … */
  mod?: number
  /** false when the cells hold the numbers themselves. */
  numbers?: boolean
  cells: RulerCell[]
  /** Bars over the cells; from = to is a closed window. */
  windows?: { id: string; from: number; to: number; label: string; tone?: Tone }[]
  /** side 'end' keeps the far edge of a window at the end of a row. */
  edges?: { id: string; name: string; at: number; side?: 'start' | 'end'; tone?: Tone }[]
}

/** A state diagram with a marker for each machine in it. */
export interface StatesPanel extends Base {
  kind: 'states'
  /** The id is the name; `short` is used where the names do not fit beside each other. */
  boxes: { id: string; short?: string; at: [col: number, row: number]; tone?: Tone }[]
  /** `bend`: round the boxes in between. */
  arrows: { a: string; b: string; bend?: boolean; tone?: Tone }[]
  /** `name` is one letter; two markers in one state stand side by side. */
  markers: { id: string; name: string; at: string; side?: 'left' | 'right'; tone?: Tone }[]
}

/* ------------------------------------------------------ formula and curve */

/** KaTeX lines. `\now{…}` lights the term this step is about. A line that changes keeps its id. */
export interface FormulaPanel extends Base {
  kind: 'formula'
  lines: {
    id: string
    tex: string
    tone?: Tone
    /** New on this step: the drawing it comes out of, by its full id: "map.n.r1", "time.tt". */
    from?: string
  }[]
}

export interface Axis {
  label: string
  min: number
  max: number
  ticks?: number[]
}
export interface PlotPanel extends Base {
  kind: 'plot'
  x: Axis
  y: Axis
  /** The same length for one unit on both axes, so that a circle is round and an angle is true. */
  square?: boolean
  lines: { id: string; name?: string; points: [number, number][]; tone?: Tone; dash?: boolean }[]
  /** `drag`: the key of a `number` control; the reader pulls the point along x to change it. */
  points?: { id: string; x: number; y: number; label?: string; tone?: Tone; drag?: string }[]
  /** A named line across or down: a threshold, a best value. */
  marks?: { id: string; axis: 'x' | 'y'; at: number; label: string; tone?: Tone }[]
}

/** One stretch of time on a row. */
export interface LaneBar {
  id: string
  row: string
  from: number
  to: number
  /** Written inside when it fits, else `short`, else nothing. */
  name?: string
  short?: string
  tone?: Tone
  /** Hatched: a collision. */
  hatch?: boolean
}
/** Rows of bars over one clock that runs to the right: slots, frames, counters, who holds what. */
export interface LanesPanel extends Base {
  kind: 'lanes'
  rows: { id: string; name: string; tone?: Tone }[]
  bars: LaneBar[]
  /** The time from the left end to the right one; the same on every step of a run. */
  span: number
  unit?: string
  /** Times written under the rows; about five round ones when left out. */
  ticks?: number[]
  /** A bracket with a name over one row. */
  braces?: { id: string; row: string; from: number; to: number; label: string; tone?: Tone }[]
  /** The present moment: what lies to the right of it has not happened and is not drawn. */
  now?: number
}

/** Kinds of another course (../computer/panels/), registered with addPanels(). */
type ComputerPanel = import('../computer/picture.ts').ComputerPanel
/** The Operating Systems figures (../system/panels/). */
type SystemPanel = import('../system/picture.ts').SystemPanel
export type Panel = ComputerPanel | SystemPanel | MapPanel | TimePanel | HeaderPanel | BitsPanel | LinePanel | UnitPanel | RulerPanel | TablePanel | FormulaPanel | PlotPanel | StatesPanel | LanesPanel | SqlPanel | RelPanel
export type PanelKind = Panel['kind']

/** A lesson of the library whose steps are drawn as panels: one list for each frame. */
export interface NetLesson extends Lesson {
  panels: Panel[][]
  /** The reader made this step by tapping in the drawing: the figure goes on from here, it does not start again. */
  at?: number
  /** With `at`: it plays on from there, up to the reader's next choice. */
  on?: boolean
}
export const isNet = (l: Lesson): l is NetLesson => 'panels' in l

/**
 * Writes a run.
 *
 *   const n = net('CRC division')
 *   n.step('Append three zeros', 'The generator has degree 3.', [bits, formula])
 *   return n.done()
 */
export function net(title: string, eyebrow = 'Computer Networks') {
  const m = motion({ id: 'network', eyebrow, title })
  const panels: Panel[][] = []
  return {
    /** The title names the move, `why` gives the reason; `result` is what the step has found. */
    step(name: string, why: string, show: Panel[], o: { result?: string } = {}) {
      m.step(name, why, o)
      panels.push(structuredClone(show))
      return this
    },
    done(): NetLesson {
      return { ...m.done(), panels }
    },
  }
}
