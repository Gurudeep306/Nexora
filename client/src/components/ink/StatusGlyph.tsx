/*
  Nexora Ink status glyph (docs/redesign/04-practice-gate.md §1.5): solved is a
  filled circle with a check; tried is a circle with a cross and a 6px error
  dot; seen (passed the examples) is a half-filled circle; untouched draws
  nothing. Each is role="img" with its word, so colour is never the signal.
*/
import { STATUS_WORD, type Status } from '@/pages/problems/problemsLogic'
import { cn } from '@/lib/utils'
import './practice.css'

export function StatusGlyph({ status, today, className }: { status: Status; today?: boolean; className?: string }) {
  // The day's pinned row says "Today" (04 §1.5); its status is still read out.
  if (today)
    return (
      <span className={cn('ipr-today', className)}>
        Today{status !== 'none' && <span className="sr-only">, {STATUS_WORD[status].toLowerCase()}</span>}
      </span>
    )
  if (status === 'none') return <span className="sr-only">{STATUS_WORD.none}</span>
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" role="img" aria-label={STATUS_WORD[status]} className={cn('ipr-glyph', `is-${status}`, className)}>
      <title>{STATUS_WORD[status]}</title>
      {status === 'solved' && (
        <>
          <circle cx="8" cy="8" r="7" className="ipr-g-fill" />
          <path d="M4.8 8.2 7 10.3l4.2-4.6" className="ipr-g-paper" />
        </>
      )}
      {status === 'seen' && (
        <>
          <circle cx="8" cy="8" r="6.25" className="ipr-g-line" />
          <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5Z" className="ipr-g-half" />
        </>
      )}
      {status === 'tried' && (
        <>
          <circle cx="8" cy="8" r="6.25" className="ipr-g-line" />
          <path d="m5.8 5.8 4.4 4.4m0-4.4-4.4 4.4" className="ipr-g-line" />
          <circle cx="13" cy="3" r="3" className="ipr-g-err" />
        </>
      )}
    </svg>
  )
}
