/*
  When a figure starts by itself (owner, 2026-12-23: an animation that comes on
  screen runs automatically, at 1× unless the reader picked another speed).
  One rule for every player: the Figure shell, the notes player, the DSA
  player and the GATE solution walkthrough.

    seen  enough of the drawing is on screen to follow it. Stays true until
          the drawing has left the screen completely, so a small scroll never
          stops and restarts a figure.
    on    any part of the drawing is on screen.

  A player starts when `seen` turns true, waits while it is off screen, and
  never starts itself again once the reader has used its controls.
*/
import { useEffect, useState, type RefObject } from 'react'

/** Enough to follow: 40% of the drawing, or, for one taller than the window, half the window. */
export function enoughInView(visible: number, height: number, windowHeight: number): boolean {
  return visible > 0 && visible >= Math.min(height * 0.4, windowHeight * 0.5)
}

const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20)

export function useInView(ref: RefObject<Element | null>): { seen: boolean; on: boolean } {
  const [state, setState] = useState({ seen: false, on: false })
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1]
        const on = e.isIntersecting
        const enough = on && enoughInView(e.intersectionRect.height, e.boundingClientRect.height, window.innerHeight)
        setState((s) => {
          const seen = on && (s.seen || enough)
          return s.seen === seen && s.on === on ? s : { seen, on }
        })
      },
      { threshold: THRESHOLDS },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return state
}
