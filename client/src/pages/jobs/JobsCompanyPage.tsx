/*
  /jobs/companies/<id> — one company (docs/jobs/README.md §13.4, §13.6):
  its logo, what it does, its own careers site, the facts from our records,
  the hiring timeline (openings first seen each month, India marked), and its
  open CSE roles. "Usually opens in …" is said only from two years or more of
  our own data; before that the page shows just the months we have.
*/
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight } from '@/components/icon/lucide'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Illustrated } from '@/components/page/Illustrated'
import { BoxSkeleton, RowsSkeleton } from '@/components/page/Skeletons'
import { useCrumbs } from '@/components/shell/crumbsStore'
import { useApi } from '@/hooks/useApi'
import { CompanyLogo, Facts, JobRow, fmtDate } from './parts'
import { jobsApi } from './jobsApi'
import { useTracker } from './useTracker'
import { agoWords, fmtCount, hostOf, type CompanyDetail } from './jobsData'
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

export default function JobsCompanyPage() {
  const { id = '' } = useParams()
  const d = useApi(() => jobsApi.company(id), [id], { cacheKey: `jobs:company:${id}` })
  const tracker = useTracker()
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
        {site && (
          <a className="jco-site" href={site} target="_blank" rel="noopener noreferrer">
            <span className="jco-site-main">
              Careers site <ArrowUpRight aria-hidden="true" />
            </span>
            <span className="jco-site-host">{hostOf(site)}</span>
          </a>
        )}
      </header>

      <div className="jco-stats">
        <div className="jco-stat">
          <span className="jco-stat-n">{fmtCount(f.open)}</span>
          <span className="jco-stat-l">open CSE roles</span>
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
          <span className="jco-stat-n">{f.medianAgeDays != null ? `${f.medianAgeDays}d` : '—'}</span>
          <span className="jco-stat-l">typical age of an opening</span>
        </div>
      </div>

      <section className="jb-block jco-card" aria-labelledby="jco-tl">
        <h2 id="jco-tl" className="jb-block-title">
          Hiring timeline
        </h2>
        <Timeline data={d.data.timeline} />
      </section>

      <section className="jb-block" aria-labelledby="jco-open">
        <h2 id="jco-open" className="jb-block-title">
          Open roles <span className="jco-count">{fmtCount(d.data.openings.length)}</span>
        </h2>
        {d.data.openings.length ? (
          <div className="jb-items">
            {d.data.openings.map((j) => (
              <JobRow key={j.id} job={j} saved={!!tracker.states[j.id]} hideCompany />
            ))}
          </div>
        ) : (
          <p className="jb-note">No open computer science roles right now. We check about once an hour.</p>
        )}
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
    </div>
  )
}
