/*
  What the page is waiting for right now (docs/ui/loading.md). One small store
  that the top line and the loading screen (components/page/LoadingHost.tsx) read:

  - a move to another page: the router already knows the new address, but React
    keeps the old page on screen until the new one's code has arrived;
  - a page's first data: 'part' waits run the top line, 'page' waits (nothing to
    read yet but the skeleton) bring the loading screen as well.

  Nothing here ever delays a page: it only says that a wait is going on.
  Pure; tested in tests/page-wait.test.js.
*/
export type WaitKind = 'part' | 'page'
export interface PageWaits {
  /** The address being opened, or null. */
  opening: string | null
  /** Page parts whose first data is still on its way. */
  parts: number
  /** The page has nothing to read yet; its label, or null. */
  page: string | null
}

const IDLE: PageWaits = { opening: null, parts: 0, page: null }
const waits = new Map<symbol, { kind: WaitKind; label: string }>()
const watchers = new Set<() => void>()
let target: { key: string; path: string } | null = null
let shownKey: string | null = null
let now: PageWaits = IDLE

function update() {
  const page = [...waits.values()].filter((w) => w.kind === 'page').pop()
  const opening = target && shownKey !== null && target.key !== shownKey ? target.path : null
  const parts = waits.size
  if (now.opening === opening && now.parts === parts && now.page === (page?.label ?? null)) return
  now = opening === null && !parts ? IDLE : { opening, parts, page: page?.label ?? null }
  watchers.forEach((w) => w())
}

/** The router's newest address (App.tsx, router.subscribe). */
export function openingPage(key: string, path: string): void {
  target = { key, path }
  update()
}

/** The address whose page is on screen (LoadingHost, once React has drawn it). */
export function pageShown(key: string): void {
  shownKey = key
  update()
}

/** Something on the page waits for its first data; call the answer when it has it. */
export function startWait(kind: WaitKind, label = 'Loading'): () => void {
  const id = Symbol()
  waits.set(id, { kind, label })
  update()
  return () => {
    if (waits.delete(id)) update()
  }
}

export function subscribeWaits(fn: () => void): () => void {
  watchers.add(fn)
  return () => void watchers.delete(fn)
}
export const readWaits = (): PageWaits => now

/**
 * The next width of the top line while a wait goes on: quick at first, then
 * slower, never full. NProgress's steps (MIT, https://github.com/rstacruz/nprogress).
 */
export function trickle(at: number): number {
  const step = at < 0.2 ? 0.1 : at < 0.5 ? 0.04 : at < 0.8 ? 0.02 : at < 0.99 ? 0.005 : 0
  return Math.min(0.994, at + step)
}
