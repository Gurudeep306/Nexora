/*
  Nexora Ink motion (docs/redesign/01 §8, D19), for Motion (framer-motion) and
  for code that needs the numbers. It mirrors the CSS tokens in styles/ink.css.
  (The old look's scale stays in lib/motion.ts until the flip.)

  Purpose only: show where something came from, what changed or the next
  step. Enter with ease-out, leave with ease-in and 20–30% shorter, never
  bounce, never scale from 0, and nothing moves under reduced motion.
*/
import { useSyncExternalStore } from 'react'

export const ease = {
  enter: [0.23, 1, 0.32, 1],
  leave: [0.4, 0, 1, 1],
  move: [0.77, 0, 0.175, 1],
  sheet: [0.32, 0.72, 0, 1],
} as const

/** Seconds. */
export const dur = {
  press: 0.11,
  hover: 0.15,
  tooltip: 0.15,
  page: 0.16,
  menu: 0.22,
  menuOut: 0.16,
  dialog: 0.28,
  dialogOut: 0.2,
  sheet: 0.4,
  sheetOut: 0.3,
  reduced: 0.12,
} as const

/** Critically damped: drag, layout and sheets only. */
export const spring = {
  layout: { type: 'spring', visualDuration: 0.3, bounce: 0 },
  release: { type: 'spring', visualDuration: 0.4, bounce: 0 },
} as const

export const enterFrom = { opacity: 0, scale: 0.97 } as const
export const riseFrom = { opacity: 0, y: 6 } as const

const QUERY = '(prefers-reduced-motion: reduce)'

/** The OS asks for less motion, or Appearance → Reduce motion is on (<html data-reduce-motion="on">). */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  if (document.documentElement.dataset.reduceMotion === 'on') return true
  return window.matchMedia?.(QUERY).matches ?? false
}

function subscribe(cb: () => void): () => void {
  const mq = window.matchMedia?.(QUERY)
  mq?.addEventListener('change', cb)
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-reduce-motion'] })
  return () => {
    mq?.removeEventListener('change', cb)
    mo.disconnect()
  }
}

export function useReducedMotionInk(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false)
}
