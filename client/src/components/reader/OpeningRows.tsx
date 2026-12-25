import type { ReactNode } from 'react'
import './opening-rows.css'

/**
 * The three blocks that open a lesson (docs/teaching/FLOW.md): why the idea
 * exists, the words a beginner needs, and where it is met in the real world.
 * One card of label-and-text rows, the same in DSA lessons and in the notes.
 * The rows are a description list; the layout follows Radix Themes' DataList.
 */
export type OpeningKind = 'why' | 'terms' | 'world'

export const OPENING_LABEL: Record<OpeningKind, string> = {
  why: 'Why it exists',
  terms: 'Words you need',
  world: 'Where you meet it',
}

export function OpeningRows({ kind, rows }: { kind: OpeningKind; rows: { label: ReactNode; text: ReactNode }[] }) {
  return (
    <dl className="op-rows" data-kind={kind}>
      {rows.map((r, i) => (
        <div key={i} className="op-row">
          <dt>{r.label}</dt>
          <dd>{r.text}</dd>
        </div>
      ))}
    </dl>
  )
}
