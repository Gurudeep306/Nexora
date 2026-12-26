/*
  LessonRail — the reader's left list (docs/redesign/03-learn.md §E2): the
  subject's chapters as ChapterFolds, only the current chapter open, compact
  32px rows with a StateGlyph; the current row has the ink line at its left.
  In the courses made of topics (DSA, languages, AI) the topic being read opens
  into its pages under its row. The current row is kept in
  view by scrolling the rail itself (never the page).
*/
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/icon/Icon'
import { ListChecks } from '@/components/icon/lucide'
import { ChapterFold, StateGlyph, type LearnState } from '@/components/learn-kit'

export interface RailRow {
  to: string
  title: string
  n?: string
  /** Left out for a row that is not a lesson (the question bank). */
  state?: LearnState
  /** The page you are on. */
  current?: boolean
  /** The topic you are in: open, with its pages in `sub`. */
  open?: boolean
  /** On the syllabus, not written yet: named, never a link. */
  soon?: boolean
  sub?: RailRow[]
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
}: {
  head: { title: string; to: string }
  /** "Read progress: 4 of 24 pages" */
  progress?: string
  /** Where fold choices are remembered (the subject id). */
  foldKey: string
  groups: RailGroup[]
}) {
  const box = useRef<HTMLDivElement>(null)
  // Keep the current row in view inside the rail, once per lesson.
  const current = groups.flatMap((g) => g.rows.flatMap((r) => [r, ...(r.sub ?? [])])).find((r) => r.current)?.to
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
        {groups.map((g) => (
          // A chapter that becomes the current one opens (the key), so the lesson you are on is never hidden.
          <ChapterFold key={`${g.id}:${g.current ? 'here' : ''}`} follow subject={`reader:${foldKey}`} id={g.id} n={g.n} title={g.title} done={g.done} total={g.total} current={g.current} writing={g.writing}>
            {g.rows.length > 0 && <RowList rows={g.rows} />}
          </ChapterFold>
        ))}
      </div>
    </div>
  )
}

function RowList({ rows, sub = false }: { rows: RailRow[]; sub?: boolean }) {
  return (
    <ol className="rf-rail-list" data-sub={sub || undefined}>
      {rows.map((r) => (
        <li key={r.to}>
          {r.soon ? (
            <span className="rf-rail-row" data-soon="">
              <span className="rf-rail-gap" />
              {r.n && <span className="rf-rail-n t-num">{r.n}</span>}
              <span className="rf-rail-title">
                {r.title}
                <span className="sr-only">, being written</span>
              </span>
            </span>
          ) : (
            <Link to={r.to} className="rf-rail-row" data-current={r.current || undefined} data-open={r.open || undefined} aria-current={r.current ? 'page' : undefined}>
              {r.state ? <StateGlyph state={r.current && r.state !== 'done' ? 'current' : r.state} /> : <Icon icon={ListChecks} size={16} className="rf-rail-icon" />}
              {r.n && <span className="rf-rail-n t-num">{r.n}</span>}
              <span className="rf-rail-title">{r.title}</span>
            </Link>
          )}
          {r.sub && r.sub.length > 0 && <RowList rows={r.sub} sub />}
        </li>
      ))}
    </ol>
  )
}
