import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '@/lib/api'
import { useWait } from '@/lib/useWait'

interface ApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

/*
 * Stale-while-revalidate cache for useApi calls that opt in with `cacheKey`.
 * Returning to a page renders the last response immediately (no skeleton)
 * while a fresh copy loads in the background. Entries live for the session
 * of one signed-in user — setApiCacheScope() clears them when the user
 * changes — and are dropped after MAX_AGE_MS.
 */
const MAX_AGE_MS = 10 * 60 * 1000
const cache = new Map<string, { data: unknown; at: number; warmed?: boolean }>()
const inflight = new Map<string, Promise<unknown>>()
let scope: string | null = null
// Before the app knows who is here, a page's first data may already be loading with this
// visitor's own session: it belongs to whoever that turns out to be, so it is kept.
let scopeKnown = false
let changes = 0 // times the visitor changed after that

/** Call when the signed-in user changes; drops every cached response. */
export function setApiCacheScope(next: string | null) {
  if (!scopeKnown) {
    scopeKnown = true
    scope = next
    return
  }
  if (next === scope) return
  changes++
  scope = next
  cache.clear()
  inflight.clear()
}

function readCache<T>(key: string | undefined): T | null {
  if (!key) return null
  const hit = cache.get(key)
  if (!hit) return null
  if (Date.now() - hit.at > MAX_AGE_MS) {
    cache.delete(key)
    return null
  }
  return hit.data as T
}

/* Writers outside a hook (lib/mutate.ts) change a cached response; mounted hooks
   with the same key take the new value at once. */
const watchers = new Map<string, Set<(data: unknown) => void>>()

/** The cached response for `key`, or null. */
export function readApiCache<T>(key: string): T | null {
  return readCache<T>(key)
}

/** Replaces the cached response for `key` (null drops it) and updates every mounted useApi with that key. */
export function writeApiCache<T>(key: string, data: T | null): void {
  if (data === null) cache.delete(key)
  else cache.set(key, { data, at: Date.now() })
  watchers.get(key)?.forEach((w) => w(data))
}

/** Is the visitor still the one who was here when this request began? */
function ownerCheck(): () => boolean {
  const known = scopeKnown
  const owner = scope
  const turn = changes
  return () => (known ? owner === scope : turn === changes)
}

/** Run fetcher once per key at a time (shared by prefetch and mounted hooks). */
function fetchShared<T>(key: string | undefined, fetcher: () => Promise<T>): Promise<T> {
  if (!key) return fetcher()
  const pending = inflight.get(key)
  if (pending) return pending as Promise<T>
  const mine = ownerCheck()
  const p = fetcher().then(
    (data) => {
      if (mine()) cache.set(key, { data, at: Date.now() })
      if (inflight.get(key) === p) inflight.delete(key)
      return data
    },
    (err: unknown) => {
      if (inflight.get(key) === p) inflight.delete(key)
      throw err
    },
  )
  inflight.set(key, p)
  return p
}

/**
 * Warm the cache for a page's data before it mounts (e.g. on nav-link hover).
 * Skips keys that are already cached and fresh (< 30s) or loading.
 */
export function prefetchApi<T>(key: string, fetcher: () => Promise<T>): void {
  const hit = cache.get(key)
  if ((hit && Date.now() - hit.at < 30_000) || inflight.has(key)) return
  const mine = ownerCheck()
  fetchShared(key, fetcher).then(
    () => {
      const now = cache.get(key)
      if (now && mine()) now.warmed = true
    },
    () => {},
  )
}

/** Data a prefetch loaded moments ago: the first page to show it does not ask for it again. */
const WARM_MS = 20_000
function takeWarm(key: string | undefined): boolean {
  const hit = key ? cache.get(key) : undefined
  if (!hit?.warmed) return false
  hit.warmed = false
  return Date.now() - hit.at < WARM_MS
}

export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = [],
  options: { skip?: boolean; cacheKey?: string } = {},
): ApiState<T> & { refetch: () => void; setData: React.Dispatch<React.SetStateAction<T | null>> } {
  const { skip, cacheKey } = options
  const [state, setState] = useState<ApiState<T>>(() => {
    const cached = skip ? null : readCache<T>(cacheKey)
    return { data: cached, loading: !skip && cached === null, error: null }
  })
  const mounted = useRef(true)
  const requestId = useRef(0)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher
  const keyRef = useRef(cacheKey)
  keyRef.current = cacheKey

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      requestId.current++
    }
  }, [])

  const run = useCallback(
    (silent: boolean) => {
      const id = ++requestId.current
      if (skip) {
        setState({ data: null, loading: false, error: null })
        return
      }
      const key = keyRef.current
      const cached = readCache<T>(key)
      if (silent && cached !== null) {
        // Show what we have; revalidate quietly.
        setState({ data: cached, loading: false, error: null })
        if (takeWarm(key)) return
      } else {
        setState((s) => ({ ...s, loading: true, error: null }))
      }
      const request = silent ? fetchShared(key, () => fetcherRef.current()) : fetcherRef.current()
      request
        .then((data) => {
          if (key && !silent) cache.set(key, { data, at: Date.now() })
          if (mounted.current && id === requestId.current) setState({ data, loading: false, error: null })
        })
        .catch((err: unknown) => {
          if (!mounted.current || id !== requestId.current) return
          // A failed background refresh keeps the cached copy on screen.
          if (silent && cached !== null) {
            setState({ data: cached, loading: false, error: null })
            return
          }
          setState({
            data: null,
            loading: false,
            error: err instanceof ApiError ? err.message : 'Failed to load data',
          })
        })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [skip, cacheKey, ...deps],
  )

  // lib/mutate.ts writes to the cache: show its value at once.
  useEffect(() => {
    if (!cacheKey || skip) return
    const watch = (data: unknown) => {
      if (mounted.current) setState((s) => ({ ...s, data: data as T | null, loading: false, error: null }))
    }
    let set = watchers.get(cacheKey)
    if (!set) watchers.set(cacheKey, (set = new Set()))
    set.add(watch)
    return () => {
      set.delete(watch)
      if (!set.size) watchers.delete(cacheKey)
    }
  }, [cacheKey, skip])

  // Mount / deps change: serve from cache if possible and revalidate silently.
  useEffect(() => run(true), [run])

  const refetch = useCallback(() => run(false), [run])

  const setData = useCallback<React.Dispatch<React.SetStateAction<T | null>>>((value) => {
    setState((previous) => {
      const data =
        typeof value === 'function' ? (value as (data: T | null) => T | null)(previous.data) : value
      const key = keyRef.current
      if (key) {
        if (data === null) cache.delete(key)
        else cache.set(key, { data, at: Date.now() })
      }
      return { ...previous, data }
    })
  }, [])

  // The page has nothing to show for this call yet: the top line runs (docs/ui/loading.md).
  useWait(state.loading && state.data === null)

  return { ...state, refetch, setData }
}
