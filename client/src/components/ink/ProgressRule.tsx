/*
  ProgressRule — how far along you are, as a line of ink that ends where you
  are (docs/redesign/01 §9.4, §11.31).

    <ProgressRule value={12} max={40} unit="lessons" />    "12 of 40", the stop at 30%
    <ProgressRule value={40} max={40} />                     "Done"
    <ProgressRule indeterminate label="Uploading" />         a short segment slides; "Working…" when still
    <ProgressRule size="read" value={0.42} max={1} />        the reader's rule: no label, full column width
    <ProgressRule size="read" value={1} max={1} write />     the lesson-earned moment (01 §9.6, moment 3)

  The fill grows with transform: scaleX and the stop moves with translateX
  (300ms --ease-enter); nothing moves under reduced motion.
*/
import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { Stop } from './Stop'
import { progressShare, progressText } from './progress'

export { progressShare } from './progress'

export interface ProgressRuleProps {
  value?: number
  max?: number
  /** Unit for screen readers: "12 of 40 lessons". */
  unit?: string
  /** Accessible name of the bar (for example "Lesson progress"). */
  label?: string
  /** Replaces the visible "12 of 40" text. */
  valueText?: string
  indeterminate?: boolean
  size?: 'ui' | 'read'
  /** The lesson-earned moment: the last segment writes itself (600ms), then the stop lands. */
  write?: boolean
  className?: string
}

export function ProgressRule({
  value = 0,
  max = 100,
  unit,
  label,
  valueText,
  indeterminate = false,
  size = 'ui',
  write = false,
  className,
}: ProgressRuleProps) {
  const share = progressShare(value, max)
  const t = progressText(value, max, unit, indeterminate)
  const done = t.done
  const started = !indeterminate && share > 0
  const text = valueText ?? t.label
  const ariaText = t.aria
  return (
    <div
      className={cn('ink-progress', className)}
      data-size={size}
      data-state={indeterminate ? 'indeterminate' : done ? 'done' : started ? 'progress' : 'empty'}
      data-write={write || undefined}
      style={{ '--p': share } as CSSProperties}
    >
      <div
        className="ink-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        aria-valuetext={ariaText}
      >
        {indeterminate ? (
          <span className="ink-progress-seg" />
        ) : (
          <>
            <span className="ink-progress-fill" />
            {started && (
              <span className="ink-progress-head">
                <Stop />
              </span>
            )}
          </>
        )}
      </div>
      {size === 'ui' && (
        <span className="ink-progress-label t-num" aria-live={done ? 'polite' : undefined}>
          {indeterminate ? <span className="ink-progress-working">Working…</span> : text}
        </span>
      )}
    </div>
  )
}
