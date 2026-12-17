/*
  StateGlyph — the one way to show a lesson's or skill's state
  (docs/redesign/03-learn.md §A2). A 16px Nexora Line glyph, 1.5px stroke:
    ○ not started   ◐ part read   ✓ done   ○ with the stop inside: you are here
  The stop is the only colour, and only for "current" (03 §0.2).
*/
import { cn } from '@/lib/utils'
import { stateLabel, type LearnState } from './logic'

export interface StateGlyphProps {
  state: LearnState
  /** The fact behind the state ("4 of 9 pages read"); read out and shown as a tooltip. */
  fact?: string
  className?: string
}

export function StateGlyph({ state, fact, className }: StateGlyphProps) {
  const label = stateLabel(state, fact)
  return (
    <svg
      className={cn('lk-state', className)}
      data-state={state}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      {state === 'done' ? (
        <path className="lk-state-mark" d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" />
      ) : (
        <circle className="lk-state-ring" cx="8" cy="8" r="6" fill="none" />
      )}
      {state === 'part' && <path className="lk-state-fill" d="M8 2a6 6 0 0 1 0 12z" />}
      {state === 'current' && <circle className="lk-state-stop" cx="8" cy="8" r="3" />}
    </svg>
  )
}
