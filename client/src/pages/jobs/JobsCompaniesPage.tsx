/*
  /jobs/companies — every company we read, as a grid of logo cards with
  their open CSE roles (in India and in all), a search box and sort. Above
  them, three numbers (companies hiring, openings in India, new this week)
  and pills by kind of company with counts. Each card shows how much of its
  hiring is in India as a thin bar and how many roles are new this week.
  Facts come only from our own records.
*/
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowDownWideNarrow } from '@/components/icon/lucide'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Illustrated } from '@/components/page/Illustrated'
import { SearchInput } from '@/components/ui'
import { Skeleton } from '@/components/sc/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/sc/select'
import { useApi } from '@/hooks/useApi'
import { CompanyLogo } from './parts'
import { JOBS_TABS } from './JobsFeedPage'
import { useJobsMe } from './useJobsMe'
import { jobsApi } from './jobsApi'
import { agoWords, companyHref, fmtCount, type CompanyRow } from './jobsData'
import { StaffAssistant } from './StaffAssistant'
import './jobs.css'

const KIND: Record<string, string> = { startup: 'Startup', product: 'Product company', enterprise: 'Enterprise', studio: 'Studio', trading: 'Trading firm', psu: 'PSU', govt: 'Government', service: 'IT services' }
/** Cards drawn at first; more come with one tap, so a long list opens at once. */
const ROOM = 60
type By = 'india' | 'open' | 'name'
const BY: { value: By; label: string }[] = [
  { value: 'india', label: 'Most openings in India' },
  { value: 'open', label: 'Most openings' },
  { value: 'name', label: 'Name' },
]

export default function JobsCompaniesPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const by = (BY.find((b) => b.value === params.get('sort'))?.value ?? 'india') as By
  const [text, setText] = useState(q)
  const list = useApi(() => jobsApi.companies(), [], { cacheKey: 'jobs:companies' })
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }
  const kind = params.get('kind') ?? ''
  const me = useJobsMe()
  // Following a company is a saved search for that company alone (JobsCompanyPage Follow).
  const followed = useMemo(() => new Set(me.searches.map((s) => new URLSearchParams(s.query)).filter((p) => p.get('company') && [...p.keys()].every((k) => k === 'company' || k === 'where')).map((p) => p.get('company') as string)), [me.searches])
  const [room, setRoom] = useState(ROOM)
  const all = useMemo(() => list.data?.items ?? [], [list.data])
  // Pills by kind of company, biggest first; only kinds that are present.
  const kinds = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of all) if (c.kind) m.set(c.kind, (m.get(c.kind) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [all])
  const totals = useMemo(() => ({ india: all.reduce((n, c) => n + c.here, 0), week: all.reduce((n, c) => n + (c.week ?? 0), 0) }), [all])
  const items = useMemo(() => {
    const t = text.trim().toLowerCase()
    const rows = all.filter((c) => (!t || c.name.toLowerCase().includes(t) || (c.domain ?? '').includes(t)) && (!kind || (kind === 'following' ? followed.has(c.id) : c.kind === kind)))
    const cmp: Record<By, (a: CompanyRow, b: CompanyRow) => number> = {
      india: (a, b) => b.here - a.here || b.open - a.open || a.name.localeCompare(b.name),
      open: (a, b) => b.open - a.open || a.name.localeCompare(b.name),
      name: (a, b) => a.name.localeCompare(b.name),
    }
    return rows.sort(cmp[by])
  }, [all, text, by, kind, followed])
  const hiring = all.filter((c) => c.open > 0).length
  const lastChecked = all.reduce<string | null>((m, c) => (c.checkedAt && (!m || c.checkedAt > m) ? c.checkedAt : m), null)

  return (
    <div className="jbx">
      <StaffAssistant />
      <PageHeader title="Jobs" fact={list.data ? `${fmtCount(list.data.total)} companies · ${fmtCount(hiring)} hiring now · checked ${agoWords(lastChecked)}` : undefined} tabs={JOBS_TABS('companies')} />
      <div className="jb-toolbar">
        <SearchInput
          containerClassName="jb-search"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            set('q', e.target.value.trim())
          }}
          onClear={() => {
            setText('')
            set('q', '')
          }}
          placeholder="Find a company"
          aria-label="Find a company"
        />
        <div className="jb-tools">
          <Select value={by} onValueChange={(v) => set('sort', v === 'india' ? '' : String(v))}>
            <SelectTrigger className="jb-select" aria-label="Sort companies">
              <ArrowDownWideNarrow aria-hidden="true" />
              <SelectValue>{BY.find((b) => b.value === by)?.label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {BY.map((b) => (
                <SelectItem key={b.value} value={b.value}>
                  {b.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {list.data && (
        <>
          <dl className="jc-stats">
            <div>
              <dt>Hiring now</dt>
              <dd>{fmtCount(hiring)}<small> of {fmtCount(list.data.total)} companies</small></dd>
            </div>
            <div>
              <dt>Openings in India</dt>
              <dd>{fmtCount(totals.india)}</dd>
            </div>
            <div>
              <dt>New this week</dt>
              <dd>{fmtCount(totals.week)}</dd>
            </div>
          </dl>
          {(kinds.length > 1 || followed.size > 0) && (
            <div className="jk-stages jc-kinds" role="group" aria-label="Kind of company">
              <button type="button" aria-pressed={!kind} onClick={() => set('kind', '')}>
                All <span>{fmtCount(all.length)}</span>
              </button>
              {followed.size > 0 && (
                <button type="button" aria-pressed={kind === 'following'} onClick={() => set('kind', kind === 'following' ? '' : 'following')}>
                  Following <span>{fmtCount(followed.size)}</span>
                </button>
              )}
              {kinds.map(([k, n]) => (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => set('kind', kind === k ? '' : k)}>
                  {KIND[k] ?? k} <span>{fmtCount(n)}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {list.error && !list.data ? (
        <ErrorRow message="Couldn't load companies." onRetry={list.refetch} />
      ) : !list.data ? (
        <div className="jc-grid" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="jc-card">
              <Skeleton data-shape="box" className="jb-logo" data-size="md" />
              <Skeleton data-shape="line" className="h-4" style={{ inlineSize: '60%' }} />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Illustrated scene="people" title={text.trim() ? 'No company by that name yet' : 'Nothing here yet'} text={text.trim() ? 'We add companies every week. Try part of the name.' : 'Open a company and choose Follow to keep it here.'} />
      ) : (
        <ul className="jc-grid">
          {items.slice(0, room).map((c) => (
            <li key={c.id}>
              <Link className="jc-card" to={companyHref(c.id)} data-quiet={c.open === 0 || undefined}>
                <CompanyLogo id={c.id} name={c.name} size="md" />
                <span className="jc-main">
                  <span className="jc-name">{c.name}</span>
                  <span className="jc-sub">{c.kind ? KIND[c.kind] ?? c.kind : c.domain}</span>
                </span>
                <span className="jc-nums">
                  <span className="jc-num">{fmtCount(c.here)}</span>
                  <span className="jc-num-l">in India</span>
                </span>
                <span className="jc-foot">
                  <span className="jc-bar" aria-hidden="true">
                    <span style={{ inlineSize: `${c.open ? Math.round((c.here / c.open) * 100) : 0}%` }} />
                  </span>
                  <span className="jc-foot-text">
                    {c.open === 0 ? 'No open roles right now' : `${fmtCount(c.open)} open in all`}
                    {!!c.week && <span className="jc-new"> · {fmtCount(c.week)} new this week</span>}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {items.length > room && (
        <button type="button" className="jr-btn jco-morebtn" onClick={() => setRoom(room + 120)}>
          Show {fmtCount(Math.min(120, items.length - room))} more of {fmtCount(items.length)}
        </button>
      )}
    </div>
  )
}
