/*
  Nexora Motion, matching: what one step puts on the stage. A picture is a few
  optional parts, always stacked in this order: rule cards, arcs over the
  string, the string, arcs under it, part names, the counter's walk; or a
  number line, a tree, a grid. A stack stands beside them. layout.ts places
  the parts; nobody writes a coordinate.
*/
import type { Lesson } from '../model.ts'

/** quiet: context · now: this step's one accent · ink: found, standing out · bad / ok: a verdict. */
export type Tone = 'quiet' | 'now' | 'ink' | 'bad' | 'ok'

export interface Cell {
  id: string
  ch: string
  /** read: already behind the head · now: this step · ink: the ones that matter · extra: added, not part of the input. */
  tone?: 'read' | 'now' | 'ink' | 'extra' | 'bad'
}

export interface Arc {
  /** Cell positions, or values on the number line. */
  from: number
  to: number
  tone?: Tone
  label?: string
}

export interface Part {
  from: number
  to: number
  text: string
  tone?: Tone
}

export interface Card {
  id: string
  title?: string
  lines: string[]
  /** 0 is the top row. */
  row: number
  tone?: Tone
  /** Cards this one is made from; a line joins them. */
  uses?: string[]
}

export interface Picture {
  cards?: Card[]
  over?: Arc[]
  cells?: Cell[]
  under?: Arc[]
  parts?: Part[]
  /** The counter after 0, 1, 2 … symbols, and the piece being drawn now. */
  walk?: { heights: number[]; from?: number; tone?: Tone }
  stack?: { items: string[]; tone?: Tone; name?: string; hot?: number }
  line?: { max: number; dots: number[]; over?: Arc[]; under?: Arc[]; hot?: number[] }
  /** S on top, `depth` copies of R under it; the string underneath is `yield`. */
  tree?: { yield: string[]; depth: number; tone?: 'path' | 'cut'; fresh?: number }
  grid?: { size: number; at: (i: number, j: number) => 'none' | 'one' | 'two' | 'both' | 'result' | 'gone' | 'hop' | 'miss' }
}

export interface MatchFrame {
  title: string
  text?: string
  result?: string
  pic: Picture
  /** The final word, green or red. */
  stamp?: { ok: boolean; text: string }
}

export const asLesson = (title: string, frames: MatchFrame[]): Lesson => ({
  id: title,
  eyebrow: '',
  title,
  frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: f.text, result: f.result } })),
})
