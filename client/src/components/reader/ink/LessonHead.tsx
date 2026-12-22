/*
  LessonHead — the lesson's title block (docs/redesign/03-learn.md §E3):
  a crumb (and the page stepper for DSA), the title in the reading face, a
  standfirst, the meta line (counts computed from the lesson, never typed),
  the difficulty meter, the "Before this" line and the tool row.
*/
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { difficultyBars, metaParts } from './readerLogic'

export function DifficultyMeter({ level }: { level: number }) {
  const { bars, word } = difficultyBars(level)
  return (
    <span className="rf-diff">
      <span className="rf-diff-bars" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} data-on={i <= bars || undefined} />
        ))}
      </span>
      {word.toLowerCase()}
    </span>
  )
}

export function LessonHead({
  crumb,
  stepper,
  title,
  standfirst,
  meta,
  difficulty,
  before,
  tools,
  notes,
  compact,
}: {
  crumb: ReactNode
  stepper?: ReactNode
  title: string
  standfirst?: string
  meta: Parameters<typeof metaParts>[0]
  /** 1–5 (notes) or undefined. */
  difficulty?: number
  before?: { to: string; title: string }[]
  tools?: ReactNode
  /** Quiet one-line notes under the head (language fallback, staleness). */
  notes?: ReactNode
  /** The figure under the head belongs on the first screen: the tools share the meta line and there is no rule under it. */
  compact?: boolean
}) {
  const parts = metaParts(meta)
  return (
    <header className="rf-head" data-compact={compact || undefined}>
      <div className="rf-head-top">
        <p className="rf-crumb">{crumb}</p>
        {stepper}
      </div>
      <h1 className="rf-title">{title}</h1>
      {standfirst && <p className="rf-standfirst">{standfirst}</p>}
      <p className="rf-meta t-num">
        {parts.map((p, i) => (
          <span key={p} className="rf-meta-part">
            {i > 0 && <span className="rf-meta-dot" aria-hidden="true">·</span>}
            {p}
          </span>
        ))}
        {difficulty != null && (
          <span className="rf-meta-part">
            <span className="rf-meta-dot" aria-hidden="true">·</span>
            <DifficultyMeter level={difficulty} />
          </span>
        )}
      </p>
      {before && before.length > 0 && (
        <p className="rf-before">
          Before this:{' '}
          {before.map((b, i) => (
            <span key={b.to}>
              {i > 0 && ', '}
              <Link to={b.to}>{b.title}</Link>
            </span>
          ))}
        </p>
      )}
      {tools}
      {notes}
    </header>
  )
}
