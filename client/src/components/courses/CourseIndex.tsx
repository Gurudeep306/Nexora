/*
  CourseIndex — the contents page of the whole library (docs/redesign/03-learn.md
  §C1; premium polish in docs/redesign/polish/research/courses-index.md):
  every subject grouped by stream, as solid cards in a grid. Each card has its
  number, name, what it covers, its size and GATE questions, a small progress
  ring with the share finished and the next lesson; its chapters fold open
  inside the card.

  The whole card is one link (the "stretched link": the title link's ::after
  covers the card), so it is one tab stop; the chapters toggle and the open
  chapter rows sit above it. Keys: j / k move between cards (useRowKeys),
  Enter opens, → / ← show or hide a subject's chapters. Right click: Open,
  Open in new tab, Copy link, Show on the map.
*/
import { SubjectArt, hueFor, type ArtHue } from '@/components/ink/SubjectArt'
import { SUBJECT_ROLES } from './roles'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@/components/sc/context-menu'
import { Icon } from '@/components/icon/Icon'
import { ChevronRight } from '@/components/icon/lucide'
import { IndexRow, ProgressRing, useRowKeys } from '@/components/learn-kit'
import './course-index.css'
import { subjectPage, type CourseTree, type SubjectProgress, type TreeSubject } from '@/components/courses/tree'
import { groupByStream, matchesStatus, nextLesson, pad2, percent, stateOf, subjectCounts, subjectFacts, subjectLine, type StatusFilter } from '@/pages/courses/coursesData'

export interface CourseIndexProps {
  tree: CourseTree
  progress: Record<string, SubjectProgress>
  /** Signed out: no progress, no next lesson; cards show their size only. */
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
      {groups.map(({ stream, subjects: cards }) => (
        <section key={stream.id} className="ci-stream" aria-labelledby={`ci-${stream.id}`}>
          <div className="ci-stream-head">
            <h2 id={`ci-${stream.id}`} className="ci-stream-h">
              {stream.name}
            </h2>
            {stream.line && <p className="ci-stream-line">{stream.line}</p>}
          </div>
          <ol className="ci-grid">
            {cards.map((s) => (
              <SubjectCard key={s.id} n={number.get(s.id) ?? ''} subject={s} progress={progress[s.id]} signedOut={signedOut} hue={hueFor(stream.id)} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

function SubjectCard({ n, subject: s, progress: p, signedOut, hue }: { n: string; subject: TreeSubject; progress?: SubjectProgress; signedOut: boolean; hue: ArtHue }) {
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
  const showRing = !signedOut && !s.soon && counts.total > 0
  return (
    <li className="ci-card" data-state={state} data-open={open || undefined} data-soon={s.soon || undefined}>
      <ContextMenu>
        <ContextMenuTrigger className="ci-card-zone">
          <div className="ci-card-top">
            <SubjectArt id={s.id} hue={hue} size={52} className="ci-art" />
            <span className="ci-n t-num" aria-hidden>
              {n}
            </span>
            {showRing && (
              <ProgressRing value={share} size={44} stroke={4} label={countLabel} className="ci-ring">
                <span className="ci-ring-text">{percent(counts.done, counts.total)}</span>
              </ProgressRing>
            )}
          </div>
          <h3 className="ci-card-title">
            <Link to={to} className="ci-link" data-lk-row-link="" aria-describedby={factsId} onKeyDown={onKey}>
              {s.name}
            </Link>
          </h3>
          <p className="ci-card-line">{SUBJECT_ROLES[s.id]?.line ?? subjectLine(s)}</p>
          <p className="ci-card-facts t-num" id={factsId}>
            <span className="ci-size">{subjectFacts(s)}</span>
            {next && <span className="ci-next">Next: {next.title}</span>}
          </p>
          {SUBJECT_ROLES[s.id]?.see && (
            <p className="ci-card-see">
              {SUBJECT_ROLES[s.id]!.see!.map((x, i) => (
                <span key={x.id}>
                  {i > 0 && ' · '}
                  <Link to={subjectPage(x.id)} className="ci-see-link">
                    {x.name}
                  </Link>{' '}
                  {x.why}
                </span>
              ))}
            </p>
          )}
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
          <span aria-hidden>{open ? 'Hide chapters' : 'Chapters'}</span>
        </button>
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

/** Two stream headings with three card shapes each (§C1 loading state). */
export function CourseIndexSkeleton() {
  return (
    <div className="ci" aria-hidden>
      {[0, 1].map((g) => (
        <section key={g} className="ci-stream">
          <span className="lk-sk ci-sk-h" />
          <ol className="ci-grid">
            {[0, 1, 2].map((i) => (
              <li key={i} className="ci-card" data-skeleton="">
                <span className="lk-sk" style={{ inlineSize: 24, blockSize: 12 }} />
                <span className="lk-sk" style={{ inlineSize: '70%', blockSize: 20 }} />
                <span className="lk-sk" style={{ inlineSize: '90%', blockSize: 12 }} />
                <span className="lk-sk" style={{ inlineSize: '50%', blockSize: 12 }} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
