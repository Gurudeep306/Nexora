/*
  The solve timer (lane P-B; docs/redesign/polish/research/practice.md), after
  LeetCode's: off until you start it, then the time beside Run and Submit;
  press it to pause or go on, and Reset clears it. Kept per problem on this
  device, so leaving and coming back keeps the count. It is text that changes
  once a second, so it is still under reduced motion too; screen readers hear
  it only when asked (no live region ticking every second).
*/
import { useEffect, useState } from 'react'
import { Icon } from '@/components/icon/Icon'
import { RotateCcw, Timer } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'

interface State {
  /** Time counted before the current run, in ms. */
  banked: number
  /** When the current run started, or null while paused. */
  since: number | null
}

const KEY = (id: string) => `nexora:solve-timer:${id}`

function read(id: string): State | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY(id)) || 'null')
    return v && typeof v.banked === 'number' ? { banked: v.banked, since: typeof v.since === 'number' ? v.since : null } : null
  } catch {
    return null
  }
}
function write(id: string, s: State | null) {
  try {
    if (s) localStorage.setItem(KEY(id), JSON.stringify(s))
    else localStorage.removeItem(KEY(id))
  } catch {
    /* private mode: the timer still works for this visit */
  }
}

/** "4:07" or "1:02:45". */
export function clock(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = t % 60
  const two = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`
}

export function SolveTimer({ id }: { id: string }) {
  const [state, setState] = useState<State | null>(() => read(id))
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => setState(read(id)), [id])
  useEffect(() => {
    if (!state?.since) return
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [state?.since])
  const save = (s: State | null) => {
    setState(s)
    setNow(Date.now())
    write(id, s)
  }

  if (!state)
    return (
      <Button variant="ghost" size="sm" onClick={() => save({ banked: 0, since: Date.now() })} aria-label="Start a timer for this problem">
        <Icon icon={Timer} size={16} aria-hidden="true" /> Timer
      </Button>
    )
  const ms = state.banked + (state.since ? now - state.since : 0)
  const running = !!state.since
  return (
    <span className="sv-timer" data-running={running || undefined}>
      <Button
        variant="ghost"
        size="sm"
        className="sv-timer-time tnum"
        onClick={() => save(running ? { banked: ms, since: null } : { banked: state.banked, since: Date.now() })}
        aria-label={`Timer ${clock(ms)}${running ? '' : ' paused'}, press to ${running ? 'pause' : 'go on'}`}
      >
        <Icon icon={Timer} size={16} aria-hidden="true" />
        {clock(ms)}
        {!running && <span className="sv-timer-paused"> paused</span>}
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={() => save(null)} aria-label="Reset the timer">
        <Icon icon={RotateCcw} size={16} aria-hidden="true" />
      </Button>
    </span>
  )
}
