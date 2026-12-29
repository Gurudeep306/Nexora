/*
  Nexora Motion, network: what a panel's layout gives to the stage. An item has
  a lasting id ("panel.thing"): on the next step it glides to its new place,
  a new one fades in, one that is gone fades out (../between.ts). Layout code
  is pure: numbers in, items out, in px of the stage. No React, no DOM.
*/
import type { Layer, Part, Tone } from '../picture.ts'

export type Pt = [x: number, y: number]

interface Common {
  id: string
  tone?: Tone
  layer?: Layer
  /** The points to pass on the way from the last step's place to this one (a packet on its links). */
  route?: Pt[]
  /** New on this step: the id of the item whose place it starts from. */
  from?: string
  /** Turned by so many degrees about a point of the stage: a disk, an arm. It turns the whole way to the next step's angle.
      `flat`: seen at a slant, how high a circle looks when it is 1 wide. */
  spin?: [degrees: number, x: number, y: number, flat?: number]
  /** Only the part inside this `window` item of the same step is seen. */
  clip?: string
}
export type Item = Common &
  (
    | { k: 'rect'; cls: string; x: number; y: number; w: number; h: number; r?: number }
    /** y is the middle of the line. */
    | { k: 'text'; cls: string; x: number; y: number; t: string; anchor?: 'middle' | 'end'; /** Degrees, about x, y. */ turn?: number }
    /** A hole that shows what is `clip`ped to it. It changes size at an even speed: a clock running down a picture. Not drawn itself. */
    | { k: 'window'; x: number; y: number; w: number; h: number }
    /** M, L, C and Z with absolute numbers, so that it can be moved. The class nt-hatch fills with hatching. */
    | { k: 'path'; cls: string; d: string }
    /** A picture from public/: x, y is its top left corner. */
    | { k: 'img'; cls: string; x: number; y: number; w: number; h: number; href: string }
    /** x, y is its centre. */
    | { k: 'part'; x: number; y: number; part: Part }
    /** x, y is its centre. `drag`: the control it sets, and the line it runs on. */
    | { k: 'point'; x: number; y: number; drag?: { key: string; x0: number; x1: number; min: number; max: number; value: number; label: string } }
    /** Nothing to see: a place the reader can tap, to set a control or to go to a step (0-based). */
    | { k: 'tap'; x: number; y: number; w: number; h: number; label: string; set?: { key: string; value: string }; step?: number; pressed?: boolean }
    /** A live 3D picture of this panel, laid over its flat one once it draws (`Desk.live`). */
    | { k: 'live'; x: number; y: number; w: number; h: number; show: string; data: unknown }
    /** KaTeX in a box; x, y is the top left corner. */
    | { k: 'tex'; x: number; y: number; w: number; h: number; tex: string }
  )

/** A panel placed for a whole run. `need`: the width it wants; more than there is means the picture is too wide. */
export interface Placed {
  h: number
  need: number
  steps: Item[][]
  /** Words that did not fit their box. */
  cut?: string[]
  /** It fits, but only by leaving something out: beside another panel it would rather stand below. */
  tight?: boolean
}
export type Layout<P> = (steps: P[], width: number) => Placed

/** Between things; one scale for all panels. */
export const GAP = 8
const n1 = (v: number) => Math.round(v * 10) / 10
export const line = (...pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join('')
