/*
  EndBlock — the end of every lesson: the checks, the earned finish, next
  (docs/redesign/03-learn.md §A7).

  "Done only when earned" (AGENTS.md): Finish stays disabled, with the reason
  in words, until the lesson is read to the end and enough checks are
  answered. Pressing it is not optimistic: the page sends `completed: true`
  and the server decides; a 409 comes back as `error` and is shown here.

  The earned moment (D20, the only pen moment in learning): when `justEarned`
  turns true, an ink line writes itself across the block and the stop lands at
  its end — once per lesson, never on a revisit (the page passes `justEarned`
  only on the step that earned it).
*/
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { InkLine } from '@/components/ink/InkLine'
import { cn } from '@/lib/utils'
import { finishReason, type FinishFacts } from './logic'

export interface LessonLink {
  title: string
  to: string
  minutes?: number
}

export interface EndBlockProps extends FinishFacts {
  /** The check questions (CheckQuestion parts). */
  children?: ReactNode
  /** Sends completed: true; resolves when the server answers. */
  onFinish?: () => void
  finishing?: boolean
  /** The server's reason after a refused finish (409). */
  error?: string
  /** "14 Dec" — when it was finished. */
  finishedOn?: string
  /** The server just marked it done on this step: draw the line once. */
  justEarned?: boolean
  onReadAgain?: () => void
  onUnmark?: () => void
  next?: LessonLink
  prev?: LessonLink
  /** "Practise this: 6 problems →" */
  practise?: { to: string; count: number }
  /** Answers are queued while offline. */
  offline?: boolean
  className?: string
}

export function EndBlock({
  children,
  onFinish,
  finishing = false,
  error,
  finishedOn,
  justEarned = false,
  onReadAgain,
  onUnmark,
  next,
  prev,
  practise,
  offline = false,
  className,
  ...facts
}: EndBlockProps) {
  const titleId = useId()
  const reasonId = useId()
  const reason = finishReason(facts)
  const need = Math.min(facts.need ?? 5, facts.checks)
  return (
    <section className={cn('lk-end', className)} data-done={facts.done || undefined}>
      <div className="lk-end-rule">{justEarned ? <InkLine write stop="end" /> : facts.done ? <InkLine stop="end" tone="quiet" /> : null}</div>
      {facts.checks > 0 && (
        <div className="lk-end-checks">
          <div className="lk-end-head">
            <h2 id={titleId} className="lk-end-title">
              Check yourself
            </h2>
            <span className="lk-end-count t-num">
              {facts.answered} of {facts.checks} answered
            </span>
          </div>
          {children}
        </div>
      )}
      {facts.checks === 0 && (
        <h2 id={titleId} className="sr-only">
          Finish the lesson
        </h2>
      )}
      <div className="lk-end-finish">
        {facts.done ? (
          <p className="lk-end-done">
            Finished{finishedOn ? ` on ${finishedOn}` : ''}
            {onReadAgain && (
              <>
                {' · '}
                <button type="button" className="lk-link" onClick={onReadAgain}>
                  Read again
                </button>
              </>
            )}
            {onUnmark && (
              <>
                {' · '}
                <button type="button" className="lk-link" onClick={onUnmark}>
                  Mark as not done
                </button>
              </>
            )}
          </p>
        ) : (
          <>
            <p id={reasonId} className="lk-end-reason" aria-live="polite">
              {error ?? reason ?? 'Ready to finish.'}
              {offline && ' Your answers will sync when you are back online.'}
            </p>
            {facts.signedIn && (
              <Button
                variant="primary"
                onClick={reason ? undefined : onFinish}
                disabled={!!reason}
                loading={finishing}
                aria-describedby={reasonId}
                data-need={need}
              >
                Finish lesson
              </Button>
            )}
          </>
        )}
        {practise && practise.count > 0 && (
          <Link to={practise.to} className="lk-link lk-end-practise">
            Practise this: {practise.count} {practise.count === 1 ? 'problem' : 'problems'} →
          </Link>
        )}
      </div>
      {(next || prev) && (
        <nav className="lk-end-nav" aria-label="Lessons">
          {next && (
            <Link to={next.to} className="lk-end-next">
              <span className="lk-end-kind">Next</span>
              <span className="lk-end-next-title">{next.title}</span>
              {next.minutes ? <span className="lk-end-min t-num">{next.minutes} min</span> : null}
              <span aria-hidden>→</span>
            </Link>
          )}
          {prev && (
            <Link to={prev.to} className="lk-end-prev">
              <span className="lk-end-kind">Previous</span> {prev.title}
            </Link>
          )}
        </nav>
      )}
    </section>
  )
}
