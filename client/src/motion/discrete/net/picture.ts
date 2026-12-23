/*
  Nexora Motion, discrete: a net. One picture is dots joined by lines at one
  moment: a graph, a Hasse diagram, the arrows of a function or a relation, a
  group going round a circle. Positions are in units of the author's own
  choice; layout.ts fits the whole run to the stage. The guide is
  docs/ui/discrete-figures.md. Write one with Net (net.ts), never by hand.
*/
import type { Lesson } from '../../model.ts'

/** now: the one thing this step is about. seen: looked at on the way. on: chosen (in the tree, the matching, the cover). ok, bad: a verdict. gone: taken away or out of play. */
export type NetTone = 'now' | 'seen' | 'on' | 'ok' | 'bad' | 'gone'
/** Which class something is in, where the class is the thing being taught (a colouring, cosets, components). Always say the number or the name in words too. */
export type NetColour = 1 | 2 | 3 | 4 | 5 | 6

export interface NetNode {
  id: string
  at: [x: number, y: number]
  /** What is written in it; the id when left out, a small dot when ''. */
  label?: string
  tone?: NetTone
  colour?: NetColour
  /** A few characters outside it: a degree, a distance, a position. */
  tag?: string
}
export interface NetEdge {
  id: string
  a: string
  b: string
  tone?: NetTone
  colour?: NetColour
  directed?: boolean
  dash?: boolean
  label?: string
  /** Where the label stands along the edge, from a (0) to b (1); the middle when left out. */
  labelAt?: number
  /** How far its middle stands off the straight line, as a share of its length. Two edges between the same dots bend by themselves. */
  bend?: number
}
/** Dots held together by a soft surface: a component, a class, a coset. */
export interface NetGroup {
  id: string
  nodes: string[]
  colour?: NetColour
  tone?: NetTone
}
/** An area between edges (a face of a planar drawing), its corners in order. */
export interface NetFace {
  id: string
  corners: string[]
  colour?: NetColour
  tone?: NetTone
  label?: string
}
export interface NetPicture {
  nodes: NetNode[]
  edges: NetEdge[]
  groups?: NetGroup[]
  faces?: NetFace[]
  /** A ring round one dot that glides to the next one: where the walk is now. */
  ring?: string
}

/** What a task lets the reader tap (Task.tap): dots or edges, chosen or not, or one of `colours` classes. */
export interface NetTap {
  key: string
  picture: NetPicture
  pick: 'nodes' | 'edges'
  colours?: 2 | 3 | 4 | 5 | 6
}
/** What was tapped, as the task's answer: "a>b,c>d", or "a=1,b=2" with classes. Sorted, so equal choices are equal texts. */
export const tapped = (v: string): Map<string, number> => new Map(v.split(',').filter(Boolean).map((x) => [x.split('=')[0], Number(x.split('=')[1] ?? 1)]))
export const tapText = (m: Map<string, number>, classes: boolean) => [...m].map(([k, c]) => (classes ? `${k}=${c}` : k)).sort().join(',')

/** A lesson whose steps are drawn as nets, one for each frame. What the recorder holds (a table, a queue) is drawn under it. */
export interface NetLesson extends Lesson {
  nets: NetPicture[]
}
export const isNet = (l: Lesson): l is NetLesson => 'nets' in l
