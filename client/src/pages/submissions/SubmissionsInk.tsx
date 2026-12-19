/*
  Nexora Ink: Submissions (/submissions, /submissions/:id),
  docs/redesign/04-practice-gate.md §2.4.

  Template "Index": the page header with the summary line as its fact, one
  toolbar (search, Filter, the applied filters as chips, Display), then the
  kit's DataTable fed by GET /api/submissions, filtered and paged on the
  server. Every filter lives in the address. A row opens its submission in a
  640px side sheet with its own address (/submissions/:id); on phones the
  submission is its own page. No tiles, no zero counters.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Button } from '@/components/sc/button'
import { DataTable, dataColumns } from '@/components/sc/data-table'
import { DropdownMenuItem } from '@/components/sc/dropdown-menu'
import { EmptyState } from '@/components/sc/empty-state'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { Switch } from '@/components/sc/switch'
import { BackButton, SearchInput } from '@/components/ui'
import { CountLine } from '@/components/ink/CountLine'
import { StatusGlyph } from '@/components/ink/StatusGlyph'
import { useViewport } from '@/components/shell/useViewport'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { SubmissionDetailInk } from './SubmissionDetailInk'
import {
  VERDICT_ORDER,
  VERDICT_WORD,
  apiQuery,
  clearFilters,
  fromParams,
  groupByProblem,
  hasFilters,
  isoDay,
  langLabel,
  memoryText,
  quickRanges,
  relativeTime,
  summaryLine,
  timeText,
  toParams,
  tokens,
  verdictLine,
  verdictStatus,
  withoutToken,
  type SubFilters,
  type SubmissionItem,
} from './submissionsLogic'
import { StatCard } from '@/components/ink/premium'
import { CircleCheck, Code2, ListChecks } from '@/components/icon/lucide'
import './submissions-ink.css'

const PAGE = 50

interface ListResponse {
  ok: boolean
  items: SubmissionItem[]
  total: number
  summary: { count: number; acceptedShare: number; topLanguage: string | null; verdicts?: { verdict: string; count: number }[]; last14?: { day: string; runs: number }[] }
  facets: { languages: { value: string; count: number }[]; sources: { value: string; count: number }[] }
}

type Row = SubmissionItem & { attemptsCount?: number; solved?: boolean }
const col = dataColumns<Row>()

export default function SubmissionsInk() {
  const [params, setParams] = useSearchParams()
  const f = useMemo(() => fromParams(params), [params])
  const { id: idParam } = useParams()
  const openId = idParam && /^\d+$/.test(idParam) ? Number(idParam) : null
  const navigate = useNavigate()
  const vp = useViewport()
  const { user } = useAuth()
  const [now] = useState(() => new Date())
  const [q, setQ] = useState(f.q)
  const [filterOpen, setFilterOpen] = useState(false)
  const [extra, setExtra] = useState<{ key: string; items: SubmissionItem[] }>({ key: '', items: [] })
  const [loadingMore, setLoadingMore] = useState(false)

  const apply = useCallback((next: SubFilters) => setParams(toParams(next), { replace: true }), [setParams])
  // Typing searches after a short pause; the address keeps it.
  useEffect(() => {
    if (q === f.q) return
    const t = setTimeout(() => apply({ ...f, q }), 300)
    return () => clearTimeout(t)
  }, [q, f, apply])

  const key = apiQuery(f, 0, PAGE)
  const list = useApi(() => api.get<ListResponse>(`/api/submissions?${key}`), [key], { skip: !user })
  const items = useMemo(() => [...(list.data?.items ?? []), ...(extra.key === key ? extra.items : [])], [list.data, extra, key])
  const total = list.data?.total ?? 0

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const r = await api.get<ListResponse>(`/api/submissions?${apiQuery(f, items.length, PAGE)}`)
      setExtra((x) => ({ key, items: [...(x.key === key ? x.items : []), ...r.items] }))
    } finally {
      setLoadingMore(false)
    }
  }

  const rows: Row[] = useMemo(() => (f.group ? groupByProblem(items).map((g) => ({ ...g.latest, attemptsCount: g.attempts.length, solved: g.solved })) : items), [items, f.group])
  const search = useQueryString()
  const open = (r: SubmissionItem) => {
    navigate(`/submissions/${r.id}${search}`)
  }
  // Replace, not push: closing the sheet isn't a new page, so focus returns to the list (lib/routeFocus.ts).
  const close = () => navigate(`/submissions${search}`, { replace: true })

  // [ and ] walk to the previous and next submission while one is open.
  useEffect(() => {
    if (!openId) return
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || el?.closest('textarea, input')) return
      if (e.key !== '[' && e.key !== ']') return
      const i = items.findIndex((x) => x.id === openId)
      const next = items[i + (e.key === ']' ? 1 : -1)]
      if (i >= 0 && next) {
        e.preventDefault()
        navigate(`/submissions/${next.id}${search}`, { replace: true })
      }
    }
    // Capture: the open sheet keeps keys to itself otherwise.
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [openId, items, navigate, search])

  // Closing the sheet hands focus back to the list, whose cursor is still on the row
  // (after the sheet has gone: the page is inert until then).
  const wasOpen = useRef(false)
  useEffect(() => {
    if (openId) {
      wasOpen.current = true
      return
    }
    if (!wasOpen.current) return
    wasOpen.current = false
    const t = setTimeout(() => document.querySelector<HTMLElement>('[data-slot="data-table-scroller"]')?.focus({ preventScroll: true }), 320)
    return () => clearTimeout(t)
  }, [openId])

  const exportCsv = () => {
    const a = document.createElement('a')
    a.href = `/api/submissions/export.csv?${toParams({ ...f, group: false }).toString()}`
    a.download = 'nexoraguru-submissions.csv'
    a.click()
  }

  const columns = useMemo(
    () => [
      col.accessor((r) => verdictStatus(r.verdict), {
        id: 'status',
        header: () => <span className="sr-only">Verdict</span>,
        size: 48,
        enableSorting: false,
        cell: (c) => <StatusGlyph status={c.row.original.solved ? 'solved' : verdictStatus(c.row.original.verdict)} />,
      }),
      col.accessor('at', {
        id: 'when',
        header: 'When',
        size: 100,
        enableSorting: false,
        cell: (c) => (
          <time dateTime={c.getValue()} title={new Date(c.getValue()).toLocaleString('en-IN')} className="isb-when t-num">
            {relativeTime(c.getValue(), now)}
          </time>
        ),
      }),
      col.accessor('title', {
        header: 'Problem',
        size: 240,
        enableSorting: false,
        cell: (c) => (
          <span className="isb-title">
            {c.getValue()}
            {c.row.original.attemptsCount && c.row.original.attemptsCount > 1 ? <span className="isb-quiet t-num"> · {c.row.original.attemptsCount} attempts</span> : null}
          </span>
        ),
      }),
      col.accessor((r) => verdictLine(r), {
        id: 'verdict',
        header: 'Verdict',
        size: 200,
        enableSorting: false,
        cell: (c) => <span className="isb-verdict" data-ok={c.row.original.verdict === 'AC' || undefined} data-tone={toneOf(c.row.original.verdict)}>{c.getValue()}</span>,
      }),
      col.accessor((r) => langLabel(r.language), { id: 'language', header: 'Language', size: 96, enableSorting: false }),
      // Narrower windows drop Memory, then Time (both stay in the submission's facts).
      ...(vp !== 'tablet' ? [col.accessor((r) => r.timeMs, { id: 'time', header: 'Time', size: 80, enableSorting: false, cell: (c) => <span className="t-num">{timeText(c.getValue())}</span> })] : []),
      ...(vp === 'wide' ? [col.accessor((r) => r.memoryKb, { id: 'memory', header: 'Memory', size: 90, enableSorting: false, cell: (c) => <span className="t-num">{memoryText(c.getValue())}</span> })] : []),
    ],
    [now, vp],
  )

  const toks = tokens(f, now)
  const header = <PageHeader title="Submissions" fact={summaryLine(list.data?.summary) || undefined} menu={user && total > 0 ? <DropdownMenuItem onClick={exportCsv}>Download CSV</DropdownMenuItem> : undefined} />

  // A phone shows one submission as its own page.
  if (openId && vp === 'phone') {
    return (
      <div className="isb-page">
        <BackButton />
        <h1 className="isb-page-title">Submission</h1>
        <SubmissionDetailInk id={openId} now={now} />
      </div>
    )
  }

  if (!user) {
    return (
      <IndexTemplate header={<PageHeader title="Submissions" />}>
        <EmptyState align="start" glyphSize={20} title="Sign in to see your judged runs" description="Every run you submit on a problem is kept here." action={<Button variant="secondary" render={<Link to="/auth?next=/submissions" />}>Sign in</Button>} />
      </IndexTemplate>
    )
  }

  const firstUse = list.data && list.data.summary.count === 0 && !hasFilters(f)
  if (firstUse) {
    return (
      <IndexTemplate header={header}>
        <EmptyState align="start" glyphSize={20} title="Your judged runs show here" description="Submit a solution on any problem and its verdict, time and code are kept here." action={<Button variant="secondary" render={<Link to="/problems" />}>Open a problem</Button>} />
      </IndexTemplate>
    )
  }

  const toolbar = (
    <div className="isb-toolbar">
      <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search by problem" aria-label="Search by problem" containerClassName="isb-search" />
      <Popover open={filterOpen} onOpenChange={setFilterOpen}>
        <PopoverTrigger render={<Button variant="secondary" size="sm" />}>
          Filter{toks.length ? <span className="t-num"> ({toks.length})</span> : null}
        </PopoverTrigger>
        <PopoverContent className="isb-pop" align="start">
          <FilterForm f={f} now={now} facets={list.data?.facets} onChange={apply} />
        </PopoverContent>
      </Popover>
      {toks.length > 0 && (
        <ul className="isb-tokens" aria-label="Applied filters">
          {toks.map((t) => (
            <li key={t.key} className="isb-token">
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

  const display = (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="sm" />}>Display</PopoverTrigger>
      <PopoverContent className="isb-pop" align="end">
        <label className="isb-switchrow">
          <span>Group by problem</span>
          <Switch checked={f.group} onCheckedChange={(v) => apply({ ...f, group: v })} aria-label="Group by problem" />
        </label>
      </PopoverContent>
    </Popover>
  )

  return (
    <IndexTemplate header={header} toolbar={toolbar} className="isb">
      {list.data && total === 0 ? (
        <div className="isb-none">
          <p>No submissions match these filters.</p>
          <Button variant="secondary" size="sm" onClick={() => apply(clearFilters(f))}>
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          {list.data && <AtAGlance s={list.data.summary} f={f} onApply={apply} />}
          <DataTable
            id="submissions"
            label="Submissions"
            columns={columns}
            data={rows}
            getRowId={(r) => String(r.id)}
            titleColumn="title"
            phoneLead="status"
            phoneMeta={['language', 'when']}
            numeric={['time', 'memory']}
            truncate={['title']}
            loading={list.loading && !list.data}
            stale={list.loading && !!list.data}
            error={list.error && !list.data ? "Couldn't load your submissions." : null}
            onRetry={list.refetch}
            height={640}
            count={<CountLine text={list.data ? `${f.group ? `${rows.length} problems · ` : ''}${items.length < total ? `${items.length} of ` : ''}${total.toLocaleString('en-IN')} submission${total === 1 ? '' : 's'}` : ''} />}
            tools={display}
            onOpen={open}
            rowActions={(r) => (
              <>
                <DropdownMenuItem onClick={() => open(r)}>Open</DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate(`/solve/${r.problemId}`)}>Open the problem</DropdownMenuItem>
                <DropdownMenuItem onClick={() => void navigator.clipboard?.writeText(`${location.origin}/submissions/${r.id}`)}>Copy link</DropdownMenuItem>
              </>
            )}
          />
          {list.data && items.length < total && (
            <div className="isb-more">
              <Button variant="secondary" onClick={() => void loadMore()} loading={loadingMore}>
                Load more
              </Button>
            </div>
          )}
        </>
      )}

      <Sheet
        open={!!openId}
        onOpenChange={(o) => {
          if (o) return
          close()
        }}
      >
        <SheetContent side="right" size="lg" className="isb-sheet" finalFocus={false}>
          <SheetHeader>
            <SheetTitle>Submission</SheetTitle>
          </SheetHeader>
          <SheetBody>{openId && <SubmissionDetailInk id={openId} now={now} />}</SheetBody>
        </SheetContent>
      </Sheet>
    </IndexTemplate>
  )
}

/** "?verdict=…" kept while a submission is open. */
function useQueryString(): string {
  const [params] = useSearchParams()
  const s = params.toString()
  return s ? `?${s}` : ''
}

function FilterForm({ f, now, facets, onChange }: { f: SubFilters; now: Date; facets?: ListResponse['facets']; onChange: (next: SubFilters) => void }) {
  const ranges = quickRanges(now)
  const range = ranges.find((r) => r.from === f.from && r.to === f.to)?.id ?? (f.from || f.to ? 'custom' : '')
  const add = (arr: string[], v: string) => (v && !arr.includes(v) ? [...arr, v] : arr)
  return (
    <div className="isb-form">
      <label className="isb-field">
        <span>Verdict</span>
        <NativeSelect value="" onChange={(e) => onChange({ ...f, verdict: add(f.verdict, e.target.value) })}>
          <NativeSelectOption value="">{f.verdict.length ? 'Add another verdict' : 'Any verdict'}</NativeSelectOption>
          {VERDICT_ORDER.filter((v) => !f.verdict.includes(v)).map((v) => (
            <NativeSelectOption key={v} value={v}>
              {VERDICT_WORD[v]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
      <label className="isb-field">
        <span>Language</span>
        <NativeSelect value="" onChange={(e) => onChange({ ...f, lang: add(f.lang, e.target.value) })}>
          <NativeSelectOption value="">{f.lang.length ? 'Add another language' : 'Any language'}</NativeSelectOption>
          {(facets?.languages ?? [])
            .filter((l) => !f.lang.includes(l.value))
            .map((l) => (
              <NativeSelectOption key={l.value} value={l.value}>
                {langLabel(l.value)} ({l.count})
              </NativeSelectOption>
            ))}
        </NativeSelect>
      </label>
      <label className="isb-field">
        <span>Problem source</span>
        <NativeSelect value="" onChange={(e) => onChange({ ...f, source: add(f.source, e.target.value) })}>
          <NativeSelectOption value="">{f.source.length ? 'Add another source' : 'Every source'}</NativeSelectOption>
          {(facets?.sources ?? [])
            .filter((s) => !f.source.includes(s.value))
            .map((s) => (
              <NativeSelectOption key={s.value} value={s.value}>
                {s.value} ({s.count})
              </NativeSelectOption>
            ))}
        </NativeSelect>
      </label>
      <label className="isb-field">
        <span>Date</span>
        <NativeSelect
          value={range}
          onChange={(e) => {
            const r = ranges.find((x) => x.id === e.target.value)
            if (r) onChange({ ...f, from: r.from, to: r.to })
            else if (e.target.value === 'custom') onChange({ ...f, from: f.from || isoDay(now), to: f.to || isoDay(now) })
            else onChange({ ...f, from: '', to: '' })
          }}
        >
          <NativeSelectOption value="">Any time</NativeSelectOption>
          {ranges.map((r) => (
            <NativeSelectOption key={r.id} value={r.id}>
              {r.label}
            </NativeSelectOption>
          ))}
          <NativeSelectOption value="custom">Choose dates…</NativeSelectOption>
        </NativeSelect>
      </label>
      {range === 'custom' && (
        <div className="isb-dates">
          <label className="isb-field">
            <span>From</span>
            <input type="date" className="isb-date" value={f.from} max={f.to || undefined} onChange={(e) => onChange({ ...f, from: e.target.value })} />
          </label>
          <label className="isb-field">
            <span>To</span>
            <input type="date" className="isb-date" value={f.to} min={f.from || undefined} onChange={(e) => onChange({ ...f, to: e.target.value })} />
          </label>
        </div>
      )}
      {hasFilters({ ...f, q: '' }) && (
        <Button variant="ghost" size="sm" onClick={() => onChange({ ...clearFilters(f), q: f.q })}>
          Clear filters
        </Button>
      )}
    </div>
  )
}

/** A verdict's colour by meaning (always beside its word): accepted ok, limits warn, the rest err. */
function toneOf(v: string): 'ok' | 'warn' | 'err' {
  return v === 'AC' ? 'ok' : v === 'TLE' || v === 'MLE' ? 'warn' : 'err'
}

/**
 * At a glance (lane P-B; docs/redesign/polish/research/practice.md): the runs
 * shown, how many were accepted, the language used most, and the verdicts as
 * quick filters with their counts (they set the same address the Filter popover does).
 */
function AtAGlance({ s, f, onApply }: { s: ListResponse['summary']; f: SubFilters; onApply: (next: SubFilters) => void }) {
  const last14 = s.last14 ?? []
  const week = last14.slice(-7).reduce((a, d) => a + d.runs, 0)
  const verdicts = (s.verdicts ?? []).slice().sort((a, b) => VERDICT_ORDER.indexOf(a.verdict) - VERDICT_ORDER.indexOf(b.verdict))
  return (
    <div className="isq">
      <div className="isq-cards">
        <StatCard label="Runs" value={s.count} icon={ListChecks} area="practice" note={`${week.toLocaleString('en-IN')} in the last 7 days`} trend={last14.map((d) => d.runs)} trendLabel="Runs per day, last 14 days" />
        <StatCard label="Accepted" value={`${Math.round(s.acceptedShare * 100)}%`} icon={CircleCheck} area="practice" note="of the runs shown" />
        <StatCard label="Most used" value={s.topLanguage ? langLabel(s.topLanguage) : '—'} icon={Code2} area="practice" note="language" />
      </div>
      {verdicts.length > 1 && (
        <div className="isq-row" role="group" aria-label="Verdicts">
          {verdicts.map((v) => {
            const on = f.verdict.includes(v.verdict)
            return (
              <button
                key={v.verdict}
                type="button"
                className="isq-chip"
                data-tone={toneOf(v.verdict)}
                aria-pressed={on}
                onClick={() => onApply({ ...f, verdict: on ? f.verdict.filter((x) => x !== v.verdict) : [...f.verdict, v.verdict] })}
              >
                <span className="isq-dot" aria-hidden="true" />
                {VERDICT_WORD[v.verdict] ?? v.verdict}
                <span className="isq-count tnum">{v.count.toLocaleString('en-IN')}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
