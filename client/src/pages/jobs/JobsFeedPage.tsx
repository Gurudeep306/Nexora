/*
  /jobs — the feed (docs/jobs/README.md §13.2; research:
  docs/redesign/polish/research/jobs.md). One calm reading column, the way
  the best job boards for engineers lay it out: a search, a row of filter
  pills, and the openings as clean rows, each with the highlights a student
  scans for (pay when stated, experience, type, work mode, last date). The
  description and Apply live on each opening's own page. Everything is in the
  address (?type=internship&city=pune), so any view can be shared. Keys: j/k
  move, o or Enter opens, s saves, / finds (single keys follow Settings →
  Keyboard). Phones: filters in a bottom sheet whose button shows the count.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from '@/components/icon/lucide'
import { PageHeader, type PageTab } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Illustrated } from '@/components/page/Illustrated'
import { SearchInput } from '@/components/ui'
import { Skeleton } from '@/components/sc/skeleton'
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/sc/drawer'
import { Segmented } from '@/components/sc/segmented'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/sc/select'
import { useViewport } from '@/components/shell/useViewport'
import { getShell } from '@/components/shell/shellStore'
import { isTyping } from '@/components/shell/keys/keymap'
import { prefetchApi, useApi } from '@/hooks/useApi'
import { FilterBar } from './FilterBar'
import { FilterRail, hoverIntent } from './FilterRail'
import { JobRow } from './parts'
import { jobsApi } from './jobsApi'
import { useTracker } from './useTracker'
import { agoWords, clearFilters, fmtCount, fromParams, jobHref, tokens, toParams, type FeedResponse, type JobCard, type JobFilters, type Sort, type Where } from './jobsData'
import { StaffAssistant } from './StaffAssistant'
import './jobs.css'

const PAGE = 30

export const PSU_PARAMS = 'kind=psu,govt'
export const JOBS_TABS = (here: 'feed' | 'psu' | 'companies' | 'tracker'): PageTab[] => [
  { label: 'Openings', to: '/jobs', current: here === 'feed' },
  { label: 'PSU and government', to: `/jobs?${PSU_PARAMS}`, current: here === 'psu' },
  { label: 'Companies', to: '/jobs/companies', current: here === 'companies' },
  { label: 'My tracker', to: '/jobs/tracker', current: here === 'tracker' },
]

/** Newest first reads best in day groups: Today, This week, Earlier (by the posting date, else first seen). Other sorts stay one list. */
function dayGroups<T extends { postedAt: string | null; firstSeen: string }>(items: T[], byDay: boolean): { label: string; items: { job: T; i: number }[] }[] {
  const all = items.map((job, i) => ({ job, i }))
  if (!byDay) return [{ label: '', items: all }]
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const today = start.getTime()
  const week = today - 6 * 86400e3
  const groups = [
    { label: 'Today', items: [] as { job: T; i: number }[] },
    { label: 'This week', items: [] as { job: T; i: number }[] },
    { label: 'Earlier', items: [] as { job: T; i: number }[] },
  ]
  for (const x of all) {
    const t = Date.parse(x.job.postedAt || x.job.firstSeen)
    groups[t >= today ? 0 : t >= week ? 1 : 2].items.push(x)
  }
  const kept = groups.filter((g) => g.items.length)
  // One group alone needs no heading.
  return kept.length === 1 ? [{ label: '', items: kept[0].items }] : kept
}

/**
 * Early career first reads best in steps, the same steps the server sorts by
 * (feed.js earlyStep): Internships, Fresher roles, Junior, Experience not
 * stated, Experienced. Steps follow the list's order, so paging keeps them.
 */
const STEP_LABEL = ['Internships and apprenticeships', 'Fresher roles', 'Junior roles', 'Experience not stated', 'Experienced roles']
function earlyStep(j: Pick<JobCard, 'type' | 'level' | 'exp'>): number {
  if (j.type === 'internship' || j.type === 'apprentice') return 0
  const lv: Record<string, number> = { internship: 0, entry: 1, junior: 2, mid: 4, senior: 4, lead: 4, manager: 4, director: 4 }
  if (j.level && lv[j.level] != null) return lv[j.level]
  if (j.exp) return j.exp.min <= 1 ? 1 : j.exp.min <= 3 ? 2 : 4
  return 3
}
function stepGroups<T extends JobCard>(items: T[]): { label: string; items: { job: T; i: number }[] }[] {
  const out: { label: string; items: { job: T; i: number }[] }[] = []
  items.forEach((job, i) => {
    const label = STEP_LABEL[earlyStep(job)]
    const last = out[out.length - 1]
    if (last && last.label === label) last.items.push({ job, i })
    else out.push({ label, items: [{ job, i }] })
  })
  return out.length === 1 ? [{ label: '', items: out[0].items }] : out
}

const SORTS: { value: Sort | ''; label: string }[] = [
  { value: '', label: 'Early career first' },
  { value: 'new', label: 'Newest' },
  { value: 'relevance', label: 'Best match' },
  { value: 'closing', label: 'Last date' },
  { value: 'pay', label: 'Highest pay' },
  { value: 'exp', label: 'Least experience' },
]
/** The searches students make most, one tap each. */
const PICKS: { label: string; set: Partial<JobFilters> }[] = [
  { label: 'Internships', set: { type: ['internship'] } },
  { label: 'Apprenticeships', set: { type: ['apprentice'] } },
  { label: 'Freshers', set: { exp: '0-1' } },
  { label: 'Remote', set: { workplace: ['remote'] } },
  { label: 'Pay stated', set: { payStated: true } },
  { label: 'Closing this week', set: { closing: 7 } },
  { label: 'Posted today', set: { posted: 1 } },
]
const WHERE: { value: Where; label: string }[] = [
  { value: 'india', label: 'In India' },
  { value: 'abroad', label: 'Abroad' },
  { value: 'world', label: 'Everywhere' },
]

// Ask for the first page the moment this page's code arrives, not after its
// first draw (about 0.2 s sooner; 2026-12-21 lag audit). useFeed then finds it
// in the cache under the same key.
if (typeof window !== 'undefined' && window.location.pathname.replace(/\/$/, '') === '/jobs') {
  const f0 = fromParams(new URLSearchParams(window.location.search))
  const k0 = toParams(f0).toString()
  prefetchApi(`jobs:feed:${k0}`, () => jobsApi.feed(f0, 0, PAGE))
  prefetchApi('jobs:stats', () => jobsApi.stats())
}

/** The feed's data: the first page with counts, then more pages as you scroll. */
function useFeed(f: JobFilters) {
  const key = toParams(f).toString()
  const first = useApi(() => jobsApi.feed(f, 0, PAGE), [key], { cacheKey: `jobs:feed:${key}` })
  const [more, setMore] = useState<{ key: string; items: JobCard[] }>({ key, items: [] })
  const [loadingMore, setLoadingMore] = useState(false)
  const items = useMemo(() => [...(first.data?.items ?? []), ...(more.key === key ? more.items : [])], [first.data, more, key])
  const total = first.data?.total ?? 0
  const loadMore = useCallback(async () => {
    if (loadingMore || items.length >= total) return
    setLoadingMore(true)
    try {
      const r: FeedResponse = await jobsApi.feed(f, items.length, PAGE, false)
      setMore((m) => ({ key, items: [...(m.key === key ? m.items : []), ...r.items] }))
    } finally {
      setLoadingMore(false)
    }
  }, [f, items.length, key, loadingMore, total])
  return { ...first, items, total, facets: first.data?.facets, loadMore, loadingMore }
}

export default function JobsFeedPage() {
  const [params, setParams] = useSearchParams()
  const f = useMemo(() => fromParams(params), [params])
  const feed = useFeed(f)
  const stats = useApi(() => jobsApi.stats(), [], { cacheKey: 'jobs:stats' })
  const vp = useViewport()
  const phone = vp === 'phone'
  const navigate = useNavigate()
  const tracker = useTracker()
  const [sheet, setSheet] = useState(false)
  const [query, setQuery] = useState(f.q)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const apply = useCallback(
    (next: JobFilters) => {
      // A pointer resting on a filter option: load its answer now, apply nothing.
      if (hoverIntent.active) {
        const key = toParams(next).toString()
        prefetchApi(`jobs:feed:${key}`, () => jobsApi.feed(next, 0, PAGE))
        return
      }
      setParams(toParams(next, params), { replace: true })
    },
    [params, setParams],
  )

  // Typing waits for a short pause before asking again.
  useEffect(() => setQuery(f.q), [f.q])
  useEffect(() => {
    if (query === f.q) return
    const t = window.setTimeout(() => apply({ ...f, q: query }), 260)
    return () => window.clearTimeout(t)
  }, [query, f, apply])

  const save = useCallback(
    (job: JobCard) => {
      if (!tracker.signedIn) {
        navigate(`/login?next=${encodeURIComponent(jobHref(job.id, job.title))}`)
        return
      }
      void tracker.set(job.id, tracker.states[job.id] ? null : 'saved').catch(() => {})
    },
    [navigate, tracker],
  )

  // Keys move focus between rows (single keys follow Settings → Keyboard, never while typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (isTyping(e.target) || !getShell().account.singleKeys) return
      const rows = Array.from(listRef.current?.querySelectorAll<HTMLElement>('.jb-item') ?? [])
      const here = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('.jb-item') ?? null
      const i = here ? rows.indexOf(here) : -1
      const focusRow = (r?: HTMLElement) => {
        const link = r?.querySelector<HTMLAnchorElement>('.jb-item-link')
        if (!link || !r) return
        e.preventDefault()
        link.focus()
        r.scrollIntoView({ block: 'nearest' })
      }
      if (e.key === 'j') {
        focusRow(rows[Math.min(rows.length - 1, i + 1)])
        if (i + 1 >= rows.length - 4) void feed.loadMore()
      } else if (e.key === 'k') focusRow(rows[Math.max(0, i - 1)])
      else if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === 'f' && phone) {
        e.preventDefault()
        setSheet(true)
      } else if (here && e.key === 'o') {
        e.preventDefault()
        here.querySelector<HTMLAnchorElement>('.jb-item-link')?.click()
      } else if (here && e.key === 's') {
        e.preventDefault()
        here.querySelector<HTMLButtonElement>('.jb-item-save')?.click()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [feed, phone])

  // More rows as the end of the list comes near.
  const endRef = useRef<HTMLDivElement>(null)
  const { loadMore } = feed
  useEffect(() => {
    const el = endRef.current
    if (!el) return
    const io = new IntersectionObserver((es) => es.some((x) => x.isIntersecting) && void loadMore(), { rootMargin: '800px' })
    io.observe(el)
    return () => io.disconnect()
  }, [loadMore, feed.items.length])

  const psu = f.kind.length > 0 && f.kind.every((k) => k === 'psu' || k === 'govt')
  const applied = tokens(f, feed.facets)
  const fact = stats.data ? `${fmtCount(stats.data.india)} openings in India from ${fmtCount(stats.data.companies)} companies · checked ${agoWords(stats.data.lastRun)}` : undefined
  const clearAll = () => apply(clearFilters(f))
  const sortSelect = (
    <div className="jb-sort">
      <span aria-hidden="true">Sort</span>
      <Select value={f.sort} onValueChange={(v) => apply({ ...f, sort: (v as Sort | '') ?? '' })}>
        <SelectTrigger className="jb-select is-bare" aria-label="Sort openings">
          <SelectValue>{SORTS.find((s) => s.value === f.sort)?.label ?? 'Early career first'}</SelectValue>
        </SelectTrigger>
        <SelectContent align="end">
          {SORTS.map((s) => (
            <SelectItem key={s.value || 'new'} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
  const whereSelect = (
        <Select value={f.where} onValueChange={(v) => apply({ ...f, where: (v as Where) ?? 'india', city: [], country: [] })}>
      <SelectTrigger className="jb-select" aria-label="Where">
        <SelectValue>{WHERE.find((w) => w.value === f.where)?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {WHERE.map((w) => (
          <SelectItem key={w.value} value={w.value}>
            {w.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  return (
    <div className="jbx jb-feed">
      <StaffAssistant />
      <PageHeader title="Jobs" fact={fact} tabs={JOBS_TABS(psu ? 'psu' : 'feed')} />

      <div className="jb-find">
        <SearchInput
          ref={searchRef}
          containerClassName="jb-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery('')}
          placeholder="Search roles, companies or skills"
          aria-label="Search openings"
          shortcut="/"
        />
        {!phone && whereSelect}
      </div>

      <div className="jb-mode">
        <Segmented
          size="sm"
          label="Who the openings are for"
          value={f.early ? 'early' : 'all'}
          onValueChange={(v) => apply({ ...f, early: v === 'early' })}
          options={[
            { value: 'early', label: `Early career${feed.facets?.early != null ? ` · ${fmtCount(feed.facets.early)}` : ''}` },
            { value: 'all', label: 'All levels' },
          ]}
        />
        <span className="jb-mode-note">{f.early ? 'Internships, apprenticeships, fresher roles and 0–1 years' : 'Early career roles come first'}</span>
      </div>

      {applied.length === 0 && !f.q && (
        <nav className="jb-picks" aria-label="Quick picks">
          <span>Quick picks</span>
          {PICKS.map((p) => (
            <button key={p.label} type="button" onClick={() => apply({ ...f, ...p.set })}>
              {p.label}
            </button>
          ))}
        </nav>
      )}

      {phone ? (
        <div className="jb-phone-tools">
          <button type="button" className="jp-pill" data-on={applied.length > 0 || undefined} onClick={() => setSheet(true)}>
            <SlidersHorizontal aria-hidden="true" />
            <span>Filters{applied.length ? ` · ${applied.length}` : ''}</span>
          </button>
          {whereSelect}
          {sortSelect}
          {applied.map((t) => (
            <button key={t.key} type="button" className="jb-token" onClick={() => apply(t.clear(f))} aria-label={`Remove filter ${t.label}`}>
              {t.label}
              <X aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : (
        <FilterBar f={f} facets={feed.facets} onChange={apply} onClearAll={clearAll} active={applied.length} />
      )}

      <div className="jb-list" ref={listRef} data-updating={(feed.loading && !!feed.data) || undefined} aria-busy={feed.loading || undefined}>
        <div className="jb-list-head">
          <span className="jb-list-count" aria-live="polite">
            {feed.loading && !feed.data ? 'Finding openings…' : feed.loading ? 'Updating…' : `${fmtCount(feed.total)} ${feed.total === 1 ? 'opening' : 'openings'}`}
          </span>
          {!phone && sortSelect}
        </div>

        {feed.error && !feed.data ? (
          <ErrorRow message="Couldn't load openings." onRetry={feed.refetch} />
        ) : feed.loading && !feed.data ? (
          <div className="jb-items" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} className="jb-item is-skeleton">
                <Skeleton data-shape="box" className="jb-logo" />
                <div className="jb-item-main">
                  <Skeleton data-shape="line" className="h-4" style={{ inlineSize: `${62 - (i % 3) * 10}%` }} />
                  <Skeleton data-shape="line" className="h-3" style={{ inlineSize: '34%' }} />
                  <Skeleton data-shape="line" className="h-3" style={{ inlineSize: `${48 - (i % 2) * 8}%` }} />
                </div>
              </div>
            ))}
          </div>
        ) : feed.items.length === 0 ? (
          <Illustrated
            scene="saved"
            title="No openings match all of these"
            text={applied.length ? 'Remove a filter, or look Everywhere instead of only in India.' : f.q ? 'Try a shorter search, or a skill such as React.' : 'Openings are checked about once an hour.'}
          />
        ) : (
          // A search with no order chosen is sorted by best match on the server: one list, no level steps.
          (f.sort || f.q ? dayGroups(feed.items, f.sort === 'new') : stepGroups(feed.items)).map((g) => (
            <section key={`${g.label}-${g.items[0]?.i ?? 0}`} className="jb-day" aria-label={g.label || undefined}>
              {g.label && <h2 className="jb-day-head">{g.label}</h2>}
              <div className="jb-items" role="list" aria-label={g.label ? (f.sort === 'new' ? `Openings posted ${g.label.toLowerCase()}` : g.label) : 'Openings'}>
                {g.items.map(({ job, i }) => (
                  <div role="listitem" key={job.id}>
                    <JobRow job={job} index={i} saved={!!tracker.states[job.id]} onSave={save} />
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
        <div ref={endRef} className="jb-end">
          {feed.loadingMore ? 'Loading more…' : feed.items.length && feed.items.length >= feed.total && feed.total > 8 ? `That's all ${fmtCount(feed.total)}.` : ''}
        </div>
      </div>

      {phone && (
        <Drawer open={sheet} onOpenChange={setSheet}>
          <DrawerContent className="jb-sheet">
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
            </DrawerHeader>
            <div className="jb-sheet-body">
              <FilterRail f={f} facets={feed.facets} onChange={apply} />
            </div>
            <DrawerFooter className="jb-sheet-foot">
              {applied.length > 0 && (
                <button type="button" className="jb-clear" onClick={clearAll}>
                  Clear all
                </button>
              )}
              <button type="button" className="jb-sheet-go" onClick={() => setSheet(false)}>
                {feed.loading ? 'Counting…' : `Show ${fmtCount(feed.total)} ${feed.total === 1 ? 'opening' : 'openings'}`}
              </button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}
