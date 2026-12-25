/*
  Nexora Motion, SQL: the two panels of an SQL figure. They stand beside the
  panels of ../network/ and are placed by the same engine, so a view may mix
  them (docs/ui/sql-figures.md). Data only: code.ts and rel.ts give the places.
*/
import type { Tone } from '../network/picture.ts'

interface Base {
  id: string
  title?: string
  /** Stand to the right of the panel before it when there is room. */
  beside?: boolean
}

/** A statement with its colours; a soft light stands behind the part this step is about. */
export interface SqlPanel extends Base {
  kind: 'sql'
  text: string
  /** Stretches of `text`, the end not included. now: this step's. seen: what stands ready. */
  lit?: { from: number; to: number; tone?: Tone }[]
}

export interface RelCol {
  /** The same id on the next step: the column glides there. The name when left out. */
  id?: string
  name: string
  /** May be left out where the stage is too narrow, the last one first. */
  soft?: boolean
  tone?: Tone
}
/** NULL is null; '' is an empty text. */
export type RelCell = string | null | { v: string | null; tone?: Tone; /** New on this step: the cell it comes out of, "table:row:col". */ from?: string }
export interface RelRow {
  id: string
  cells: RelCell[]
  tone?: Tone
  /** What a condition says of this row, at its right end. */
  mark?: 'yes' | 'no' | 'unknown'
  /** Rows next to each other with the same group stand in one frame. */
  group?: string
}
export interface RelTable {
  id: string
  /** Over the table: its name, or what it is. */
  name?: string
  cols: RelCol[]
  rows: RelRow[]
  /** One quiet line under it: "and 28 more rows". */
  more?: string
  tone?: Tone
}
/** Tables, side by side, with lines between rows that belong together. */
export interface RelPanel extends Base {
  kind: 'rel'
  tables: RelTable[]
  /** From a row of one table to a row of another: "table:row". */
  links?: { a: string; b: string; tone?: Tone }[]
}
