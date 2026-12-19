/*
  Inner scrollers (a chat list, the reader's rails, a long table) keep their own
  place across Back and Forward (docs/redesign/02-shell.md §21.4), like the
  window does with <ScrollRestoration>. Positions are kept per history entry
  (`location.key`) in sessionStorage.

    const ref = useRef<HTMLDivElement>(null)
    useScrollMemory(ref, 'chat-list')
*/
import { useLayoutEffect, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'

const PREFIX = 'nexora:scroll:'

/** The storage key for one scroller on one history entry. */
export function scrollMemoryKey(id: string, locationKey: string): string {
  return `${PREFIX}${id}:${locationKey}`
}

export function useScrollMemory(ref: RefObject<HTMLElement | null>, id: string): void {
  const { key } = useLocation()
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const storeKey = scrollMemoryKey(id, key)
    try {
      const saved = Number(sessionStorage.getItem(storeKey))
      if (Number.isFinite(saved) && saved > 0) el.scrollTop = saved
    } catch {
      /* storage blocked */
    }
    return () => {
      try {
        sessionStorage.setItem(storeKey, String(Math.round(el.scrollTop)))
      } catch {
        /* storage full or blocked */
      }
    }
  }, [ref, id, key])
}
