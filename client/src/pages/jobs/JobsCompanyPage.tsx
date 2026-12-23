/*
  /jobs/companies/<id> — one company (docs/jobs/README.md §13.4, §13.6):
  its logo, what it does, its own careers site, the facts from our records,
  the hiring timeline (openings first seen each month, India marked), and its
  open CSE roles, which can be searched and load a page at a time. Follow keeps
  the company as a saved search, so a new opening reaches the Inbox. "Usually opens in …" is said only from two years or more of
  our own data; before that the page shows just the months we have.
*/
import { PageWait } from '@/components/page/Loading'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowUpRight, Bell, BellRing } from '@/components/icon/lucide'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Illustrated } from '@/components/page/Illustrated'
import { BoxSkeleton, RowsSkeleton } from '@/components/page/Skeletons'
import { useCrumbs } from '@/components/shell/crumbsStore'
import { useApi } from '@/hooks/useApi'
import { CompanyLogo, Facts, JobRow, fmtDate } from './parts'
import { jobsApi } from './jobsApi'
import { useTracker } from './useTracker'
import { useJobsMe } from './useJobsMe'
import { PAGE, useFeed } from './useFeed'
import { AppliedPrompt } from './AppliedPrompt'
import { SearchInput } from '@/components/ui'
import { Segmented } from '@/components/sc/segmented'
import { EMPTY, agoWords, companyHref, fmtCount, hostOf, known, type CompanyDetail, type JobFilters } from './jobsData'
import { StaffAssistant } from './StaffAssistant'
import './jobs.css'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** The last 12 months as a strip of bars: every opening first seen that month, India in the area colour. */
function Timeline({ data }: { data: CompanyDetail['timeline'] }) {
  const months = useMemo(() => {
    const now = new Date()
    const out: { key: string; label: string; opened: number; india: number }[] = []
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const row = data.find((r) => r.month === key)
      out.push({ key, label: MONTHS[d.getMonth()], opened: row?.opened ?? 0, india: row?.india ?? 0 })
    }
    return out
  }, [data])
  const max = Math.max(1, ...months.map((m) => m.opened))
  const years = new Set(data.map((r) => r.month.slice(0, 4))).size
  const busiest = [...months].sort((a, b) => b.opened - a.opened)[0]
  return (
    <figure className="jt">
      <div className="jt-bars" role="img" aria-label={`Openings first seen each month: ${months.map((m) => `${m.label} ${m.opened}`).join(', ')}`}>
        {months.map((m) => (
          <div key={m.key} className="jt-col" title={`${m.label} ${m.key.slice(0, 4)}: ${m.opened} openings, ${m.india} in India`}>
            <span className="jt-n">{m.opened || ''}</span>
            <span className="jt-bar" style={{ blockSize: `${(m.opened / max) * 100}%` }}>
              <span className="jt-bar-in" style={{ blockSize: m.opened ? `${(m.india / m.opened) * 100}%` : 0 }} />
            </span>
            <span className="jt-m">{m.label}</span>
          </div>
        ))}
      </div>
      <figcaption className="jt-cap">
        <span className="jt-key" data-k="india" /> In India <span className="jt-key" /> Elsewhere ·{' '}
        {years >= 2 && busiest.opened > 0 ? `Most openings came in ${busiest.label}, based on what Nexora saw.` : 'From the openings Nexora has seen so far. A pattern is named after two years of records.'}
      </figcaption>
    </figure>
  )
}

/** The company's open roles: in India first when it has some, a search, and more as asked. */
function Roles({ id, india, open }: { id: string; india: number; open: number }) {
  const [where, setWhere] = useState<'india' | 'world'>(india ? 'india' : 'world')
  const [q, setQ] = useState('')
  const f = useMemo<JobFilters>(() => ({ ...EMPTY, company: [id], where, q }), [id, where, q])
  const feed = useFeed(f)
  const tracker = useTracker()
  const me = useJobsMe()
  if (!open) return <p className="jb-note">No open technical roles right now. We check about once an hour.</p>
  return (
    <>
      {open > 6 && (
        <div className="jco-tools">
          <SearchInput containerClassName="jb-search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search these roles" aria-label="Search these roles" />
          {india > 0 && india < open && (
            <Segmented
              size="sm"
              label="Where"
              value={where}
              onValueChange={(v) => setWhere(v as 'india' | 'world')}
              options={[
                { value: 'india', label: `In India · ${fmtCount(india)}` },
                { value: 'world', label: `Everywhere · ${fmtCount(open)}` },
              ]}
            />
          )}
        </div>
      )}
      {feed.error && !feed.data ? (
        <ErrorRow message="Couldn't load the openings." onRetry={feed.refetch} />
      ) : !feed.data ? (
        <RowsSkeleton rows={4} />
      ) : feed.items.length ? (
        <div className="jb-items" data-updating={feed.loading || undefined}>
          {feed.items.map((j) => (
            <JobRow key={j.id} job={j} track={tracker.states[j.id]} match={known(j.skills, me.mine)} hideCompany />
          ))}
        </div>
      ) : (
        <p className="jb-note">No role here matches that.</p>
      )}
      {feed.more && (
        <button type="button" className="jr-btn jco-morebtn" disabled={feed.moreState === 'loading'} onClick={() => void feed.loadMore()}>
          {feed.moreState === 'loading' ? 'Loading…' : feed.moreState === 'error' ? "Couldn't load more. Try again" : `Show ${fmtCount(Math.min(PAGE, feed.total - feed.items.length))} more of ${fmtCount(feed.total)}`}
        </button>
      )}
    </>
  )
}

function Follow({ id, name }: { id: string; name: string }) {
  const me = useJobsMe()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const query = new URLSearchParams({ where: 'world', company: id }).toString()
  const on = me.searches.find((s) => s.query === query)
  const flip = async () => {
    if (!me.signedIn) return navigate(`/auth?next=${encodeURIComponent(companyHref(id))}`)
    setBusy(true)
    setErr(null)
    try {
      if (on) await me.removeSearch(on.id)
      else await me.saveSearch(name, query, true)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <span className="jco-follow">
      <button type="button" className="jb-keep" data-on={on ? true : undefined} aria-pressed={!!on} disabled={busy} onClick={() => void flip()} title={on ? 'New openings reach your Inbox' : 'Hear when this company posts a new opening'}>
        {on ? <BellRing aria-hidden="true" /> : <Bell aria-hidden="true" />}
        <span>{on ? 'Following' : 'Follow'}</span>
      </button>
      {err && <small role="alert">{err}</small>}
    </span>
  )
}

export default function JobsCompanyPage() {
  const { id = '' } = useParams()
  const d = useApi(() => jobsApi.company(id), [id], { cacheKey: `jobs:company:${id}` })
  const c = d.data?.company
  useCrumbs(c ? [{ label: 'Companies', to: '/jobs/companies' }, { label: c.name }] : null)

  if (d.error && !d.data) {
    return (
      <div className="jbx jb-page">
        {/not found/i.test(d.error) ? (
          <Illustrated scene="people" title="We don't read this company yet" text="Check the spelling, or browse every company we read.">
            <Link className="jb-open-full" to="/jobs/companies">
              All companies
            </Link>
          </Illustrated>
        ) : (
          <ErrorRow message="Couldn't load this company." onRetry={d.refetch} />
        )}
      </div>
    )
  }
  if (!d.data || !c) {
    return (
      <div className="jbx jb-page" aria-busy="true">
        <PageWait label="Loading the company" />
        <BoxSkeleton className="h-28" />
        <RowsSkeleton rows={6} className="pt-6" />
      </div>
    )
  }
  const f = d.data.facts
  const site = c.careers_url || (c.domain ? `https://${c.domain}` : null)
  return (
    <div className="jbx jb-page jco">
      <StaffAssistant />
      <header className="jco-head">
        <CompanyLogo id={c.id} name={c.name} size="lg" />
        <div className="jco-text">
          <h1 className="jco-name">{c.name}</h1>
          {c.about && <p className="jco-about">{c.about}</p>}
          <p className="jco-line">
            {c.hq && <span>{c.hq}</span>}
            {c.domain && <span>{c.domain}</span>}
            <span>Checked {agoWords(c.checkedAt)}</span>
          </p>
        </div>
        <div className="jco-acts">
        <Follow id={c.id} name={c.name} />
        {site && (
          <a className="jco-site" href={site} target="_blank" rel="noopener noreferrer">
            <span className="jco-site-main">
              Careers site <ArrowUpRight aria-hidden="true" />
            </span>
            <span className="jco-site-host">{hostOf(site)}</span>
          </a>
        )}
        </div>
      </header>

      <div className="jco-stats">
        <div className="jco-stat">
          <span className="jco-stat-n">{fmtCount(f.open)}</span>
          <span className="jco-stat-l">open roles</span>
        </div>
        <div className="jco-stat">
          <span className="jco-stat-n">{fmtCount(f.india)}</span>
          <span className="jco-stat-l">in India</span>
        </div>
        <div className="jco-stat">
          <span className="jco-stat-n">{fmtCount(f.closedLast30)}</span>
          <span className="jco-stat-l">closed in 30 days</span>
        </div>
        <div className="jco-stat">
          <span className="jco-stat-n">{f.medianAgeDays != null ? fmtCount(f.medianAgeDays) : '—'}</span>
          <span className="jco-stat-l">days, an opening’s typical age</span>
        </div>
      </div>

      <section className="jb-block" aria-labelledby="jco-open">
        <h2 id="jco-open" className="jb-block-title">
          Open roles <span className="jco-count">{fmtCount(f.open)}</span>
        </h2>
        <Roles key={c.id} id={c.id} india={f.india} open={f.open} />
      </section>

      <section className="jb-block jco-card" aria-labelledby="jco-tl">
        <h2 id="jco-tl" className="jb-block-title">
          Hiring timeline
        </h2>
        <Timeline data={d.data.timeline} />
      </section>

      <section className="jb-block" aria-labelledby="jco-facts">
        <h2 id="jco-facts" className="jb-block-title">
          About our records
        </h2>
        <Facts
          items={[
            { label: 'Read from', value: c.ats_kind ? `${c.ats_kind.split(',').map((k) => k[0].toUpperCase() + k.slice(1)).join(', ')} job feed` : null },
            { label: 'First seen', value: f.since ? fmtDate(`${f.since}-01`, true).replace(/^\d+ /, '') : null },
            { label: 'Website', value: c.domain },
          ]}
        />
      </section>
      <AppliedPrompt />
    </div>
  )
}
