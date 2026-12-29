/* The clock of a lab that goes step by step: it starts by itself on screen, waits off screen, and obeys the reader. */
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'

export interface Steps { at: number; playing: boolean; go: (to: number) => void; toggle: () => void; restart: () => void; own: () => void }

/** `last` is the last step, `ms` the time one step stands. */
export function useSteps(root: RefObject<Element | null>, last: number, ms: number): Steps {
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [touched, setTouched] = useState(false)
  const { seen, on } = useInView(root)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const started = useRef(false)
  const auto = seen && !touched && !quiet && !reduced
  useEffect(() => {
    if (!auto || started.current) return
    started.current = true
    // eslint-disable-next-line react-hooks/set-state-in-effect -- it plays by itself when it comes on screen
    setPlaying(true)
  }, [auto])
  const now = Math.min(at, last)
  const over = now >= last
  useEffect(() => {
    if (!playing || !on || over) return
    const id = setTimeout(() => setAt(now + 1), ms)
    return () => clearTimeout(id)
  }, [playing, on, over, now, ms])
  const own = useCallback(() => setTouched(true), [])
  return {
    at: now,
    playing: playing && !over,
    own,
    go: (to) => { setTouched(true); setPlaying(false); setAt(Math.max(0, Math.min(last, to))) },
    toggle: () => { setTouched(true); if (over) setAt(0); setPlaying(over || !playing) },
    restart: () => { setTouched(true); setAt(0); setPlaying(!reduced) },
  }
}
