/*
  LessonRail — the reader's left list (docs/redesign/03-learn.md §E2): the
  subject's chapters as ChapterFolds, only the current chapter open, compact
  32px rows with a StateGlyph; the current row has the ink line at its left.
  For a DSA lesson the rows are the lesson's pages. The current row is kept in
  view by scrolling the rail itself (never the page).
*/
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChapterFold, StateGlyph, type LearnState } from '@/components/learn-kit'

export interface RailRow {
  to: string
  title: string
  n?: string
  state: LearnState
  current?: boolean
}
export interface RailGroup {
  id: string
  n?: string
  title: string
  done: number
  total: number
  current?: boolean
  writing?: boolean
  rows: RailRow[]
}

export function LessonRail({
  head,
  progress,
  foldKey,
  groups,
  rows,
  extra,
}: {
  head: { title: string; to: string }
  /** "Read progress: 4 of 24 pages" */
  progress?: string
  /** Where fold choices are remembered (the subject id). */
  foldKey: string
  groups?: RailGroup[]
  /** A flat list (a DSA lesson's pages). */
  rows?: RailRow[]
  /** Rows after the list (the question bank). */
  extra?: RailRow[]
}) {
  const box = useRef<HTMLDivElement>(null)
  // Keep the current row in view inside the rail, once per lesson.
  const current = [...(rows ?? []), ...(groups ?? []).flatMap((g) => g.rows)].find((r) => r.current)?.to
  useLayoutEffect(() => {
    const el = box.current
    const row = el?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!el || !row) return
    const top = row.offsetTop - el.offsetTop
    if (top < el.scrollTop || top > el.scrollTop + el.clientHeight - 48) el.scrollTop = Math.max(0, top - el.clientHeight / 3)
  }, [current])

  return (
    <div className="rf-railbox">
      <div className="rf-rail-head">
        <Link to={head.to} className="rf-rail-subject">
          {head.title}
        </Link>
        {progress && <p className="rf-rail-progress t-num">{progress}</p>}
      </div>
      <div ref={box} className="rf-rail-scroll">
        {rows && <RowList rows={rows} />}
        {groups?.map((g) => (
          <ChapterFold key={g.id} subject={`reader:${foldKey}`} id={g.id} n={g.n} title={g.title} done={g.done} total={g.total} current={g.current} writing={g.writing}>
            {g.rows.length > 0 && <RowList rows={g.rows} />}
          </ChapterFold>
        ))}
        {extra && extra.length > 0 && (
          <div className="rf-rail-extra">
            <RowList rows={extra} />
          </div>
        )}
      </div>
    </div>
  )
}

function RowList({ rows }: { rows: RailRow[] }) {
  return (
    <ol className="rf-rail-list">
      {rows.map((r) => (
        <li key={r.to}>
          <Link to={r.to} className="rf-rail-row" data-current={r.current || undefined} aria-current={r.current ? 'page' : undefined}>
            <StateGlyph state={r.current && r.state !== 'done' ? 'current' : r.state} />
            {r.n && <span className="rf-rail-n t-num">{r.n}</span>}
            <span className="rf-rail-title">{r.title}</span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
