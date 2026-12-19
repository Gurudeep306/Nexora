/*
  Prefetch on intent (docs/redesign/02-shell.md §21.3; Chrome's "moderate"
  speculation threshold): resting the pointer on a link for 200 ms, focusing
  it or touching it downloads the page's code and, where the page declares
  it, its first data into the useApi cache, so the page opens at once.
  Moving off sooner downloads nothing. Skipped on data saver and 2G.
*/
import { api } from '@/lib/api'
import { prefetchApi } from '@/hooks/useApi'
import { prefetchRoute, prefetchSubjectRoute } from '@/routes'

const REST_MS = 200

function slow(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '')
}

/** The first data a page asks for, with the exact cache key the page uses. */
const DATA: Record<string, () => void> = {
  hub: () => {
    prefetchApi('gate:daily', () => api.get('/api/gate/daily'))
    prefetchApi('gate:me:review:count', () => api.get('/api/gate/me/review', { query: { limit: 1 } }))
  },
  problems: () => prefetchApi('tags', () => api.get('/api/tags')),
  analytics: () =>
    prefetchApi('analytics', () =>
      Promise.all([api.get('/api/performance'), api.get('/api/weakness-analysis').catch(() => null)]).then(([perf, weakness]) => ({ perf, weakness })),
    ),
}

const done = new Set<string>()

/** Start the page's code and data now (once per address). */
export function prefetchNow(to: string): void {
  if (typeof window === 'undefined' || !to.startsWith('/') || slow()) return
  prefetchRoute(to)
  prefetchSubjectRoute(to)
  const segment = to.split(/[/?#]/)[1] ?? ''
  if (done.has(segment)) return
  done.add(segment)
  DATA[segment]?.()
}

/** Handlers for a link: 200 ms of rest, or focus, or touch. */
export function prefetchIntent(to: string) {
  let timer: ReturnType<typeof setTimeout> | undefined
  return {
    onPointerEnter: () => {
      clearTimeout(timer)
      timer = setTimeout(() => prefetchNow(to), REST_MS)
    },
    onPointerLeave: () => clearTimeout(timer),
    onFocus: () => prefetchNow(to),
    onTouchStart: () => prefetchNow(to),
  }
}
