/* The shell's breakpoints (docs/redesign/02-shell.md §1.2): phone < 768,
   tablet 768–1023, desktop 1024–1439, wide ≥ 1440. One media listener each. */
import { useSyncExternalStore } from 'react'

export type Viewport = 'phone' | 'tablet' | 'desktop' | 'wide'

const QUERIES: [Viewport, string][] = [
  ['wide', '(min-width: 1440px)'],
  ['desktop', '(min-width: 1024px)'],
  ['tablet', '(min-width: 768px)'],
]

function read(): Viewport {
  if (typeof window === 'undefined' || !window.matchMedia) return 'desktop'
  for (const [name, q] of QUERIES) if (window.matchMedia(q).matches) return name
  return 'phone'
}

function subscribe(cb: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const lists = QUERIES.map(([, q]) => window.matchMedia(q))
  lists.forEach((l) => l.addEventListener('change', cb))
  return () => lists.forEach((l) => l.removeEventListener('change', cb))
}

export function useViewport(): Viewport {
  return useSyncExternalStore(subscribe, read, () => 'desktop')
}

/** A mouse or trackpad (peek is never offered on touch). */
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null
      m?.addEventListener('change', cb)
      return () => m?.removeEventListener('change', cb)
    },
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)').matches : false),
    () => false,
  )
}
