/*
  GATE Practice under Nexora Ink (docs/redesign/04-practice-gate.md §3.3),
  the "Workbench": one question at a time with one way to move.

    ‹ Operating systems · 312 in GATE CSE and IT   Q 14 of 312  ‹ ›   Filters
    ┌ question column (max 760) ───────────────┬ rail 280 ─────────────┐
    │ meta · stem · options · Check            │ This session           │
    │ after Check: verdict, solution, related, │ 9 right · 3 wrong      │
    │ handwritten, videos                      │ Questions 12 ✓ 13 ✕ …  │
    └──────────────────────────────────────────┴────────────────────────┘

  The session bar replaces today's three navigation systems (the page list,
  the numbered chips and the second counter). ← and → move too (the old
  deck's keys). The question itself is QuestionView, restyled under ink.
*/
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { ChevronLeft, ChevronRight } from '@/components/icon/lucide'
import { isTyping } from '@/components/shell/keys/keymap'
import { GATE_ROUTES } from '@/gate/api'
import { QuestionView, type AttemptEvent } from '@/gate/QuestionView'
import { paperLabel, qLabel, type GateQuestion } from '@/gate/types'
import { sessionStats, type SessionEvent } from '@/gate/practice/session'
import type { QProgress } from '@/gate/progress'
import './practice-ink.css'

export interface PracticeInkProps {
  questions: GateQuestion[]
  /** index on this page and the page (25 a page) */
  index: number
  page: number
  pageSize: number
  /** questions in the slice */
  total: number
  /** "Operating systems", "All questions" */
  scope: string
  /** "in GATE CSE and IT" */
  scopeWhere: string
  onIndex: (i: number) => void
  onPage: (p: number, at?: 'first' | 'last') => void
  subjectName: (s: string) => string
  topicName: (s: string, t: string) => string | undefined
  onAttempt: (e: AttemptEvent) => void
  events: SessionEvent[]
  progress: Record<string, QProgress>
  /** the Filters button and the open filter panel */
  filters: ReactNode
  filtersPanel: ReactNode
}

function glyph(p: QProgress | undefined, current: boolean): { mark: string; label: string } {
  if (current) return { mark: '', label: 'current' }
  if (p?.outcome === 'correct') return { mark: '✓', label: 'right' }
  if (p?.outcome === 'wrong') return { mark: '✕', label: 'wrong' }
  if (p?.outcome) return { mark: '◐', label: 'seen' }
  return { mark: '', label: 'not tried' }
}

export function PracticeInk(p: PracticeInkProps) {
  const { questions, index, page, pageSize, total } = p
  const q = questions[Math.min(index, questions.length - 1)]
  const at = (page - 1) * pageSize + Math.min(index, questions.length - 1) + 1
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const hasPrev = at > 1
  const hasNext = at < total
  const go = (d: 1 | -1) => {
    const i = Math.min(index, questions.length - 1) + d
    if (i >= 0 && i < questions.length) p.onIndex(i)
    else if (d === 1 && page < pages) p.onPage(page + 1, 'first')
    else if (d === -1 && page > 1) p.onPage(page - 1, 'last')
  }
  // ← and → move between questions when focus is not in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      if (e.key === 'ArrowRight' && hasNext) go(1)
      else if (e.key === 'ArrowLeft' && hasPrev) go(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const stats = sessionStats(p.events)
  const wrong = stats.answered - stats.correct
  return (
    <div className="gpi">
      <h1 className="sr-only">Practice: {p.scope}</h1>
      <div className="gpi-bar" role="toolbar" aria-label="Practice session">
        <Link to={GATE_ROUTES.pyqs} className="gpi-back" aria-label="Back to past questions">
          <Icon icon={ChevronLeft} size={16} />
        </Link>
        <p className="gpi-scope">
          <span className="gpi-scope-name">{p.scope}</span>
          <span className="gpi-scope-where tnum">
            {' '}
            · {total.toLocaleString('en-IN')} {p.scopeWhere}
          </span>
        </p>
        <span className="gpi-pos tnum" aria-live="polite">
          Q {at.toLocaleString('en-IN')} of {total.toLocaleString('en-IN')}
        </span>
        <span className="gpi-arrows">
          <Button variant="ghost" size="icon-sm" disabled={!hasPrev} onClick={() => go(-1)} aria-label="Previous question">
            <Icon icon={ChevronLeft} size={16} />
          </Button>
          <Button variant="ghost" size="icon-sm" disabled={!hasNext} onClick={() => go(1)} aria-label="Next question">
            <Icon icon={ChevronRight} size={16} />
          </Button>
        </span>
        <span className="gpi-tools">{p.filters}</span>
      </div>
      {p.filtersPanel}
      <div className="gpi-grid">
        <div className="gpi-col">
          {q && (
            <QuestionView
              key={q.id}
              q={q}
              subjectName={p.subjectName(q.subject)}
              topicName={p.topicName(q.subject, q.topic)}
              reportToAssistant
              keyboard
              insights
              mode="practice"
              onAttempt={p.onAttempt}
              onNext={hasNext ? () => go(1) : undefined}
            />
          )}
        </div>
        <aside className="gpi-rail" aria-label="This session">
          <section>
            <h2 className="gpi-h">This session</h2>
            <p className="gpi-line tnum">
              {stats.answered ? `${stats.correct} right · ${wrong} wrong` : 'Nothing answered yet'}
            </p>
            <div className="gpi-track" role="progressbar" aria-label="Position in this slice" aria-valuemin={1} aria-valuemax={total} aria-valuenow={at}>
              <span style={{ transform: `scaleX(${total ? at / total : 0})` }} />
            </div>
          </section>
          <section>
            <h2 className="gpi-h">Questions on this page</h2>
            <ol className="gpi-jump">
              {questions.map((x, i) => {
                const cur = i === Math.min(index, questions.length - 1)
                const g = glyph(p.progress[x.id], cur)
                return (
                  <li key={x.id}>
                    <button type="button" className="gpi-jump-btn tnum" aria-current={cur ? 'step' : undefined} onClick={() => p.onIndex(i)} aria-label={`${((page - 1) * pageSize + i + 1).toLocaleString('en-IN')}: ${paperLabel(x)} ${qLabel(x)}, ${g.label}`} title={`${paperLabel(x)} ${qLabel(x)}`}>
                      <span>{((page - 1) * pageSize + i + 1).toLocaleString('en-IN')}</span>
                      {cur ? <span className="gpi-stop" aria-hidden="true" /> : g.mark && <span className="gpi-mark" aria-hidden="true">{g.mark}</span>}
                    </button>
                  </li>
                )
              })}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  )
}
