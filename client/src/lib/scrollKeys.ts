/*
  Which saved scroll position a history entry uses (docs/redesign/02-shell.md
  §21.4). React Router's <ScrollRestoration> (MIT,
  https://reactrouter.com/api/components/ScrollRestoration) saves the window's
  scroll per key and, on a new entry with nothing saved, scrolls to the top.

  Keyed by `location.key` alone, a filter or a tab written into `?query`
  (setSearchParams) would jump the page to the top. So an entry that only
  changes the query of the page you are on shares that page's key: its scroll
  stays where it is. Every other new entry gets its own key (a new page starts
  at the top; Back and Forward land exactly where you were), and an entry with
  a `#hash` always gets its own, so React Router scrolls to the anchor.

  Pure and dependency free (tested in tests/scroll-keys.test.js).
*/

export interface KeyedLocation {
  key: string
  pathname: string
  hash?: string
}

export interface ScrollKeyStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export const SCROLL_KEYS_STORAGE = 'nexora:scroll-keys'
const MAX_ENTRIES = 300

/** Makes the `getKey` for <ScrollRestoration>. `store` keeps the map across reloads (sessionStorage). */
export function createScrollKeyer(store?: ScrollKeyStore | null) {
  let map: Record<string, string> = {}
  let order: string[] = []
  try {
    const raw = store?.getItem(SCROLL_KEYS_STORAGE)
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [k, v] of Object.entries(parsed)) if (typeof v === 'string') map[k] = v
      order = Object.keys(map)
    }
  } catch {
    map = {}
    order = []
  }
  // The entry the router last asked about: the page you are on when a navigation starts.
  let current: { pathname: string; bucket: string } | null = null

  function save() {
    try {
      store?.setItem(SCROLL_KEYS_STORAGE, JSON.stringify(map))
    } catch {
      /* storage full or blocked: keys still work for this page */
    }
  }

  function remember(key: string, bucket: string) {
    map[key] = bucket
    order.push(key)
    if (order.length > MAX_ENTRIES) {
      for (const old of order.splice(0, order.length - MAX_ENTRIES)) delete map[old]
    }
    save()
  }

  return function getKey(loc: KeyedLocation): string {
    const known = map[loc.key]
    let bucket: string
    if (known) bucket = known
    else if (!loc.hash && current && current.pathname === loc.pathname) bucket = current.bucket
    else bucket = loc.key
    if (!known) remember(loc.key, bucket)
    current = { pathname: loc.pathname, bucket }
    return bucket
  }
}
