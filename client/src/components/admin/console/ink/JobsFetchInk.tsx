/*
  Admin → Jobs → Fetching (src/jobs/run.js queue; docs/jobs/research/fetching.md §4.4).
  The fetcher runs by itself: every company is read about once an hour, sooner
  when its openings change, later when quiet. Here staff see it working and
  steer it: Fetch everything now (with a live count and the time left), fetch
  one job system's companies, pause and resume, and how often a company is
  read. One company is fetched from Companies → Run now.
  Built from the site's kit (shadcn/ui on Base UI, MIT): Button, Dropdown,
  Progress.
*/
import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RefreshCw } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Dropdown } from '@/components/sc/dropdown'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { ago } from '../../format'

interface FetchStatus {
  paused: boolean
  baseMinutes: number
  concurrency: number
  running: { id: string; name: string; kind: string; since: string }[]
  queue: { active: number; due: number; asked: number; broken: number; failing: number }
  lastHour: { runs?: number; ok?: number; seen?: number; added?: number; updated?: number; closed?: number }
  open: { n?: number; tech?: number; india?: number }
  pass: { label: string; startedAt: string; finishedAt: string | null; total: number; done: number; failed: number; etaSeconds: number | null } | null
  hostLimits: Record<string, number>
}

const nf = new Intl.NumberFormat('en-IN')
const SOURCES: { kind: string; label: string }[] = [
  { kind: 'greenhouse', label: 'Greenhouse' },
  { kind: 'lever', label: 'Lever' },
  { kind: 'ashby', label: 'Ashby' },
  { kind: 'smartrecruiters', label: 'SmartRecruiters' },
  { kind: 'workable', label: 'Workable' },
  { kind: 'workday', label: 'Workday' },
  { kind: 'oracle', label: 'Oracle' },
  { kind: 'amazon', label: 'amazon.jobs' },
]
const EVERY = [
  { v: 30, label: 'Every 30 minutes' },
  { v: 60, label: 'Every hour' },
  { v: 120, label: 'Every 2 hours' },
  { v: 240, label: 'Every 4 hours' },
  { v: 720, label: 'Every 12 hours' },
]
const AT_ONCE = [4, 6, 8, 10, 12]

function eta(s: number | null) {
  if (s == null) return 'working it out…'
  if (s < 60) return 'under a minute'
  const m = Math.round(s / 60)
  return m < 60 ? `about ${m} min` : `about ${Math.floor(m / 60)} h ${m % 60} min`
}

export function FetchTab({ onChange }: { onChange: () => void }) {
  const st = useApi(() => api.get<FetchStatus>('/api/jobs/admin/fetch'), [], { cacheKey: 'admin:jobs:fetch' })
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const s = st.data
  const live = !!s && (s.running.length > 0 || (!!s.pass && !s.pass.finishedAt))
  // Poll while something is running, gently otherwise.
  const refetch = useRef(st.refetch)
  useEffect(() => {
    refetch.current = st.refetch
  })
  useEffect(() => {
    const t = setInterval(() => refetch.current(), live ? 3000 : 15000)
    return () => clearInterval(t)
  }, [live])

  const act = async (key: string, body: object) => {
    setBusy(key)
    setError(null)
    try {
      await api.post('/api/jobs/admin/fetch', body)
      st.refetch()
      onChange()
    } catch (e) {
      setError(`${(e as Error).message || 'Something went wrong.'} Try again.`)
    } finally {
      setBusy(null)
    }
  }

  if (st.error && !s) return <p className="jbk-error" role="alert">Couldn't load the fetcher: {st.error}</p>
  if (!s) return <div className="jbk-skel" />
  const pct = s.pass ? Math.round((s.pass.done / Math.max(1, s.pass.total)) * 100) : 0

  return (
    <>
      <section className="jbk-part" aria-labelledby="jbf-now">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbf-now">Fetching</h2>
            <p>
              {s.paused
                ? 'Paused: nothing is read by itself until you resume. Fetch buttons still work.'
                : `Runs by itself: each company about ${EVERY.find((e) => e.v === s.baseMinutes)?.label.toLowerCase() ?? `every ${s.baseMinutes} minutes`}, sooner when its openings change, later when quiet. Technical roles only.`}
            </p>
          </div>
          <div className="jbk-acts">
            <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void act('pause', { action: s.paused ? 'resume' : 'pause' })}>
              {s.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />} {s.paused ? 'Resume' : 'Pause'}
            </Button>
            <Button size="sm" disabled={!!busy || live} onClick={() => void act('all', { action: 'all' })}>
              <RefreshCw aria-hidden="true" /> {busy === 'all' ? 'Starting…' : 'Fetch everything now'}
            </Button>
          </div>
        </div>
        {error && <p className="jbk-error" role="alert">{error}</p>}
        {s.pass && (
          <div className="jbf-pass" role="status" aria-live="polite">
            <div className="jbf-pass-head">
              <strong>{s.pass.label}</strong>
              <span>
                {s.pass.finishedAt
                  ? `Done ${ago(s.pass.finishedAt)}: ${nf.format(s.pass.done)} read${s.pass.failed ? `, ${nf.format(s.pass.failed)} failed` : ''}.`
                  : `${nf.format(s.pass.done)} of ${nf.format(s.pass.total)} · ${eta(s.pass.etaSeconds)} left${s.pass.failed ? ` · ${nf.format(s.pass.failed)} failed` : ''}`}
              </span>
            </div>
            <div className="jbf-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Fetch progress">
              <span style={{ inlineSize: `${pct}%` }} />
            </div>
          </div>
        )}
        <dl className="jbk-stats">
          <div><dt>Open technical openings</dt><dd>{nf.format(s.open.n ?? 0)}</dd></div>
          <div><dt>In India</dt><dd>{nf.format(s.open.india ?? 0)}</dd></div>
          <div><dt>Reading now</dt><dd>{nf.format(s.running.length)} <small>of {s.concurrency}</small></dd></div>
          <div><dt>Waiting their turn</dt><dd>{nf.format(s.queue.due)}</dd></div>
          <div><dt>Reads in the last hour</dt><dd>{nf.format(s.lastHour.runs ?? 0)}</dd></div>
          <div><dt>Added · changed · closed (hour)</dt><dd className="jbf-small">{nf.format(s.lastHour.added ?? 0)} · {nf.format(s.lastHour.updated ?? 0)} · {nf.format(s.lastHour.closed ?? 0)}</dd></div>
          <div><dt>Failing feeds</dt><dd data-warn={s.queue.failing > 0 || undefined}>{nf.format(s.queue.failing)}</dd></div>
        </dl>
        {s.running.length > 0 && (
          <ul className="jbf-running" aria-label="Reading now">
            {s.running.map((r) => (
              <li key={r.id}>
                <span className="jbk-dot" aria-hidden="true" data-live />
                {r.name} <span className="jbk-sub">{r.kind} · since {ago(r.since)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="jbk-part" aria-labelledby="jbf-src">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbf-src">Fetch one job system</h2>
            <p>Puts every company on that system at the front of the queue. Each system is read a few companies at a time (Workday and amazon.jobs one at a time), so no site sees a burst.</p>
          </div>
        </div>
        <div className="jbf-sources">
          {SOURCES.map((x) => (
            <Button key={x.kind} size="sm" variant="outline" disabled={!!busy} onClick={() => void act(`src:${x.kind}`, { action: 'source', kind: x.kind })}>
              {busy === `src:${x.kind}` ? 'Queuing…' : x.label}
            </Button>
          ))}
        </div>
      </section>

      <section className="jbk-part" aria-labelledby="jbf-set">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbf-set">How often</h2>
            <p>Reading more often finds new openings sooner but asks the job sites more. An hour is the usual choice.</p>
          </div>
        </div>
        <div className="jbk-form-two">
          <label className="jbf-field">
            <span>Read each company</span>
            <Dropdown value={String(s.baseMinutes)} onChange={(e) => void act('every', { action: 'settings', baseMinutes: Number(e.target.value) })} aria-label="Read each company">
              {EVERY.map((e) => (
                <option key={e.v} value={String(e.v)}>{e.label}</option>
              ))}
            </Dropdown>
          </label>
          <label className="jbf-field">
            <span>Companies read at once</span>
            <Dropdown value={String(s.concurrency)} onChange={(e) => void act('conc', { action: 'settings', concurrency: Number(e.target.value) })} aria-label="Companies read at once">
              {AT_ONCE.map((n) => (
                <option key={n} value={String(n)}>{n} at once</option>
              ))}
            </Dropdown>
          </label>
        </div>
      </section>
    </>
  )
}
