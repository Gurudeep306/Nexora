/*
  TimeLeft — how much of the lesson is left, the Kindle way
  (docs/redesign/03-learn.md §E15): "8 min left in this lesson". A tap (or
  `t`, registered by the reader) cycles to "Page 3 of 24" / "Section 4 of 9"
  and "52% read". The choice is remembered (`nx.reader.timeleft`) and never
  changes by itself. No live announcements: the reader's top line carries the
  progress bar for screen readers.

  Minutes come from minutesLeft() in logic.ts: words left at the member's own
  pace (recordSession / readingPace), plus time for figures and checks.
*/
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { timeLeftText, type TimeLeftFacts, type TimeLeftMode } from './logic'
import { cycleTimeLeft, readTimeLeftMode } from './store'

export function TimeLeft({ facts, className }: { facts: TimeLeftFacts; className?: string }) {
  const [mode, setMode] = useState<TimeLeftMode>(readTimeLeftMode)
  // keep in step when `t` changes it elsewhere
  useStoredMode(setMode)
  const text = timeLeftText(mode === 'place' && !facts.place ? 'time' : mode, facts)
  return (
    <button type="button" className={cn('lk-timeleft t-num', className)} aria-live="off" title="Change what this shows (t)" onClick={() => setMode(cycleTimeLeft(!!facts.place))}>
      {text}
    </button>
  )
}

function useStoredMode(set: (m: TimeLeftMode) => void) {
  useEffect(() => {
    const on = () => set(readTimeLeftMode())
    window.addEventListener('nx-timeleft', on)
    return () => window.removeEventListener('nx-timeleft', on)
  }, [set])
}
