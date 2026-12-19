import { useEffect, useRef, useState } from 'react'

/**
 * A busy flag for spinners (docs/redesign/01 §11.0 "loading"): turns on only
 * after `delay` ms, so quick work never flashes a spinner, and once on stays on
 * for at least `min` ms, so it never blinks.
 */
export function useDelayedFlag(on: boolean, delay = 150, min = 400): boolean {
  const [shown, setShown] = useState(false)
  const since = useRef(0)
  useEffect(() => {
    if (on && !shown) {
      const id = window.setTimeout(() => {
        since.current = Date.now()
        setShown(true)
      }, delay)
      return () => window.clearTimeout(id)
    }
    if (!on && shown) {
      const left = Math.max(0, min - (Date.now() - since.current))
      const id = window.setTimeout(() => setShown(false), left)
      return () => window.clearTimeout(id)
    }
  }, [on, shown, delay, min])
  return shown
}
