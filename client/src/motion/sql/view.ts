/*
  Nexora Motion, SQL: what a figure file says (docs/ui/sql-figures.md). A view is
  the View of the compiler figures, so controls, tasks and the player are the same.
*/
import type { Asked } from '../../sql/fill.ts'

export interface SqlFigureSpec {
  kind: 'sql'
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
  /** "file/name": a file in views/, and a view in it. */
  view: string
  /** 'last' rests on the finished picture; the first step when left out. */
  rest?: 'last'
  /** Never shown in a folded example: it may need the width of a whole phone. */
  wide?: boolean
  /** Queries in here are answered by PostgreSQL when the notes are built (../../sql/fill.ts). */
  data?: Asked & Record<string, unknown>
}
