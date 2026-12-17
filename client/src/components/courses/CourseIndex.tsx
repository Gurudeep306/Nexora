/*
  CourseIndex — the contents page of the whole library under Nexora Ink
  (docs/redesign/03-learn.md §C1): every subject grouped by stream, one
  progress number each (lessons finished / lessons), the next lesson, and its
  chapters one tap away. Rows with hairlines, never cards; ink and the link
  colour only. GATE → Lessons reuses it later with `only` (§C6).

  Keys: j / k move between rows (useRowKeys), Enter opens, → / ← show or hide
  a subject's chapters. Right click: Open, Open in new tab, Copy link, Show on
  the map.
*/
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@/components/sc/context-menu'
import { Icon } from '@/components/icon/Icon'
import { ChevronRight } from '@/components/icon/lucide'
import { IndexRow, useRowKeys } from '@/components/learn-kit'
import './course-index.css'
import { subjectPage, type CourseTree, type SubjectProgress, type TreeSubject } from '@/components/courses/tree'
import { groupByStream, matchesStatus, nextLesson, pad2, stateOf, subjectCounts, subjectFacts, subjectLine, type StatusFilter } from '@/pages/courses/coursesData'

export interface CourseIndexProps {
  tree: CourseTree
  progress: Record<string, SubjectProgress>
  /** Signed out: no progress, no next lesson; rows show their size only. */
  signedOut?: boolean
  status?: StatusFilter
  /** Only these subjects (GATE → Lessons cuts the index to a paper). */
  only?: Set<string>
}

export function CourseIndex({ tree, progress, signedOut = false, status = 'all', only }: CourseIndexProps) {
  const list = useRef<HTMLDivElement>(null)
  useRowKeys(list)
  const subjects = only ? tree.subjects.filter((s) => only.has(s.id)) : tree.subjects
  // Subject numbers run down the whole index in reading order (01 … 66), so a filter never renumbers them.
  const number = new Map(groupByStream(subjects, tree.streams, () => true).flatMap((g) => g.subjects).map((s, i) => [s.id, pad2(i + 1)]))
  const groups = groupByStream(subjects, tree.streams, (s) => signedOut || matchesStatus(stateOf(subjectCounts(s, progress[s.id])), status))
  return (
    <div ref={list} className="ci">
      {groups.map(({ stream, subjects: rows }) => (
        <section key={stream.id} className="ci-stream" aria-labelledby={`ci-${stream.id}`}>
          <h2 id={`ci-${stream.id}`} className="ci-stream-h">
            {stream.name}
          </h2>
          {stream.line && <p className="ci-stream-line">{stream.line}</p>}
          <ol className="lk-index ci-list">
            {rows.map((s) => (
              <SubjectRow key={s.id} n={number.get(s.id) ?? ''} subject={s} progress={progress[s.id]} signedOut={signedOut} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

function SubjectRow({ n, subject: s, progress: p, signedOut }: { n: string; subject: TreeSubject; progress?: SubjectProgress; signedOut: boolean }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const panel = useId()
  const factsId = useId()
  const counts = subjectCounts(s, p)
  const state = signedOut ? 'none' : stateOf(counts)
  const next = signedOut || state === 'done' || s.soon ? null : nextLesson(s, p)
  const to = subjectPage(s.id)
  const share = counts.total > 0 ? counts.done / counts.total : 0
  const countLabel = `${counts.done} of ${counts.total} ${counts.unit} finished`
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' && !open) {
      e.preventDefault()
      setOpen(true)
    } else if (e.key === 'ArrowLeft' && open) {
      e.preventDefault()
      setOpen(false)
    }
  }
  const href = () => new URL(to, window.location.origin).href
  return (
    <li className="lk-row ci-item" data-variant="book" data-state={state} data-open={open || undefined}>
      <div className="ci-head">
        <ContextMenu>
          <ContextMenuTrigger className="lk-row-menu-zone">
            <Link to={to} className="lk-row-link ci-link" data-lk-row-link="" aria-describedby={factsId} onKeyDown={onKey}>
              <span className="lk-row-n t-num" aria-hidden>
                {n}
              </span>
              <span className="lk-row-main">
                <span className="lk-row-title">{s.name}</span>
                <span className="lk-row-line ci-line">{subjectLine(s)}</span>
              </span>
              <span className="ci-facts" id={factsId}>
                <span className="ci-size">{signedOut ? `${counts.total} ${counts.unit}` : subjectFacts(s)}</span>
                {next && <span className="ci-next">Next: {next.title}</span>}
              </span>
              {!signedOut && !s.soon && (
                <span className="ci-count t-num" aria-label={countLabel}>
                  {counts.done} / {counts.total}
                  {counts.unit === 'chapters' && <span className="ci-unit"> chapters</span>}
                </span>
              )}
            </Link>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem onClick={() => navigate(to)}>Open</ContextMenuItem>
            <ContextMenuItem onClick={() => window.open(href(), '_blank', 'noopener')}>Open in new tab</ContextMenuItem>
            <ContextMenuItem onClick={() => void navigator.clipboard?.writeText(href())}>Copy link</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem onClick={() => navigate(`/courses?view=map&focus=${encodeURIComponent(s.id)}`)}>Show on the map</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        {s.chapters.length > 0 && (
          <button
            type="button"
            className="ci-toggle"
            aria-expanded={open}
            aria-controls={panel}
            aria-label={`${open ? 'Hide' : 'Show'} the chapters of ${s.name}`}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon icon={ChevronRight} size={16} className="ci-chev" />
          </button>
        )}
      </div>
      {!signedOut && !s.soon && (
        <span className="ci-rule" aria-hidden>
          <span style={{ inlineSize: `${Math.round(share * 1000) / 10}%` }} />
        </span>
      )}
      {open && (
        <ol id={panel} className="lk-index ci-chapters" aria-label={`Chapters of ${s.name}`}>
          {s.chapters.map((c, i) => {
            const cp = p?.chapters[c.id] ?? 0
            const total = c.lessons.length
            const done = Math.round(cp * total)
            const cstate = signedOut ? 'none' : cp >= 1 ? 'done' : cp > 0 ? 'part' : 'none'
            const first = c.lessons[Math.min(done, Math.max(0, total - 1))]
            return (
              <IndexRow
                key={c.id}
                n={String(i + 1)}
                title={c.title}
                to={first?.href ?? to}
                facts={signedOut || !total ? (total ? `${total} ${total === 1 ? 'lesson' : 'lessons'}` : undefined) : `${done} / ${total}`}
                state={cstate}
                stateFact={signedOut || !total ? undefined : `${done} of ${total} lessons finished`}
              />
            )
          })}
        </ol>
      )}
    </li>
  )
}

/** Six row shapes under two group labels (§C1 loading state). */
export function CourseIndexSkeleton() {
  return (
    <div className="ci" aria-hidden>
      {[0, 1].map((g) => (
        <section key={g} className="ci-stream">
          <span className="lk-sk ci-sk-h" />
          <ol className="lk-index ci-list">
            {[0, 1, 2].map((i) => (
              <li key={i} className="lk-row" data-skeleton="">
                <div className="lk-row-link">
                  <span className="lk-row-n">
                    <span className="lk-sk" style={{ inlineSize: 16, blockSize: 12 }} />
                  </span>
                  <span className="lk-row-main">
                    <span className="lk-sk" style={{ inlineSize: '60%', blockSize: 16 }} />
                    <span className="lk-sk" style={{ inlineSize: '40%', blockSize: 12 }} />
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

