/*
  Nexora Ink: Problems (/problems), docs/redesign/04-practice-gate.md §2.1.

  Template "Index": the page header (title, the two views as tabs, "Pick one
  for me" as the one ink primary, the progress line as its fact), one sticky
  toolbar (search, Filter, the applied filters as chips, Display, the count),
  then the kit's DataTable (components/sc/data-table.tsx) with 100 rows a
  request and "Load more". Every filter lives in the address (problemsLogic.ts),
  so Back, Forward and shared links restore the list. Difficulty is one number
  and three ink bars (D27); no colour, no XP, no game words.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { tinykeys } from 'tinykeys'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Button } from '@/components/sc/button'
import { DataTable, dataColumns } from '@/components/sc/data-table'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/sc/dropdown-menu'
import { EmptyState } from '@/components/sc/empty-state'
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@/components/sc/native-select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { SearchInput, useToast } from '@/components/ui'
import { isTyping } from '@/components/shell/keys/keymap'
import { useViewport } from '@/components/shell/useViewport'
import { CountLine } from '@/components/ink/CountLine'
import { DifficultyMeter } from '@/components/ink/DifficultyMeter'
import { StatusGlyph } from '@/components/ink/StatusGlyph'
import { AddToSetDialog, AskedAtDialog } from '@/components/problems/sets/SetDialogs'
import { parseTags, type BookmarksResponse, type Problem, type ProblemsResponse } from '@/components/problems/types'
import type { ProblemsSummary } from '@/components/problems/ProblemsOverview'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { prefetchRoute } from '@/routes'
import { whenIdle } from '@/lib/idle'
import { sourceLabel, useSources } from '@/lib/sources'
import { TOPICS, TOPIC_GROUPS, topicLabel } from '@/lib/topics'
import { useVoiceAction } from '@/voice/actions/useVoiceAction'
import {
  RATING_CHOICES,
  SORT_LABEL,
  STATUS_LABEL,
  apiQuery,
  broader,
  clearFilters,
  countLine,
  fromParams,
  hasFilters,
  noMatchLine,
  progressParts,
  ratingRange,
  sourceId,
  statusOf,
  toParams,
  tokens,
  withoutToken,
  type ProblemFilters,
  type SortKey,
  type StatusFilter,
} from './problemsLogic'
import { BandStrip, QuickFilters } from './QuickFilters'
import './problems-ink.css'

const PAGE = 100

/** A row of the table: a problem, or the day's problem pinned first. */
type Row = Problem & { today?: boolean }

const col = dataColumns<Row>()

function topicsOf(p: Problem): string[] {
  return p.topics?.length ? p.topics.map(topicLabel) : parseTags(p.tags)
}

export default function ProblemsInk() {
  const vp = useViewport()
  const [params, setParams] = useSearchParams()
  const f = useMemo(() => fromParams(params), [params])
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { isStaff } = useSite()
  const username = user?.username ?? ''
  const sources = useSources()
  const search = useRef<HTMLInputElement>(null)

  // The search field types freely; the address follows after 300ms.
  const [q, setQ] = useState(f.q)
  const [seenQ, setSeenQ] = useState(f.q)
  if (f.q !== seenQ) {
    setSeenQ(f.q)
    setQ(f.q)
  }
  const apply = useCallback(
    (next: ProblemFilters, replace = false) => setParams((p) => toParams(next, p), { replace }),
    [setParams],
  )
  useEffect(() => {
    if (q.trim() === f.q) return
    const t = setTimeout(() => apply({ ...f, q: q.trim() }, true), 300)
    return () => clearTimeout(t)
  }, [q, f, apply])

  const key = JSON.stringify(apiQuery(f, 0, PAGE))
  const list = useApi<ProblemsResponse>(() => api.get<ProblemsResponse>('/api/problems', { query: apiQuery(f, 0, PAGE), timeoutMs: 15000 }), [key], { cacheKey: `problems:ink:${key}` })
  const summary = useApi<ProblemsSummary>(() => api.get<ProblemsSummary>('/api/problems/summary'), [username], { cacheKey: `problems:summary:${username}` })
  const bookmarks = useApi<BookmarksResponse>(() => api.get<BookmarksResponse>('/api/bookmarks', { query: { username } }), [username], { skip: !username })
  const marked = useMemo(() => new Set(bookmarks.data?.problemIds ?? []), [bookmarks.data])

  // Further pages ("Load more"), dropped whenever the filters change.
  const [more, setMore] = useState<{ key: string; rows: Problem[] }>({ key, rows: [] })
  const [loadingMore, setLoadingMore] = useState(false)
  const extra = useMemo(() => (more.key === key ? more.rows : []), [more, key])
  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const r = await api.get<ProblemsResponse>('/api/problems', { query: apiQuery(f, PAGE + extra.length, PAGE), timeoutMs: 15000 })
      setMore({ key, rows: [...extra, ...r.problems] })
    } catch (e) {
      toast.error("Couldn't load more problems", e instanceof Error ? e.message : undefined)
    } finally {
      setLoadingMore(false)
    }
  }

  const filtered = hasFilters(f)
  const daily = summary.data?.daily
  const rows: Row[] = useMemo(() => {
    const base = [...(list.data?.problems ?? []), ...extra]
    if (!daily || filtered) return base
    const pinned: Row = { ...(base.find((p) => p.id === daily.id) ?? ({ id: daily.id, title: daily.title, platform: daily.platform, problem_id: daily.problem_id, rating: daily.rating, topics: daily.topics, solve_status: daily.solve_status, tags: '[]', url: '', category: '', attempts: null, xp_earned: null, solved_at: null } as Problem)), today: true }
    return [pinned, ...base.filter((p) => p.id !== daily.id)]
  }, [list.data, extra, daily, filtered])

  const total = list.data?.total ?? 0
  const catalogue = summary.data?.total ?? null
  const names = useMemo(() => ({ platform: sourceLabel, topic: topicLabel }), [])
  const toks = tokens(f, names)

  // "Pick one for me": a random problem among the ones the filters leave.
  const [picking, setPicking] = useState(false)
  const pick = useCallback(async () => {
    if (!total) return
    setPicking(true)
    try {
      const r = await api.get<ProblemsResponse>('/api/problems', { query: apiQuery(f, Math.floor(Math.random() * total), 1) })
      const p = r.problems[0]
      if (p) navigate(`/solve/${p.id}`)
    } catch (e) {
      toast.error("Couldn't pick a problem", e instanceof Error ? e.message : undefined)
    } finally {
      setPicking(false)
    }
  }, [f, total, navigate, toast])

  const toggleMark = async (p: Problem) => {
    if (!username) return
    const was = marked.has(p.id)
    bookmarks.setData((d) => (d ? { ...d, problemIds: was ? d.problemIds.filter((x) => x !== p.id) : [...d.problemIds, p.id] } : d))
    try {
      if (was) await api.delete(`/api/bookmarks/${p.id}`, { query: { username } })
      else await api.post('/api/bookmarks', { username, problemId: p.id })
    } catch (e) {
      bookmarks.refetch()
      toast.error("Couldn't save the bookmark", e instanceof Error ? e.message : undefined)
    }
  }

  // Most visits end on a problem: fetch the Solve page's code while the browser is idle.
  useEffect(() => whenIdle(() => prefetchRoute('/solve/1')), [])

  const [dialog, setDialog] = useState<{ kind: 'set' | 'asked'; p: Problem } | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)

  // Keys (04 §2.1): / search, f filter, r pick one. The table owns j, k, x, Enter.
  useEffect(
    () =>
      tinykeys(window, {
        f: (e) => {
          if (isTyping(e.target)) return
          e.preventDefault()
          setFilterOpen(true)
        },
        r: (e) => {
          if (isTyping(e.target)) return
          e.preventDefault()
          void pick()
        },
      }),
    [pick],
  )
  // "/" is this page's search, not the palette: caught on the way down, before the shell sees it (⌘K still opens the palette).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      e.preventDefault()
      e.stopPropagation()
      search.current?.focus()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])
  useVoiceAction({ id: 'problems.pick', title: 'Pick a problem for me', group: 'Problems', hint: 'r', say: { en: ['pick a problem', 'pick one for me', 'surprise me', 'koi problem do'], hi: ['कोई सवाल दो'] }, risk: 'safe', keys: ['r'], run: () => void pick() })
  useVoiceAction({ id: 'problems.filter', title: 'Filter problems', group: 'Problems', hint: 'f', say: { en: ['filter problems', 'filter by topic', 'filter by difficulty'], hi: ['सवाल छाँटो'] }, risk: 'safe', keys: ['f'], run: () => setFilterOpen(true) })

  const columns = useMemo(
    () => [
      col.accessor((r) => (r.today ? 'today' : statusOf(r.solve_status)), {
        id: 'status',
        header: () => <span className="sr-only">Status</span>,
        size: 64,
        enableSorting: false,
        cell: (c) => <StatusGlyph status={statusOf(c.row.original.solve_status)} today={c.row.original.today} />,
      }),
      col.accessor((r) => sourceId(r.platform, r.problem_id), { id: 'source', header: '#', size: 120, enableSorting: false, cell: (c) => <span className="ipb-src t-num">{c.getValue()}</span> }),
      col.accessor('title', {
        header: 'Title',
        size: 320,
        enableSorting: false,
        cell: (c) => (
          <span className="ipb-title">
            {c.row.original.today && <span className="sr-only">Today's problem: </span>}
            {c.getValue()}
          </span>
        ),
      }),
      // Tablets drop Topics (the quick filters above still show them); phones use the kit's rows.
      ...(vp === 'tablet' ? [] : [col.accessor((r) => topicsOf(r).join(', '), {
        id: 'topics',
        header: 'Topics',
        size: 220,
        enableSorting: false,
        cell: (c) => {
          const t = topicsOf(c.row.original)
          if (!t.length) return <span className="ipb-quiet">—</span>
          return (
            <span className="ipb-topics">
              {t.slice(0, 2).map((x) => (
                <span key={x} className="ipb-topic">
                  {x}
                </span>
              ))}
              {t.length > 2 && <span className="ipb-quiet t-num">+{t.length - 2}</span>}
            </span>
          )
        },
      })]),
      col.accessor('rating', { header: 'Difficulty', size: 120, enableSorting: false, cell: (c) => <DifficultyMeter rating={c.getValue()} /> }),
    ],
    [vp],
  )

  const progress = progressParts(summary.data)
  const toParamsFor = (status: StatusFilter) => `/problems?${toParams({ ...clearFilters(f), status }).toString()}`
  const fact = !username ? (
    <Link to="/auth?next=/problems" className="ipb-fact-link">
      Sign in to track your progress
    </Link>
  ) : progress.length ? (
    <span className="ipb-progress t-num">
      {progress.map((p, i) => (
        <span key={p.status}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <Link to={toParamsFor(p.status)} className="ipb-fact-link">
            {p.label}
          </Link>
        </span>
      ))}
    </span>
  ) : undefined

  const emptyCatalogue = summary.data && summary.data.total === 0
  const header = (
    <PageHeader
      title="Problems"
      fact={fact}
      tabs={[
        { label: 'All problems', to: '/problems', current: true },
        { label: 'Sets', to: '/problems/sets' },
      ]}
      primary={
        // Nothing to pick from until a judge is switched on: no greyed-out button in its place.
        emptyCatalogue ? undefined : (
          <Button variant="primary" onClick={() => void pick()} loading={picking} disabled={!total}>
            Pick one for me
          </Button>
        )
      }
    />
  )

  if (emptyCatalogue) {
    return (
      <IndexTemplate header={header}>
        {isStaff ? (
          <EmptyState align="start" glyphSize={20} title="No problems imported yet" description="Problems come from the judges an admin switches on." action={<Button variant="secondary" render={<Link to="/admin/sources" />}>Open Admin → Sources</Button>} />
        ) : (
          <EmptyState align="start" glyphSize={20} title="The problem list is being prepared" description="The DSA course has its own problems with editorials while this list fills." action={<Button variant="secondary" render={<Link to="/courses/dsa" />}>Practise Learn problems</Button>} />
        )}
      </IndexTemplate>
    )
  }

  const wider = broader(f)
  const toolbar = (
    <div className="ipb-toolbar">
      <SearchInput
        ref={search}
        role="searchbox"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onClear={() => setQ('')}
        shortcut="/"
        placeholder="Search problems"
        aria-label="Search problems"
        containerClassName="ipb-search"
      />
      <Popover open={filterOpen} onOpenChange={setFilterOpen}>
        <PopoverTrigger render={<Button variant="secondary" size="sm" />}>
          Filter{toks.length ? <span className="t-num"> ({toks.length})</span> : null}
        </PopoverTrigger>
        <PopoverContent className="ipb-pop" align="start">
          <FilterForm f={f} sources={sources.map((s) => ({ id: s.id, label: s.label }))} signedIn={!!username} onChange={(n) => apply(n)} />
        </PopoverContent>
      </Popover>
      {toks.length > 0 && (
        <ul className="ipb-tokens" aria-label="Applied filters">
          {toks.map((t) => (
            <li key={t.key} className="ipb-token">
              <span>{t.label}</span>
              <button type="button" aria-label={`Remove ${t.label}`} onClick={() => apply(withoutToken(f, t.key))}>
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )

  const sortTool = (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="sm" />}>Sort</PopoverTrigger>
      <PopoverContent className="ipb-pop" align="end">
        <div className="ipb-form">
          <label className="ipb-field">
            <span>Sort by</span>
            <NativeSelect value={f.sort} onChange={(e) => apply({ ...f, sort: e.target.value as SortKey })}>
              {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                <NativeSelectOption key={k} value={k}>
                  {SORT_LABEL[k]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
          <label className="ipb-field">
            <span>Order</span>
            <NativeSelect value={f.dir} onChange={(e) => apply({ ...f, dir: e.target.value === 'desc' ? 'desc' : 'asc' })}>
              <NativeSelectOption value="asc">{f.sort === 'rating' ? 'Easiest first' : 'A to Z'}</NativeSelectOption>
              <NativeSelectOption value="desc">{f.sort === 'rating' ? 'Hardest first' : 'Z to A'}</NativeSelectOption>
            </NativeSelect>
          </label>
        </div>
      </PopoverContent>
    </Popover>
  )
  const noResults = list.data && total === 0 && filtered
  return (
    <IndexTemplate header={header} toolbar={toolbar} className="ipb">
      {username && summary.data && summary.data.total > 0 && <BandStrip s={summary.data} />}
      <QuickFilters f={f} s={summary.data ?? null} signedIn={!!username} onApply={(n) => apply(n)} />
      {noResults ? (
        <div className="ipb-none">
          <p className="ipb-none-line">{noMatchLine(f, toks)}</p>
          <div className="ipb-none-actions">
            <Button variant="secondary" size="sm" onClick={() => apply(clearFilters(f))}>
              Clear filters
            </Button>
            {toks.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => apply(withoutToken(f, toks[toks.length - 1].key))}>
                Remove last filter
              </Button>
            )}
            {wider && (
              <Button variant="link" size="sm" onClick={() => apply(wider)}>
                Show {ratingRange(wider.min, wider.max)} instead
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <DataTable
            id="problems"
            label="Problems"
            columns={columns}
            data={rows}
            getRowId={(r) => (r.today ? `today-${r.id}` : String(r.id))}
            titleColumn="title"
            phoneMeta={['source', 'rating']}
            phoneLead="status"
            truncate={['title']}
            loading={list.loading && !list.data}
            stale={list.loading && !!list.data}
            error={list.error && !list.data ? "Couldn't load the problems." : null}
            onRetry={list.refetch}
            height={640}
            count={<CountLine id="ipb-count" text={list.data ? countLine(total, catalogue, filtered) : ''} />}
            tools={sortTool}
            onOpen={(r) => navigate(`/solve/${r.id}`)}
            rowActions={(r) => (
              <>
                <DropdownMenuItem onClick={() => navigate(`/solve/${r.id}`)}>Open</DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.open(`/solve/${r.id}`, '_blank', 'noopener')}>Open in new tab</DropdownMenuItem>
                {r.url && <DropdownMenuItem onClick={() => window.open(r.url, '_blank', 'noopener')}>Open on {sourceLabel(r.platform)} ↗</DropdownMenuItem>}
                <DropdownMenuItem
                  onClick={() => {
                    void navigator.clipboard?.writeText(`${location.origin}/solve/${r.id}`)
                    toast.success('Link copied')
                  }}
                >
                  Copy link
                </DropdownMenuItem>
                {username && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setDialog({ kind: 'set', p: r })}>Add to set…</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDialog({ kind: 'asked', p: r })}>Asked at…</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => void toggleMark(r)}>{marked.has(r.id) ? 'Remove bookmark' : 'Bookmark'}</DropdownMenuItem>
                  </>
                )}
              </>
            )}
          />
          {list.data && rows.length - (rows[0]?.today ? 1 : 0) < total && (
            <div className="ipb-more">
              <Button variant="secondary" onClick={() => void loadMore()} loading={loadingMore}>
                Load more
              </Button>
            </div>
          )}
        </>
      )}
      {dialog?.kind === 'set' && <AddToSetDialog problemId={dialog.p.id} title={dialog.p.title} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'asked' && <AskedAtDialog problemId={dialog.p.id} title={dialog.p.title} onClose={() => setDialog(null)} />}
    </IndexTemplate>
  )
}

/** The Filter popover: difficulty, status, judge and topics, each written to the address at once. */
function FilterForm({ f, sources, signedIn, onChange }: { f: ProblemFilters; sources: { id: string; label: string }[]; signedIn: boolean; onChange: (next: ProblemFilters) => void }) {
  const num = (v: string) => (v ? Number(v) : null)
  return (
    <div className="ipb-form">
      <fieldset className="ipb-range">
        <legend>Difficulty</legend>
        <label className="ipb-field">
          <span>From</span>
          <NativeSelect value={f.min ?? ''} onChange={(e) => onChange({ ...f, min: num(e.target.value) })}>
            <NativeSelectOption value="">Any</NativeSelectOption>
            {RATING_CHOICES.map((r) => (
              <NativeSelectOption key={r} value={r}>
                {r}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <label className="ipb-field">
          <span>To</span>
          <NativeSelect value={f.max ?? ''} onChange={(e) => onChange({ ...f, max: num(e.target.value) })}>
            <NativeSelectOption value="">Any</NativeSelectOption>
            {RATING_CHOICES.map((r) => (
              <NativeSelectOption key={r} value={r}>
                {r}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
      </fieldset>
      {signedIn && (
        <label className="ipb-field">
          <span>Status</span>
          <NativeSelect value={f.status} onChange={(e) => onChange({ ...f, status: e.target.value as StatusFilter })}>
            <NativeSelectOption value="">Any</NativeSelectOption>
            {(Object.keys(STATUS_LABEL) as Exclude<StatusFilter, ''>[]).map((s) => (
              <NativeSelectOption key={s} value={s}>
                {STATUS_LABEL[s]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
      )}
      <label className="ipb-field">
        <span>Judge</span>
        <NativeSelect value={f.platform} onChange={(e) => onChange({ ...f, platform: e.target.value })}>
          <NativeSelectOption value="">Every judge</NativeSelectOption>
          {sources.map((s) => (
            <NativeSelectOption key={s.id} value={s.id}>
              {s.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
      <label className="ipb-field">
        <span>Add a topic</span>
        <NativeSelect
          value=""
          onChange={(e) => {
            const t = e.target.value
            if (t && !f.topics.includes(t)) onChange({ ...f, topics: [...f.topics, t] })
          }}
        >
          <NativeSelectOption value="">Choose a topic</NativeSelectOption>
          {TOPIC_GROUPS.map((g) => (
            <NativeSelectOptGroup key={g} label={g}>
              {TOPICS.filter((t) => t.group === g && !f.topics.includes(t.id)).map((t) => (
                <NativeSelectOption key={t.id} value={t.id}>
                  {t.label}
                </NativeSelectOption>
              ))}
            </NativeSelectOptGroup>
          ))}
        </NativeSelect>
      </label>
      {hasFilters({ ...f, q: '' }) && (
        <Button variant="ghost" size="sm" onClick={() => onChange({ ...clearFilters(f), q: f.q })}>
          Clear filters
        </Button>
      )}
    </div>
  )
}
