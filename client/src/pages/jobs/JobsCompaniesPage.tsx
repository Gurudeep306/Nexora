/*
  /jobs/companies — every company we read, as a grid of logo cards with
  their open CSE roles (in India and in all), a search box and sort. Facts
  come only from our own records.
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
import { jobsApi } from './jobsApi'
import { agoWords, companyHref, fmtCount, type CompanyRow } from './jobsData'
import './jobs.css'

const KIND: Record<string, string> = { startup: 'Startup', product: 'Product company', enterprise: 'Enterprise', studio: 'Studio', trading: 'Trading firm', psu: 'PSU', govt: 'Government', service: 'IT services' }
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
  const items = useMemo(() => {
    const t = text.trim().toLowerCase()
    const rows = (list.data?.items ?? []).filter((c) => !t || c.name.toLowerCase().includes(t) || (c.domain ?? '').includes(t))
    const cmp: Record<By, (a: CompanyRow, b: CompanyRow) => number> = {
      india: (a, b) => b.here - a.here || b.open - a.open || a.name.localeCompare(b.name),
      open: (a, b) => b.open - a.open || a.name.localeCompare(b.name),
      name: (a, b) => a.name.localeCompare(b.name),
    }
    return rows.sort(cmp[by])
  }, [list.data, text, by])
  const hiring = (list.data?.items ?? []).filter((c) => c.open > 0).length
  const lastChecked = (list.data?.items ?? []).reduce<string | null>((m, c) => (c.checkedAt && (!m || c.checkedAt > m) ? c.checkedAt : m), null)

  return (
    <div className="jbx">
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
        <Illustrated scene="people" title="No company by that name yet" text="We add companies every week. Try part of the name." />
      ) : (
        <ul className="jc-grid">
          {items.map((c) => (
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
                  {c.open > c.here && <span className="jc-num-all">{fmtCount(c.open)} in all</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
