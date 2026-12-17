/**
 * Real-user speed (docs/redesign/06 F15, research 10 §8.6). A quarter of page loads measure Core Web
 * Vitals with `web-vitals` (Apache-2.0, attribution build, loaded as its own chunk once the browser is
 * idle) and send them in one beacon when the page is hidden: the route, phone or desktop, each value,
 * and for INP the element that was slow. Nothing identifies the person. Admin → Server health shows
 * the 75th percentiles (src/vitals.js).
 */
import { apiUrl } from './api'
import { whenIdle } from './idle'

const SAMPLE = 0.25

type Metric = { name: string; value: number; target?: string }

export function initVitals(): void {
  if (import.meta.env.DEV || typeof window === 'undefined') return
  // Automated browsers (the site crawl, screenshot runs) are not real users.
  if (navigator.webdriver) return
  if (Math.random() >= SAMPLE) return

  const firstRoute = location.pathname
  const device = matchMedia('(pointer: coarse)').matches || innerWidth < 768 ? 'mobile' : 'desktop'
  const queue: (Metric & { route: string })[] = []

  const flush = () => {
    if (!queue.length) return
    // One beacon per route (a report has one route), at most 10 measures each.
    const byRoute = new Map<string, Metric[]>()
    for (const { route, ...m } of queue.splice(0)) byRoute.set(route, [...(byRoute.get(route) ?? []), m])
    for (const [route, metrics] of byRoute) {
      const body = JSON.stringify({ route, device, metrics: metrics.slice(0, 10) })
      try {
        if (!navigator.sendBeacon?.(apiUrl('/api/vitals'), new Blob([body], { type: 'application/json' }))) {
          void fetch(apiUrl('/api/vitals'), { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(() => {})
        }
      } catch {
        /* best effort */
      }
    }
  }
  addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
  addEventListener('pagehide', flush)

  whenIdle(() => {
    void import('web-vitals/attribution')
      .then(({ onINP, onLCP, onCLS, onFCP, onTTFB }) => {
        // Loading measures belong to the page that loaded; an interaction to the page it happened on.
        const loadOf = (m: { name: string; value: number }) => queue.push({ route: firstRoute, name: m.name, value: m.value })
        onLCP(loadOf)
        onFCP(loadOf)
        onTTFB(loadOf)
        onCLS(loadOf)
        onINP((m) => queue.push({ route: location.pathname, name: m.name, value: m.value, target: m.attribution?.interactionTarget || undefined }))
      })
      .catch(() => {
        /* best effort */
      })
  }, 4000)
}
