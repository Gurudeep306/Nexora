/*
  Nexora Motion, system: the panel the Operating Systems figures add to those of
  the network and the computer figures. The plan is docs/gate/os/LIVE.md. Panels
  hold data, never pixels. No React here: the notes build loads it in Node.
*/
import { net, type NetLesson, type Tone } from '../network/picture.ts'

export type { NetLesson, Tone }

/** Somewhere a process can be: a queue, the processor, a device, "finished". */
export interface Place {
  id: string
  name: string
  /** How many cards stand side by side; the same through a run. */
  slots: number
  /** cpu: a processor chip under the card. pile: small cards without a bar, for those who are finished. */
  look?: 'cpu' | 'pile'
  /** A few words at the right end of its name line. */
  note?: string
  tone?: Tone
}
/** A process or a thread: the same card in the whole course. */
export interface Job {
  id: string
  name: string
  at: string
  /** 0 is the front, at the right end, next to whatever comes after the place. */
  slot: number
  /** Work it still has, and work it began with: the bar. Left out: no bar. */
  left?: number
  total?: number
  /** Written instead of `left`. */
  v?: string
  /** A small line under the name: "priority 3". */
  sub?: string
  tone?: Tone
}
/** Places with cards that move between them. An arrow runs from each place of a row to the next. */
export interface PlacesPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'places'
  places: Place[]
  /** Which places stand side by side: on the page, and on a phone. The same through a run. */
  wide: string[][]
  narrow: string[][]
  /** Short rows stand under the left end of the long one, not under the right. */
  left?: boolean
  jobs: Job[]
}
export type SystemPanel = PlacesPanel

/** Writes a run: `const s = system('…'); s.step(title, why, [panels]); return s.done()`. */
export const system = (title: string) => net(title, 'Operating Systems')
