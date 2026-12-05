/*
  Mount after the page is idle. Parts of the frame that are not needed to
  draw the page (the ⌘K palette, the AI panel, the voice teacher) load as
  their own chunks once the browser is idle, so the page itself paints and
  answers first. Nothing is removed; it is just not in the way.
*/
import { useCallback, useEffect, useState } from 'react'

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
  cancelIdleCallback?: (id: number) => void
}

export function whenIdle(cb: () => void, timeout = 2000): () => void {
  const w = window as IdleWindow
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout })
    return () => w.cancelIdleCallback?.(id)
  }
  const id = window.setTimeout(cb, 300)
  return () => window.clearTimeout(id)
}

/** True once the browser has been idle (or `timeout` ms passed); `wake()` makes it true at once. */
export function useIdleReady(timeout = 2000): [boolean, () => void] {
  const [ready, setReady] = useState(false)
  useEffect(() => (ready ? undefined : whenIdle(() => setReady(true), timeout)), [ready, timeout])
  const wake = useCallback(() => setReady(true), [])
  return [ready, wake]
}
