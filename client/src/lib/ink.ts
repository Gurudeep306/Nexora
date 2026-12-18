/*
  The Nexora Ink switch (docs/redesign/07-build-order.md §1, 01 §2.1).

  Since phase 13b (the owner's call, 2026-12-18) Nexora Ink is the only look:
  `inkOn()` and `useInk()` answer true and the first paint always sets
  <html data-ui="ink">. What follows describes the old switch, kept until its
  last callers go.

  The site setting `ui_ink` (Admin → Site) is `off`, `staff` or `on`. The
  first-paint script in index.html sets <html data-ui="ink"> before React runs,
  from (in this order):
    1. sessionStorage['nexora:ink'] — '1' or '0', a staff member's choice for
       this tab, made by opening any page with ?ink=1 or ?ink=0;
    2. localStorage['nexora:ink-site'] — the cached site value, with
       localStorage['nexora:ink-staff'] = '1' when the signed-in person is staff.
  SiteContext refreshes the cache whenever /api/site/status answers and flips
  the attribute live (`syncInk`). Components only ever call `useInk()`.
*/

export type InkMode = 'off' | 'staff' | 'on'

export const INK_SESSION_KEY = 'nexora:ink'
export const INK_SITE_KEY = 'nexora:ink-site'
export const INK_STAFF_KEY = 'nexora:ink-staff'

export function isInkMode(v: unknown): v is InkMode {
  return v === 'off' || v === 'staff' || v === 'on'
}

/** Pure rule shared with the first-paint script (tested in tests/ink-switch.test.js). */
export function inkWanted(site: InkMode, isStaff: boolean, tabOverride: '1' | '0' | null): boolean {
  if (isStaff && tabOverride === '1') return true
  if (isStaff && tabOverride === '0') return false
  return site === 'on' || (site === 'staff' && isStaff)
}

/**
 * True: Nexora Ink is the site's only look since the owner's call to delete
 * the old one (phase 13b, 2026-12-18). Kept as a function while the old
 * branches are taken out, page by page.
 */
export function inkOn(): boolean {
  return true
}

/** Always true (phase 13b): the old look is gone. Kept while its branches are removed. */
export function useInk(): boolean {
  return true
}

function read(store: Storage | undefined, key: string): string | null {
  try {
    return store?.getItem(key) ?? null
  } catch {
    return null
  }
}
function write(store: Storage | undefined, key: string, value: string | null) {
  try {
    if (value === null) store?.removeItem(key)
    else store?.setItem(key, value)
  } catch {
    /* storage blocked: the attribute still applies for this page */
  }
}

/** The per-tab override, '1', '0' or null. */
export function tabOverride(): '1' | '0' | null {
  const v = read(globalThis.sessionStorage, INK_SESSION_KEY)
  return v === '1' || v === '0' ? v : null
}

/** Sets or removes <html data-ui="ink">. Never touches any other data-ui. */
export function setInkAttribute(on: boolean) {
  const el = document.documentElement
  if (on) el.dataset.ui = 'ink'
  else if (el.dataset.ui === 'ink') delete el.dataset.ui
}

/**
 * Called by SiteContext with every /api/site/status answer: caches the site
 * value and whether this person is staff for the next first paint, honours
 * ?ink=1 / ?ink=0 for staff, and applies the result now.
 */
export function syncInk(_site?: InkMode, _isStaff?: boolean) {
  // One look (phase 13b): forget the old switch's cache and per-tab override, and keep Ink on.
  write(globalThis.localStorage, INK_SITE_KEY, null)
  write(globalThis.localStorage, INK_STAFF_KEY, null)
  write(globalThis.sessionStorage, INK_SESSION_KEY, null)
  setInkAttribute(true)
}
