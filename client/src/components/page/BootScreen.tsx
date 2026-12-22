/*
  The opening screen, drawn by the app: exactly what index.html already shows
  while the app downloads (its styles live there), carried on from the same
  moment, so one unbroken screen lasts until the page is ready.
*/
import { useEffect, useState, type CSSProperties } from 'react'
import { MARK_DOT, MARK_G, MARK_N } from '@/components/brand/traversal'

declare global {
  interface Window {
    /** When index.html drew its opening screen (performance.now()). */
    __nxBootAt?: number
  }
}

let startedAt = window.__nxBootAt ?? performance.now()
let goneAt: number | null = null

export function BootScreen() {
  const [at] = useState(() => {
    const now = performance.now()
    if (goneAt !== null && now - goneAt > 300) startedAt = now // a later wait (signing out, say), not the first one
    return startedAt - now
  })
  useEffect(() => {
    goneAt = null
    return () => void (goneAt = performance.now())
  }, [])
  return (
    <div className="boot" role="status" aria-label="Loading NexoraGuru" style={{ '--boot-at': `${Math.round(at)}ms` } as CSSProperties}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path className="bn" pathLength="1" d={MARK_N} />
        <path className="bg" pathLength="1" d={MARK_G} />
        <circle cx={MARK_DOT[0]} cy={MARK_DOT[1]} r="2.1" />
      </svg>
      <span className="bl" aria-hidden="true" />
      <span className="bw">
        <span className="b1">Loading…</span>
        <span className="b2">Taking longer than usual. Your connection may be slow.</span>
        <a className="b3" href="">
          Reload the page
        </a>
      </span>
    </div>
  )
}
