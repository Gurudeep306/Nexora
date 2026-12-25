/*
  Nexora Motion: the scene model.

  A lesson is a list of frames. A frame is a plain, serialisable picture of
  the data at one moment: which blocks exist, what their fields hold, which
  references point where, which named variables point at which block. Nothing
  in a frame says where a block sits on screen: the layout engine places it
  from the structure it belongs to (a list follows its `next` chain, a tree
  its children, an array its slots), so the same lesson fits a phone and a
  wide screen, and movement between frames is worked out, never authored.
*/

import type { PartKind, PartLoad } from './parts.tsx'

/**
 * What a block's colour means. Colour is only ever state (docs/ui/premium.md).
 * Stored tones are the first row; `visited` and `named` came with the Ink
 * figure grammar (docs/redesign/03 §G6). The figure-grammar state names
 * (`current`, `compared`, …; `FigState` in grammar.ts) are accepted wherever a
 * tone is and are stored as their tone when a step is recorded.
 */
export type StoredTone = 'base' | 'active' | 'focus' | 'done' | 'warn' | 'error' | 'muted' | 'cat1' | 'cat2' | 'cat3' | 'visited' | 'named'
export type Tone = StoredTone | 'untouched' | 'current' | 'compared' | 'ghost' | 'group1' | 'group2' | 'group3'

/** A side of a box. */
export type Side = 'left' | 'right' | 'top' | 'bottom'

/** One compartment of a block: a value, or a reference to another block. */
export interface Field {
  key: string
  /** Small caption inside the compartment ("data", "next"). */
  label?: string
  /** Shown value. For a reference field, the id of the block it points at, or null. */
  value: string | number | null
  /** A reference draws an arrow from this compartment to the block it names. */
  ref?: boolean
  /** Records: a reference compartment on the left of the data (a doubly linked list's `prev`). */
  left?: boolean
  tone?: Tone
}

/** record: data + references · cell: one value · circle: a node · bar: a timeline bar · gate: a logic gate · keys: several keys side by side (a B-tree node) · dot: a point on an axis · part: a machine drawn with its insides (parts.tsx) · card: a class or an object (its name, then a row per field, a rule, then a row per method; layout.ts `cardRows`). */
export type Shape = 'record' | 'cell' | 'circle' | 'bar' | 'gate' | 'keys' | 'dot' | 'part' | 'card'

/** Logic gate drawn by a 'gate' block. */
export type GateKind = 'and' | 'or' | 'not' | 'nand' | 'nor' | 'xor' | 'xnor' | 'buf'

export interface Block {
  /** record: narrow reference compartments, for a drawing with tight spacing. */
  narrow?: boolean
  id: string
  /** The structure this block belongs to (layout and grouping). */
  of: string
  shape: Shape
  fields: Field[]
  /** Small mono caption above the block (an address or identifier). */
  caption?: string
  /** Caption under the block (array index, tree height…). */
  under?: string
  tone: Tone
  /** The caption keeps a gap in any arrow that passes behind it (the call stack, where values rise between cards). */
  halo?: boolean
  /** Blocks of a structure share a size per group (a table column, a gate kind). 'valued': a tree node whose `under` is a value to read, drawn clear of the edge it stands on. */
  group?: string
  /** State machines: an accepting state (double ring). */
  ring?: boolean
  /** Circuits: which gate this block draws. */
  gate?: GateKind
  /** Circuits: number of input pins. */
  pins?: number
  /** Arrays drawn as bars: the value's height, 0–1 (sorting). */
  level?: number
  /** Parts: which machine this block draws (server, cache, database…; parts.tsx). */
  part?: PartKind
  /** Parts: its state, drawn as shape and colour (idle, busy, overloaded, failed). */
  load?: PartLoad
  /**
   * Cells: a pixel's own colour ("#rrggbb"), drawn inside the cell. It is the
   * data being taught (a picture kept as numbers), the one colour here that
   * is not a state; the tone still lights the cell's edge.
   */
  paint?: string
}

/** A drawn connection that is not a reference field: tree child, graph edge, chain link. */
export interface Link {
  id: string
  from: string
  to: string
  directed: boolean
  label?: string
  tone: Tone
  /** Circuits: input pin of the target (0-based); the wire runs pin to pin. */
  toPin?: number
  /** A signal: when its tone changes, the wire is redrawn from its source (the change flows). */
  flow?: boolean
  /** Drawn dashed (an optional or implied relation). */
  dashed?: boolean
  /** Traffic moving along it, drawn as dots travelling from `from` to `to`: 1 light, 2 steady, 3 heavy (density is the rate). Still under reduced motion. */
  traffic?: 1 | 2 | 3
  /** UML ends (class diagrams): a hollow triangle at `to` (extends, implements) in place of the arrowhead, a hollow diamond at `from` (the whole that has the part). */
  ends?: { head?: 'triangle'; tail?: 'diamond' }
  /** One smooth curve between two named places on the blocks (a loop's ring sets it). */
  arc?: Arc
}

/**
 * Where a curve leaves and lands, as fractions of each block's box ([1, 0.5]
 * is the middle of its right side), and how it turns: 'h' sets off sideways
 * and lands vertically, 'v' the other way round, a number bulges that many
 * pixels to the right (negative: left; 0: straight).
 */
export interface Arc {
  from: [number, number]
  to: [number, number]
  turn: 'h' | 'v' | number
}

/** A named variable (head, prev, i, lo, mid…) shown as a tag on the block it points at. */
export interface Pointer {
  /** Unique per frame (the identity a tag keeps as it glides). */
  name: string
  /** Text on the tag when it differs from the name (two structures may each have an `i`). */
  label?: string
  to: string | null
  tone: Tone
}

/**
 * scope: the variables of one running function, a box per name with the
 * name above it (Python Tutor's frames; docs/ui/dry-run.md). Blocks are
 * `cell`s whose `caption` is the name and whose `under` says what the value
 * was before this step.
 */
/*
 * loop: a loop as the ring it is. The stations (test, body, update…) are
 * `order`, clockwise from the top; the counter sits in the middle (`centre`);
 * what runs before and after the loop hangs above the ring (`gates`). The
 * arrows are the frame's links.
 */
/*
 * frames: the call stack. `calls` lists the running functions, the first call
 * first; each is a card with its name and a box per variable, the newest on
 * top. The card keeps its place for the whole run, so a call never pushes
 * another one. `objects` are values that live outside the calls (a list, a
 * function with what it captured): a variable that refers to one holds a
 * reference field to its first cell.
 */
export type StructureKind = 'list' | 'array' | 'tree' | 'graph' | 'stack' | 'queue' | 'hash' | 'table' | 'grid' | 'timeline' | 'circuit' | 'axis' | 'venn' | 'sequence' | 'note' | 'free' | 'scope' | 'wire' | 'pipeline' | 'filemap' | 'classes' | 'loop' | 'frames' | 'flow' | 'listing' | 'space' | 'ring'

/** A shaded region over cells of a grid (a K-map group, a DP range). */
export interface Region {
  id: string
  r0: number
  c0: number
  r1: number
  c1: number
  tone: Tone
  label?: string
  /** Sides left open (a piece of a group that wraps round the map's edge). */
  open?: Side[]
}

/** A stretch of signal on its way between two places of a space-time picture (spacetime.ts). Times are in one unit of your choice. */
export interface SpaceSignal {
  id: string
  from: string
  to: string
  /** When its first bit leaves, how long the sender sends (Tt), how long a bit travels (Tp). */
  t0: number
  tt: number
  tp: number
  tone: Tone
  label?: string
  /** Lost on the way: the share of the way it got (0 to 1). */
  lost?: number
}

/** space: distance across, time down, both to scale. */
export interface SpaceData {
  /** The machines along the cable, left to right, each at its distance. */
  places: { name: string; at: number }[]
  /** End-to-end delay between the first place and the last. */
  tp: number
  /** One shared cable: signals that overlap are a collision. Off: a full-duplex link, where they pass each other. */
  shared?: boolean
  signals: SpaceSignal[]
  /** A length of time beside a place ("Tt", "2 Tp"). */
  spans: { id: string; place: string; t0: number; t1: number; label: string; tone: Tone; side?: 'left' | 'right' }[]
  /** A moment, marked across the whole picture; its label is the time when left out. */
  moments: { id: string; t: number; label?: string; tone: Tone }[]
  /** A point at a place and time (the collision is noticed). */
  dots: { id: string; place: string; t: number; tone: Tone }[]
  /** What a machine is doing from a time on ("SYN-SENT"), beside it until its next state. */
  states: { id: string; place: string; t: number; text: string; side?: 'left' | 'right'; /** An event, not a state: it keeps its colour when something follows it. */ event?: Tone }[]
  /** The clock: only what has happened by now is drawn. null: all of it. */
  now: number | null
  /** What one unit of time stands for in the labels, and its name ("µs"). */
  scale?: number
  /** What the clock shows at the top, for a piece of a longer story; 0 when left out. */
  zero?: number
  unit?: string
}

/** ring: stations on a circle and what is on the cable, in turns of the ring (ring.ts). */
export interface RingData {
  stations: string[]
  arcs: { id: string; head: number; len: number; tone: Tone; label?: string }[]
  /** Marks for this many bits round the ring (its latency in bits). */
  bits?: number
  /** Lines of text in the middle. */
  centre?: string[]
}

export interface Structure {
  space?: SpaceData
  ring?: RingData
  id: string
  kind: StructureKind
  /** Shown above the structure ("Stack", "A[ ]"). */
  title?: string
  /** How values that are too long for their box are shown: `fit` (the default) shrinks to 12 px, then trims with an ellipsis; `wrap` breaks them at word boundaries and the box grows, so a label is always whole (teaching labels, translations). */
  textMode?: 'fit' | 'wrap'
  /** In wrap mode, the longest a line may be (px; default WRAP_MAX in layout.ts). Narrower makes a wide table fit a phone: its long values take more lines instead. */
  wrapMax?: number
  /** list: the first block. tree: the root. */
  root?: string | null
  /** array/stack/queue/hash: block ids in slot order (null = empty slot). */
  order?: (string | null)[]
  /** tree: children per block, [left, right] for a binary tree (null keeps the side). */
  children?: Record<string, (string | null)[]>
  /** graph and classes: positions in grid units (columns, rows). Classes: each column is as wide, and each row as tall, as its largest card anywhere in the run, so nothing moves. */
  at?: Record<string, [number, number]>
  /** hash: chain head per bucket index. */
  chains?: (string | null)[]
  /** array: small cells close together (bit strings, an input tape). grid, filemap: low boxes and narrow gaps, for a phone. tree: small nodes close together (a parse tree with 7 leaves on a phone). */
  dense?: boolean
  /** array: one short row with its name beside it, and no room kept for indexes or tags. */
  inline?: boolean
  /** A caption (an address) stands above every cell, so the title keeps clear of it. */
  capped?: boolean
  /** array: each cell as wide as its own text (words of a program), rows close together; for a line without pointers. */
  fitted?: boolean
  /** array: a line of program text. The characters stand close together without frames, and a range is a solid piece cut out of the line (a token). */
  tape?: boolean
  /** array: lines of code, one under the other, each starting at the same edge and without a frame; a range is a lit line. */
  listing?: boolean
  /** array: lay the cells top to bottom (memory, registers). */
  vertical?: boolean
  /** table, tree and dense grid: closer together, for a phone. A tight table or vertical array keeps no room for pointers beside its rows. */
  tight?: boolean
  /** table: column names (headers). */
  columns?: string[]
  /** table: row ids in order; grid: row headers. */
  rows?: string[]
  /** grid: cell block ids per row (null = blank). */
  cells?: (string | null)[][]
  /** grid: column headers. */
  colHeads?: string[]
  /** grid: keep room between cells for arrows in every frame (set by adapters when any frame has them). */
  spaced?: boolean
  /** grid: shaded regions. */
  regions?: Region[]
  /** timeline: bar placement, in time units. */
  spans?: Record<string, { lane: number; start: number; end: number }>
  /** timeline: lane names (one lane for a CPU Gantt chart). */
  lanes?: string[]
  /** timeline: the clock, drawn as a marker. */
  now?: number | null
  /** graph/state machine: the start state (an arrow comes in from nowhere). */
  start?: string
  /** list: each placed record's fixed slot. Records keep their place (memory does not move); `tidy()` re-slots in chain order. */
  slots?: Record<string, number>
  /** tree: several roots (a forest), drawn side by side. Overrides `root`. */
  roots?: string[]
  /** tree: force the binary layout (left/right kept) or the general one. */
  binary?: boolean
  /** tree: each node takes only its own width (small leaves beside a wide keyword), so a tree fits a phone. General layout only. */
  packed?: boolean
  /** tree: colour and label of the edge parent → child, keyed "parent>child". Edges are drawn from `children`. */
  edgeStyle?: Record<string, { tone?: Tone; label?: string }>
  /** array: shaded ranges over cells (a window, the part still to sort); uses r0 = r1 = 0 and c0..c1. */
  ranges?: Region[]
  /** timeline: what one unit of time stands for on the axis (10 = the axis reads 0, 10, 20… for units 0, 1, 2), so a long run stays to scale and readable. */
  scale?: number
  /** timeline: labelled reference marks (a cost meter's n, n log n, n²). */
  ticks?: { label: string; at: number }[]
  /** axis: the number line's range and tick step. Points are 'dot' blocks placed by `at`. */
  axis?: { min: number; max: number; step?: number }
  /** axis: the x of each dot block. */
  pos?: Record<string, number>
  /** axis: shaded intervals over the line ([open, open] ends drawn hollow). */
  intervals?: { id: string; from: number; to: number; label?: string; tone: Tone; open?: [boolean, boolean] }[]
  /** venn: 2 or 3 sets in drawing order, the count or label shown in each region, and shaded regions ("AB" = in A and B only, "-" = outside all). */
  sets?: { id: string; label: string }[]
  regionText?: Record<string, string>
  shade?: { region: string; tone: Tone }[]
  /** sequence: actors (lifelines) and the messages between them, in time units. */
  actors?: string[]
  /**
   * wire: each message is one row (t0 = t1 = its row) with its words on a chip
   * block (`chip`) riding just above the arrow. A blocked message reaches the
   * receiver and stops there with a cross (the chip says why).
   */
  messages?: { id: string; from: string; to: string; t0: number; t1: number; label?: string; tone: Tone; lost?: boolean; chip?: string; blocked?: boolean }[]
  unit?: string
  /** note: text set between structures (an operator between matrices: ×, =, ⇄). */
  text?: string
  /**
   * pipeline: the stages in order are `order`; each request token's place is a
   * stage id, '@wait' (the line before the first stage) or '@out' (answered).
   * A token keeps one lane for its whole life, so it only ever slides along it.
   */
  place?: Record<string, string>
  /**
   * filemap: the layer bands, top to bottom (pages, routes, services, data,
   * shared). Each file's band is its `place` (file block id → layer id); its
   * order inside the band is `order`. Imports are the frame's links.
   */
  layers?: { id: string; label: string }[]
  /** pipeline: the words over the line before the first stage and over the answered requests ("Waiting", "Answered"). */
  ends?: [string, string]
  /** loop: the counter's block, and the blocks for what runs before and after the loop. */
  centre?: string
  /** loop: the counter's name, written at its left. */
  centreName?: string
  gates?: [before: string, after: string]
  /** loop: which pass this is ("pass 2"), written over the ring. */
  pass?: string
  /** loop: what each station does ("test", "body"), written inside the ring beside it. */
  jobs?: Record<string, string>
  /** frames: the calls, the first one first; `gives` is the box of the value being handed back. */
  calls?: { id: string; name: string; vars: string[]; gives?: string; note?: string; refused?: boolean }[]
  /** frames: draw the calls as rooms, each inside the one before it (scopes), with `note` under a room's name. */
  rooms?: boolean
  /** frames: what lives outside the calls, each a row of cells; `far` ones stand in a second column. */
  objects?: { id: string; label: string; cells: string[]; far?: boolean }[]
  /**
   * flow: every arrow the run will ever draw, [from, to, link id], so its room
   * is kept from the first step (flow.ts). `at` holds [column, row]; when the
   * stage is too narrow for the columns, the blocks stand in one column in
   * the order of `order`.
   */
  flow?: [string, string, string][]
  /** listing: where the code is cut: the line a group starts at, and the group's name. */
  cuts?: { before: string; name: string }[]
  /** listing: a few words beside a line (why it is a leader, what changed it). */
  beside?: Record<string, { text: string; tone?: Tone }>
  /** list: records without a slot, shown floating under the row, beside the record they join. */
  float?: Record<string, string | null>
}

export interface Note {
  title: string
  text?: string
  /** 1-based line of the lesson's code to highlight. */
  line?: number
  /** Short status line, e.g. "found at index 3". */
  result?: string
  /** The step's id ("swap", "phase:merge"): a `phase:` id gets a long tick on the Ink scrubber (03 §G3). */
  id?: string
}

export interface Frame {
  structures: Structure[]
  blocks: Record<string, Block>
  links: Record<string, Link>
  pointers: Pointer[]
  vars: Record<string, string>
  note: Note
  /** Tight spacing (a drawing that must stay readable on a phone): no room is kept for tags or captions the run never has. */
  snug?: boolean
}

/** One adjustable input of a lesson (the inputs panel). */
export interface InputSpec {
  key: string
  label: string
  kind: 'numbers' | 'number' | 'text'
  value: string
  /** Plain-language limits shown under the field. */
  hint?: string
}

export interface Lesson {
  id: string
  eyebrow: string
  title: string
  /** One line shown under the stage: how to read the picture. */
  legend?: string
  code?: { lang: string; lines: string[] }
  frames: Frame[]
  inputs?: InputSpec[]
}

/** A lesson that can be rebuilt from new inputs. */
export interface LessonMaker {
  id: string
  eyebrow: string
  title: string
  /** One plain line for the gallery. */
  blurb: string
  inputs?: InputSpec[]
  make: (inputs: Record<string, string>) => Lesson
}

/** Stored tones; cat1–cat3 tell groups apart (K-map groups, sets) where no state applies. The old names stay for one release after the Ink flip (03 §G6). */
export const TONES: StoredTone[] = ['base', 'active', 'focus', 'done', 'warn', 'error', 'muted', 'cat1', 'cat2', 'cat3', 'visited', 'named']

/** The figure-grammar state names, as aliases of stored tones (docs/redesign/03 §G6 table). */
export const TONE_ALIASES: Record<Exclude<Tone, StoredTone>, StoredTone> = {
  untouched: 'base',
  current: 'active',
  compared: 'focus',
  ghost: 'muted',
  group1: 'cat1',
  group2: 'cat2',
  group3: 'cat3',
}

/** The stored tone for any tone or state name. */
export function storedTone(t: Tone): StoredTone {
  return (TONE_ALIASES as Record<string, StoredTone>)[t] ?? (t as StoredTone)
}

/** Parse "5, 2, 9" into numbers; throws a plain-language error. */
export function parseNumbers(text: string, { min = 1, max = 10 } = {}): number[] {
  const parts = text.split(/[\s,]+/).filter(Boolean)
  const nums = parts.map(Number)
  if (nums.some((n) => !Number.isFinite(n))) throw new Error('Use numbers separated by commas.')
  if (nums.length < min) throw new Error(`Give at least ${min} number${min === 1 ? '' : 's'}.`)
  if (nums.length > max) throw new Error(`Give at most ${max} numbers.`)
  return nums
}
