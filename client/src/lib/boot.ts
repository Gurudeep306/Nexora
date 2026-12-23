/*
  The first API calls of a page, already on their way (docs/ops/SPEED.md). The
  server starts them in index.html (src/route-preload.js) while this app is
  still downloading; the first request for the same address takes that answer.
  Each is used once and only while it is new, so nothing later sees old data.
  Where index.html comes without them (dev, the desktop app, the static host),
  every call simply goes to the server as usual.
*/
interface Boot {
  at: number
  res: Promise<Response>
}
declare global {
  interface Window {
    __nxBoot?: Record<string, Boot>
  }
}

const FRESH_MS = 20_000

/** The answer already on its way for this address, or null (none, too old, or it failed: ask again). */
export async function takeBoot(url: string, signal: AbortSignal): Promise<Response | null> {
  const all = typeof window === 'undefined' ? undefined : window.__nxBoot
  const hit = all?.[url]
  if (!all || !hit) return null
  delete all[url]
  if (Date.now() - hit.at > FRESH_MS) return null
  const gaveUp = new Promise<null>((r) => signal.addEventListener('abort', () => r(null), { once: true }))
  const res = await Promise.race([hit.res.catch(() => null), gaveUp])
  return res && res.status < 500 ? res : null
}

/** Start calls index.html did not start (dev, the desktop app): the app's first two, side by side. */
export function startBoot(urls: string[]): void {
  window.__nxBoot ??= Object.fromEntries(
    urls.map((u) => {
      const res = fetch(u, { credentials: 'include' })
      res.catch(() => {})
      return [u, { at: Date.now(), res }]
    }),
  )
}

/** A change was sent to the server: whatever was asked before it may be out of date. */
export function dropBoot(): void {
  if (typeof window !== 'undefined') window.__nxBoot = undefined
}
