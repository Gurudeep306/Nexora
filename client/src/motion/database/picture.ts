/*
  Nexora Motion, database: the panels that only the Databases course has. A
  figure is a list of panels for each step, as in ../network/picture.ts, whose
  panels (map, table, formula, plot, line, lanes, bits, …) work here too. The
  guide is docs/ui/database-figures.md. No React here: the notes build loads it.

  Ids carry the movement: the same id on the next step glides to its new place,
  a new id fades in, or comes out of the thing named in `from`.
*/
import { motion } from '../record.ts'
import type { NetLesson, Panel, Tone } from '../network/picture.ts'

export type { Tone } from '../network/picture.ts'

interface Base {
  id: string
  title?: string
  /** Stand to the right of the panel before it when there is room (640 px and more). */
  beside?: boolean
}

/* -------------------------------------------------- relations with rows */

/** A value of a table; null is drawn as a quiet NULL. */
export type Value = string | number | null
export interface Column {
  name: string
  /** key: underlined. foreign: dotted underline. */
  mark?: 'key' | 'foreign'
  tone?: Tone
}
export interface Row {
  id: string
  cells: Value[]
  tone?: Tone
  /** One tone for each cell, over the tone of the row. */
  tones?: (Tone | undefined)[]
  /**
   * New on this step: the row or rows it comes out of, "table.row". Each cell
   * flies from the cell of the same column name, in the first row that has it.
   */
  from?: string | string[]
}
export interface Relation {
  id: string
  /** Shown above it; the expression that made it, for a result. */
  name?: string
  cols: (string | Column)[]
  rows: Row[]
  tone?: Tone
}
/** Tables with rows that move from one to another; a foreign key or an index entry points at a row. */
export interface RelationsPanel extends Base {
  kind: 'relations'
  tables: Relation[]
  /** From a cell or row ("student.r1.dept_id" by column name, "student.r1") to a row ("department.r2"). */
  arrows?: { id: string; from: string; to: string; tone?: Tone }[]
}

/* ------------------------------------------------------------ ER diagram */

/**
 * entity, weak: a rectangle, double for weak. rel, idrel: a diamond, double for the identifying one.
 * attr, key, partial, multi, derived: an oval; the name underlined, underlined with dashes, a double oval, a dashed oval.
 * isa: the triangle.
 */
export type ErPart = 'entity' | 'weak' | 'rel' | 'idrel' | 'attr' | 'key' | 'partial' | 'multi' | 'derived' | 'isa'
export interface ErNode {
  id: string
  part: ErPart
  name: string
  /** Column and row; halves are allowed. */
  at: [col: number, row: number]
  /** Its place on a stage too narrow for `at`. Without any, columns and rows change places. */
  small?: [col: number, row: number]
  tone?: Tone
  /** New on this step: the node it comes out of. */
  from?: string
}
export interface ErLink {
  a: string
  b: string
  /** The cardinality, written at a's end: "1", "N", "(0, N)". */
  label?: string
  /** Total participation of a: a double line. */
  total?: boolean
  tone?: Tone
}
export interface ErPanel extends Base {
  kind: 'er'
  nodes: ErNode[]
  links: ErLink[]
}

/* --------------------------------------------- B-trees and B+ trees */

export interface Key {
  /** Its value when left out; give one where a value stands twice (B+ trees). */
  id?: string
  v: string | number
  tone?: Tone
  /** New on this step: the key it was copied from. */
  from?: string
}
export interface TreeNode {
  id: string
  keys: Key[]
  children?: string[]
  /** The next leaf of a B+ tree. */
  next?: string
  tone?: Tone
  /** A word under it: "full", "too few". */
  note?: string
}
/** A search tree with several keys in a node, as wide as its `slots`. */
export interface KeysPanel extends Base {
  kind: 'keys'
  root: string
  nodes: TreeNode[]
  /** The most keys a node may hold: empty places are drawn. */
  slots: number
  /** Arrows that were just followed: "parent>child", "leaf>leaf". */
  path?: string[]
}

/* ------------------------------------------------ operator trees */

export interface PlanNode {
  id: string
  /** "σ cgpa > 8", "⋈ dept_id", "student". */
  label: string
  /** What comes out of it: "3 rows", "200 blocks". */
  note?: string
  children?: string[]
  tone?: Tone
  /** How much flows out of it, 1 to 4: the line to the operator above it gets thicker. */
  flow?: 1 | 2 | 3 | 4
}
/** An expression or a plan, rows flowing upwards. */
export interface PlanPanel extends Base {
  kind: 'plan'
  root: string
  nodes: PlanNode[]
}

/* ------------------------------------------------------------ graphs */

/** Transactions that precede or wait for each other; attributes and what they determine. */
export interface GraphPanel extends Base {
  kind: 'graph'
  /** On a ring in this order, or `at` a column and row. */
  nodes: { id: string; name?: string; at?: [col: number, row: number]; tone?: Tone }[]
  edges: { a: string; b: string; label?: string; tone?: Tone }[]
}

/* --------------------------------------------------------- schedules */

export interface Op {
  id: string
  /** The transaction it belongs to. */
  t: string
  /** "R(X)", "W(X)", "lock-S(X)", "commit". */
  text: string
  tone?: Tone
}
/** One column for each transaction, time running down. Operations that change places glide. */
export interface SchedulePanel extends Base {
  kind: 'schedule'
  ts: { id: string; name?: string; tone?: Tone }[]
  ops: Op[]
  /** Arrows between two operations: a conflict, who read from whom. */
  arrows?: { a: string; b: string; tone?: Tone }[]
}

/* ------------------------------------------------- pages and frames */

export interface Page {
  id: string
  /** "Block 1", "P7". */
  name?: string
  cells: { id: string; v: Value; tone?: Tone; from?: string }[]
  tone?: Tone
  note?: string
  /** New on this step: the page it was copied from, "place.page". */
  from?: string
}
/** Blocks on a disk, frames of a buffer, buckets, runs: pages of equal size with records in them. */
export interface PagesPanel extends Base {
  kind: 'pages'
  /** Cells that fit in a page: the free ones are drawn. */
  size: number
  places: {
    id: string
    name: string
    /** This many frames are drawn, also when empty. */
    frames?: number
    pages: Page[]
  }[]
}

/* -------------------------------------------- functional dependencies */

/** The attributes of a table side by side, and each dependency as an arrow under them. */
export interface FdsPanel extends Base {
  kind: 'fds'
  attrs: { id: string; name?: string; tone?: Tone }[]
  fds: { id: string; left: string[]; right: string[]; tone?: Tone }[]
  /** Named brackets over some attributes: "key", "R1". */
  groups?: { id: string; name: string; attrs: string[]; tone?: Tone }[]
}

/* ------------------------------------------------- fields of pairs */

export interface GridAxis {
  name: string
  /** How many columns or rows. */
  n: number
  /** Numbers at the lines between them: 0 is the first line, n the last. Halves stand in the middle of a cell. */
  ticks?: { at: number; label: string }[]
}
/** All pairs of two lists as a field, with rectangles painted on it: shares of rows, blocks against blocks, bars. */
export interface GridPanel extends Base {
  kind: 'grid'
  cols: GridAxis
  rows: GridAxis
  /** `to` is not included. Drawn in this order. `tag` stands in where the label has no room; '' for nothing. `from`: the area it grows out of. */
  areas: { id: string; c: [from: number, to: number]; r: [from: number, to: number]; tone?: Tone; label?: string; tag?: string; from?: string }[]
}

/** Machines and keys at positions on a circle, clockwise: consistent hashing. */
export interface RingPanel extends Base {
  kind: 'ring'
  max: number
  machines: { id: string; name: string; at: number; tone?: Tone }[]
  keys: { id: string; name: string; at: number; tone?: Tone }[]
  /** The stretch from one position clockwise to another. */
  arcs?: { id: string; from: number; to: number; tone?: Tone }[]
}

/** A cube of numbers: columns, rows, and a slab for each value of the third dimension, the first one in front. */
export interface CubePanel extends Base {
  kind: 'cube'
  cols: { name: string; values: string[] }
  rows: { name: string; values: string[] }
  slabs: { id: string; name: string; cells: (string | number)[][]; tones?: (Tone | undefined)[][]; tone?: Tone; /** Drawn out to the front. */ out?: boolean }[]
}

export type DbPanel = RelationsPanel | ErPanel | KeysPanel | PlanPanel | GraphPanel | SchedulePanel | PagesPanel | FdsPanel | GridPanel | RingPanel | CubePanel
export type AnyPanel = DbPanel | Panel

/**
 * Writes a run.
 *
 *   const d = db('The closure of AB')
 *   d.step('Start with AB itself', 'Every attribute determines itself.', [fds])
 *   return d.done()
 */
export function db(title: string) {
  const m = motion({ id: 'database', eyebrow: 'Databases', title })
  const panels: Panel[][] = []
  return {
    /** The title names the move, `why` gives the reason; `result` is what the step has found. */
    step(name: string, why: string, show: AnyPanel[], o: { result?: string } = {}) {
      m.step(name, why, o)
      // The stage draws any kind that is registered (panels/register.ts).
      panels.push(structuredClone(show) as Panel[])
      return this
    },
    done(): NetLesson {
      return { ...m.done(), panels }
    },
  }
}
