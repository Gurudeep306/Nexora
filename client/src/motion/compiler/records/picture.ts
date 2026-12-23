/*
  Nexora Motion, compiler: activation records. One picture is what is in memory at
  one moment: records stacked with the newest on top, rows inside them, and the
  arrows between them. It holds no pixels; layout.ts places it. Chapters 9 and 10
  write these pictures; the guide is docs/ui/compiler-figures.md.
*/
import type { Lesson } from '../../model.ts'

/** now: the one thing this step is about. seen: looked at on the way. new: written on this step. bad: a mistake. gone: no longer in memory. */
export type Tone = 'now' | 'seen' | 'new' | 'bad' | 'gone'

export interface Row {
  id: string
  name: string
  value: string
  tone?: Tone
}
export interface Rec {
  id: string
  name: string
  /** A few small words at the end of the head: "level 2". */
  note?: string
  tone?: Tone
  rows: Row[]
}
export interface Arrow {
  id: string
  /** A record or a row, by id. */
  from: string
  to: string
  /** Which side of the column it runs on; an arrow between two columns goes straight across. */
  side: 'left' | 'right'
  tone?: Tone
  dash?: boolean
}
export interface Area {
  id: string
  title?: string
  records: Rec[]
}
/** A procedure as its text stands: a box with its names, and the procedures written inside it. */
export interface Box extends Rec {
  kids: Box[]
}
/** A call in an activation tree, with the calls it made. */
export interface Call {
  id: string
  name: string
  tone?: Tone
  kids: Call[]
}
export interface Picture {
  areas: Area[]
  arrows: Arrow[]
  /** What has been printed so far, one entry for each print. */
  out?: string[]
  /** Areas stay side by side on a phone too (few and narrow ones). */
  beside?: boolean
  /** In place of areas: boxes inside boxes (every step of a run, or none). */
  nest?: Box
  /** An activation tree, with the areas beside it (every step of a run, or none; its areas have no arrows). */
  tree?: Call
}

/** A lesson whose steps are drawn as records: one picture for each frame. */
export interface RecordLesson extends Lesson {
  pictures: Picture[]
}
export const isRecords = (l: Lesson): l is RecordLesson => 'pictures' in l
