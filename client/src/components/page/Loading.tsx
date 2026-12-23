/*
  The site's one loading picture (docs/ui/loading.md; owner, 2026-12-22: a wait
  must never look stuck): the NexoraGuru mark writing itself, a line that keeps
  moving, and what is loading in words. After 8 seconds it says the connection
  may be slow; after 15 it offers a reload.

    <PageLoading label="Loading your report" />   where a page's content will be
    <PageWait label="Loading the job" />          inside a page-size skeleton: the
                                                  loading screen floats over it

  The line moves by CSS transform alone, so it keeps moving while the browser is
  busy drawing the page.
*/
import { useEffect, useState } from 'react'
import { LogoMark } from '@/components/brand/Logo'
import { useWait } from '@/lib/useWait'
import { cn } from '@/lib/utils'
import './loading.css'

const SLOW_MS = 8_000
const RELOAD_MS = 15_000

export function LoadingMark({ label = 'Loading', size = 44 }: { label?: string; size?: number }) {
  const [stage, setStage] = useState(0)
  useEffect(() => {
    const slow = window.setTimeout(() => setStage(1), SLOW_MS)
    const late = window.setTimeout(() => setStage(2), RELOAD_MS)
    return () => {
      window.clearTimeout(slow)
      window.clearTimeout(late)
    }
  }, [])
  return (
    <div className="ld-mark" role="status">
      <LogoMark size={size} loop />
      <span className="ld-line" aria-hidden="true" />
      <span className="ld-label">{label}…</span>
      {stage > 0 && <span className="ld-slow">{navigator.onLine === false ? 'You are offline. Check your connection.' : 'Taking longer than usual. Your connection may be slow.'}</span>}
      {stage > 1 && (
        <button type="button" className="ld-reload" onClick={() => window.location.reload()}>
          Reload the page
        </button>
      )}
    </div>
  )
}

/** Inside a skeleton the size of the page. */
export function PageWait({ label = 'Loading' }: { label?: string }) {
  useWait(true, 'page', label)
  return null
}

/** Where a page's content will be, when there is no skeleton for it. Shows after a moment, so quick answers never flash it. */
export function PageLoading({ label = 'Loading', className }: { label?: string; className?: string }) {
  useWait(true)
  return (
    <div className={cn('ld-block', className)} aria-busy="true">
      <LoadingMark label={label} />
    </div>
  )
}
