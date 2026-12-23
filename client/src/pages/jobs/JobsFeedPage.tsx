/*
  /jobs — the feed (docs/jobs/README.md §13.2; research:
  docs/redesign/polish/research/jobs.md). A search, one row of filter pills and
  the openings as clean rows, each with the facts a student scans for. Beside
  it on wide screens: your saved searches, quick picks, your skills and what
  you opened lately (SideRail); phones get those as one row of chips. The
  description and Apply live on each opening's own page. Everything is in the
  address (?type=internship&city=pune), so any view can be shared or saved.
  Keys: j/k move, o or Enter opens, s saves, x hides, / finds (single keys
  follow Settings → Keyboard). The pages already loaded are kept for the tab,
  so Back returns to the same row.
*/
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Bell, BellRing, SlidersHorizontal, X } from '@/components/icon/lucide'
import { PageHeader, type PageTab } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Illustrated } from '@/components/page/Illustrated'
import { Skeleton } from '@/components/sc/skeleton'
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/sc/drawer'
import { Segmented } from '@/components/sc/segmented'
import { toast } from '@/components/shell/feedback/toast'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/sc/select'
import { useViewport } from '@/components/shell/useViewport'
import { getShell } from '@/components/shell/shellStore'
import { isTyping } from '@/components/shell/keys/keymap'
import { prefetchApi, useApi } from '@/hooks/useApi'
import { JobSearch } from './JobSearch'
import { FilterBar } from './FilterBar'
import { FilterRail, hoverIntent } from './FilterRail'
import { JobRow } from './parts'
import { jobsApi } from './jobsApi'
import { useTracker } from './useTracker'
import { PAGE, useFeed } from './useFeed'
import { useJobsMe } from './useJobsMe'
import { hide, rememberCard, setTrail, unhide, useDevice } from './device'
import { QuickRow, SideRail, sameSearch } from './SideRail'
import { AppliedPrompt } from './AppliedPrompt'
import { EMPTY, agoWords, clearFilters, fmtCount, fromParams, jobHref, known, searchName, tokens, toParams, type JobCard, type JobFilters, type Sort, type Where } from './jobsData'
import { StaffAssistant } from './StaffAssistant'
import './jobs.css'

const SaveSearchDialog = lazy(() => import('./JobsDialogs').then((m) => ({ default: m.SaveSearchDialog })))
const SkillsDialog = lazy(() => import('./JobsDialogs').then((m) => ({ default: m.SkillsDialog })))


export const PSU_PARAMS = 'kind=psu,govt'
const PSU_QUERY = toParams(fromParams(new URLSearchParams(PSU_PARAMS))).toString()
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
function stepGroups<T extends JobCard>(items: T[], freshers: boolean): { label: string; items: { job: T; i: number }[] }[] {
  const out: { label: string; items: { job: T; i: number }[] }[] = []
  items.forEach((job, i) => {
    // Under Freshers every role is a fresher role, whatever its level is called.
    const label = STEP_LABEL[freshers ? Math.min(1, earlyStep(job)) : earlyStep(job)]
    const last = out[out.length - 1]
    if (last && last.label === label) last.items.push({ job, i })
    else out.push({ label, items: [{ job, i }] })
  })
  return out.length === 1 ? [{ label: '', items: out[0].items }] : out
}

const SORTS: { value: Sort | ''; label: string }[] = [
  { value: '', label: 'Early career first' },
  { value: 'new', label: 'Newest' },
  { value: 'relevance', label: 'Closest to your search' },
  { value: 'match', label: 'Best match for your skills' },
  { value: 'closing', label: 'Last date' },
  { value: 'pay', label: 'Highest pay' },
  { value: 'exp', label: 'Least experience' },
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
  if (f0.sort !== 'match') prefetchApi(`jobs:feed:${k0}`, () => jobsApi.feed(f0, 0, PAGE))
  prefetchApi('jobs:stats', () => jobsApi.stats())
}

export default function JobsFeedPage() {
  const [params, setParams] = useSearchParams()
  const f = useMemo(() => fromParams(params), [params])
  const me = useJobsMe()
  const have = useMemo(() => me.skills.map((s) => s.id), [me.skills])
  const feed = useFeed(f, have)
  const stats = useApi(() => jobsApi.stats(), [], { cacheKey: 'jobs:stats' })
  const vp = useViewport()
  const phone = vp === 'phone'
  const navigate = useNavigate()
  const tracker = useTracker()
  const device = useDevice()
  const [sheet, setSheet] = useState(false)
  const [dialog, setDialog] = useState<'save' | 'skills' | null>(null)
  const [query, setQuery] = useState(f.q)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const apply = useCallback(
    (next: JobFilters) => {
      // A pointer resting on a filter option: load its answer now, apply nothing.
      if (hoverIntent.active) {
        const key = toParams(next).toString()
        if (next.sort !== 'match') prefetchApi(`jobs:feed:${key}`, () => jobsApi.feed(next, 0, PAGE))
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
        navigate(`/auth?next=${encodeURIComponent(jobHref(job.id, job.title))}`)
        return
      }
      void tracker.set(job.id, tracker.states[job.id] ? null : 'saved').catch(() => {})
    },
    [navigate, tracker],
  )

  // Hidden openings leave the list on this device; Undo brings one back.
  const hidden = useMemo(() => new Set(device.hidden), [device.hidden])
  const seen = useMemo(() => new Set(device.seen.map((x) => x.id)), [device.seen])
  const shown = useMemo(() => feed.items.filter((j) => !hidden.has(j.id)), [feed.items, hidden])
  const hiddenHere = useMemo(() => feed.items.filter((j) => hidden.has(j.id)).map((j) => j.id), [feed.items, hidden])
  const onHide = useCallback((job: JobCard) => {
    hide(job.id)
    toast.undo(`Hid “${job.title}”`, { undo: () => unhide([job.id]) })
  }, [])
  const ask = (what: 'save' | 'skills') => (me.signedIn ? setDialog(what) : navigate(`/auth?next=${encodeURIComponent(`/jobs?${params}`)}`))

  // An opening's page can step to the next one in this list.
  useEffect(() => {
    if (!shown.length) return
    shown.forEach(rememberCard)
    setTrail({ to: `/jobs${params.size ? `?${params}` : ''}`, total: feed.total - hiddenHere.length, items: shown })
  }, [shown, params, feed.total, hiddenHere.length])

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
        here.querySelector<HTMLButtonElement>('.jb-item-save:not(.jb-item-hide)')?.click()
      } else if (here && e.key === 'x') {
        e.preventDefault()
        focusRow(rows[i + 1] ?? rows[i - 1])
        here.querySelector<HTMLButtonElement>('.jb-item-hide')?.click()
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
  // On the PSU and government tab the kind is the tab itself, not a filter to remove.
  const tabKinds = psu && toParams({ ...EMPTY, kind: f.kind }).toString() === PSU_QUERY
  const applied = tokens(f, feed.facets).filter((t) => !tabKinds || !t.key.startsWith('kind:'))
  const fact = stats.data ? `${fmtCount(stats.data.india)} openings in India from ${fmtCount(stats.data.companies)} companies · checked ${agoWords(stats.data.lastRun)}` : undefined
  const cleared = tabKinds ? { ...clearFilters(f), kind: f.kind } : clearFilters(f)
  const clearAll = () => apply(cleared)
  const kept = me.searches.find((s) => sameSearch(s.query, f))
  const canSave = applied.length > 0 || tabKinds || !!f.q.trim() || f.early || f.where !== 'india'
  const saveButton = (
    <button type="button" className="jb-keep" data-on={kept ? true : undefined} onClick={() => ask('save')} title={kept ? `Saved as “${kept.name}”` : 'Save these filters and hear about new openings'}>
      {kept ? <BellRing aria-hidden="true" /> : <Bell aria-hidden="true" />}
      <span>{kept ? 'Saved search' : 'Save search'}</span>
    </button>
  )
  // Best match needs skills: choosing it first asks for them.
  const setSort = (v: string) => (v === 'match' && !me.skills.length ? ask('skills') : apply({ ...f, sort: v as Sort | '' }))
  const sortSelect = (
    <div className="jb-sort">
      <span aria-hidden="true">Sort</span>
      <Select value={f.sort} onValueChange={(v) => setSort(String(v ?? ''))}>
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

  const list = shown.length ? (f.sort || f.q ? dayGroups(shown, f.sort === 'new') : stepGroups(shown, f.early === 'fresher')) : []

  return (
    <div className="jbx jb-feed">
      <StaffAssistant />
      <PageHeader title="Jobs" fact={fact} tabs={JOBS_TABS(psu ? 'psu' : 'feed')} />

      <div className="jb-top">
        <div className="jb-find">
          <JobSearch
            inputRef={searchRef}
            value={query}
            onValue={setQuery}
            onSkill={(id) => (setQuery(''), apply({ ...f, q: '', skills: f.skills.includes(id) ? f.skills : [...f.skills, id] }))}
            onCity={(id) => (setQuery(''), apply({ ...f, q: '', where: f.where === 'abroad' ? 'india' : f.where, city: f.city.includes(id) ? f.city : [...f.city, id] }))}
            shortcut={phone ? undefined : '/'}
          />
          {!phone && whereSelect}
          {!phone && saveButton}
        </div>

        <div className="jb-bar">
          <Segmented
            size="sm"
            label="Who the openings are for"
            value={f.early || 'all'}
            // Freshers answers the experience question by itself: a chosen range would only empty it.
            onValueChange={(v) => apply({ ...f, early: v === 'all' ? '' : (v as JobFilters['early']), ...(v === 'fresher' ? { exp: '', expStated: false } : {}) })}
            options={[
              { value: 'all', label: 'All levels' },
              { value: '1', label: `Early career${!phone && feed.facets?.early != null ? ` · ${fmtCount(feed.facets.early)}` : ''}` },
              { value: 'fresher', label: `Freshers${!phone && feed.facets?.fresher != null ? ` · ${fmtCount(feed.facets.fresher)}` : ''}` },
            ]}
          />
          {phone ? (
            <>
              {whereSelect}
              <button type="button" className="jp-pill is-icon" data-on={applied.length > 0 || undefined} onClick={() => setSheet(true)} aria-label={applied.length ? `Filters, ${applied.length} applied` : 'Filters'}>
                <SlidersHorizontal aria-hidden="true" />
                {applied.length > 0 && <span aria-hidden="true">{applied.length}</span>}
              </button>
            </>
          ) : (
            <FilterBar f={f} facets={feed.facets} onChange={apply} hideKind={tabKinds} />
          )}
        </div>
        <QuickRow f={f} facets={feed.facets} onChange={apply} onSave={phone && canSave && !kept ? () => ask('save') : undefined} />
      </div>

      <div className="jb-cols">
        <div className="jb-list" ref={listRef} data-updating={(feed.loading && !!feed.data) || undefined} aria-busy={feed.loading || undefined}>
          <div className="jb-list-head">
            <span className="jb-list-count" aria-live="polite">
              {feed.loading && !feed.data ? 'Finding openings…' : feed.error && !feed.data ? '' : `${fmtCount(feed.total)} ${feed.total === 1 ? 'opening' : 'openings'}`}
            </span>
            {applied.length > 0 && (
              <div className="jb-tokens">
                {applied.map((t) => (
                  <button key={t.key} type="button" className="jb-token" onClick={() => apply(t.clear(f))} aria-label={`Remove filter ${t.label}`}>
                    {t.label}
                    <X aria-hidden="true" />
                  </button>
                ))}
                {applied.length > 1 && (
                  <button type="button" className="jb-clear" onClick={clearAll}>
                    Clear all
                  </button>
                )}
              </div>
            )}
            {sortSelect}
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
          ) : feed.total === 0 ? (
            <Illustrated
              scene="saved"
              title={tabKinds && !applied.length && !f.q && !f.early ? 'No PSU or government openings right now' : 'No openings match all of these'}
              text={tabKinds && !applied.length && !f.q && !f.early ? 'Staff publish each official notice here after checking it. Ask to be told when the next one appears.' : applied.length ? 'Remove a filter, or look Everywhere instead of only in India.' : f.q ? 'Try a shorter search, or a skill such as React.' : 'Openings are checked about once an hour.'}
            >
              <div className="jb-none">
                {(applied.length > 0 || f.early) && (
                  <button type="button" className="jr-btn" onClick={() => apply({ ...cleared, early: '' })}>
                    Clear the filters
                  </button>
                )}
                {f.where !== 'world' && (
                  <button type="button" className="jr-btn" onClick={() => apply({ ...f, where: 'world' })}>
                    Look everywhere
                  </button>
                )}
                {canSave && !kept && (
                  <button type="button" className="jr-btn" onClick={() => ask('save')}>
                    <Bell aria-hidden="true" /> Tell me when one appears
                  </button>
                )}
              </div>
            </Illustrated>
          ) : (
            // A search with no order chosen is sorted by best match on the server: one list, no level steps.
            list.map((g) => (
              <section key={`${g.label}-${g.items[0]?.i ?? 0}`} className="jb-day" aria-label={g.label || undefined}>
                {g.label && <h2 className="jb-day-head">{g.label}</h2>}
                <div className="jb-items" role="list" aria-label={g.label ? (f.sort === 'new' ? `Openings posted ${g.label.toLowerCase()}` : g.label) : 'Openings'}>
                  {g.items.map(({ job, i }) => (
                    <div role="listitem" className="jb-li" key={job.id}>
                      <JobRow job={job} index={i} track={tracker.states[job.id]} seen={seen.has(job.id)} match={known(job.skills, me.mine)} onSave={save} onHide={onHide} />
                    </div>
                  ))}
                </div>
              </section>
            ))
          )}
          <div ref={endRef} className="jb-end">
            {feed.moreState === 'loading' ? (
              'Loading more…'
            ) : feed.moreState === 'error' && feed.more ? (
              <button type="button" className="jb-clear" onClick={() => void feed.loadMore()}>
                Load more openings
              </button>
            ) : (
              feed.items.length > 8 && !feed.more && `That's all ${fmtCount(feed.total)}.`
            )}
            {hiddenHere.length > 0 && (
              <span>
                {' '}
                {fmtCount(hiddenHere.length)} hidden by you.{' '}
                <button type="button" className="jb-clear" onClick={() => unhide(hiddenHere)}>
                  Show {hiddenHere.length === 1 ? 'it' : 'them'}
                </button>
              </span>
            )}
          </div>
        </div>
        <SideRail f={f} facets={feed.facets} onChange={(n) => (n.sort === 'match' && f.sort !== 'match' ? setSort('match') : apply(n))} onSave={() => ask('save')} onSkills={() => ask('skills')} />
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
      <Suspense fallback={null}>
        {dialog === 'save' && <SaveSearchDialog open onOpenChange={(v) => !v && setDialog(null)} suggested={searchName(f, feed.facets)} query={toParams({ ...f, sort: '' }).toString() || 'where=india'} had={kept} />}
        {dialog === 'skills' && <SkillsDialog open onOpenChange={(v) => !v && setDialog(null)} />}
      </Suspense>
      <AppliedPrompt />
    </div>
  )
}
