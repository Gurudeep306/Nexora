/* Jobs: a list of openings, loaded a page at a time (the feed and a company's page). */
import { useCallback, useMemo, useRef, useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { jobsApi } from './jobsApi'
import { toParams, type FeedResponse, type JobCard, type JobFilters } from './jobsData'

export const PAGE = 30

// Pages after the first, kept for the tab: Back from an opening finds the same
// long list, so the scroll returns to the same row.
const later = new Map<string, JobCard[]>()

const NO_SKILLS: string[] = []

/** The feed's data: the first page with counts, then more pages as you scroll. `have`: skill ids for Best match. */
export function useFeed(f: JobFilters, have: string[] = NO_SKILLS) {
  const key = toParams(f).toString() + (f.sort === 'match' ? `#${have.join()}` : '')
  const first = useApi(() => jobsApi.feed(f, 0, PAGE, true, have), [key], { cacheKey: `jobs:feed:${key}` })
  const [, draw] = useState(0)
  const [moreState, setMoreState] = useState<'idle' | 'loading' | 'error'>('idle')
  const busy = useRef<string | null>(null)
  const pages = later.get(key)
  // Openings can move while you read: each is listed once.
  const items = useMemo(() => {
    const seen = new Set<number>()
    return [...(first.data?.items ?? []), ...(pages ?? [])].filter((j) => !seen.has(j.id) && seen.add(j.id))
  }, [first.data, pages])
  const total = first.data?.total ?? 0
  const asked = (first.data?.items.length ?? 0) + (pages?.length ?? 0)
  const loadMore = useCallback(async () => {
    if (busy.current === key || !asked || asked >= total) return
    busy.current = key
    setMoreState('loading')
    try {
      const r: FeedResponse = await jobsApi.feed(f, asked, PAGE, false, have)
      // An empty page means the list grew shorter: stop asking.
      later.set(key, [...(later.get(key) ?? []), ...r.items])
      if (later.size > 12) later.delete(later.keys().next().value as string)
      draw((n) => n + 1)
      setMoreState(r.items.length ? 'idle' : 'error')
    } catch {
      setMoreState('error')
    } finally {
      busy.current = null
    }
  }, [asked, f, have, key, total])
  return { ...first, items, total, more: asked < total, facets: first.data?.facets, loadMore, moreState }
}
