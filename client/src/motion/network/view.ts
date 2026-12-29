/*
  Nexora Motion, network: what a figure file says (docs/ui/network-figures.md).
  A view is the View of the compiler figures (../compiler/view.ts), so the
  reader's controls, tasks and player are the same in both courses.
*/
export interface NetworkFigure {
  /** 'database' for Databases, 'computer' for Computer Organisation, 'system' for Operating Systems: the same file, other views (../database/, ../computer/, ../system/). */
  kind: 'network' | 'database' | 'computer' | 'system'
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
  /** "file/name": a file in views/, and a view in it. */
  view: string
  /** 'last' rests on the finished picture; the first step when left out. */
  rest?: 'last'
  /** Never shown in a folded example: it may need the width of a whole phone. */
  wide?: boolean
  data?: Record<string, unknown>
  acts?: undefined
}
/** A big scene: figures played one after another. */
export interface NetworkScene {
  kind: 'network' | 'database' | 'computer' | 'system'
  title: string
  hint?: string
  /** File names of figures in the same machines/ folder. */
  acts: string[]
  /** Those figures: the notes build and /viz-lab put them here. */
  scenes?: NetworkFigure[]
  view?: undefined
}
export type NetworkSpec = NetworkFigure | NetworkScene
export const isScene = (s: NetworkSpec): s is NetworkScene => Array.isArray(s.acts)
