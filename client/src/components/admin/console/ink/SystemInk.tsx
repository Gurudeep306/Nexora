/*
  Admin → Server health under Nexora Ink (docs/redesign/06 §F15).

    Strip      Up for · Memory · Load 1 min · Sessions
    Server     a description list (version, mode, Node.js, machine, heap, load 1/5/15)
    Services   API, database, email, push, code runners, Live: state words,
               latency, and a 24-hour tracker (GET /api/admin/system/services)
    Database   the free plan's budget as two meters, the "projected from" caveat,
               and the top queries in a disclosure table
    Device errors pages that broke on members' devices: reference, page,
               message and stack, the same failure counted together
               (GET /api/admin/client-errors; find one NG-… reference)
    Real users p75 INP, LCP and CLS for 7 days per device and per route, and the
               slowest interactions (GET /api/admin/vitals)
    Danger     owner only: Sign everyone out, after typing the phrase

  Export users lives in Users only. Words in ./system.ts (tested).
*/
import { useState } from 'react'
import { RefreshCw } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Input } from '@/components/sc/input'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import type { AdminMe, DbStats } from '../../types'
import {
  SIGNOUT_SERVER,
  SIGNOUT_TYPED,
  budgetState,
  compact,
  latency,
  ratingWord,
  serviceHourLabel,
  serviceSummary,
  stripFacts,
  toneOf,
  vitalText,
  type Measure,
  type Metric,
  type ServiceHour,
  type ServiceState,
  type SystemInfo,
  type Tone,
} from './system'
import './system-ink.css'

type Service = { id: string; name: string; state: ServiceState; text: string; ms: number | null; at: number; hours?: ServiceHour[] }
type Vitals = {
  days: number
  rows: number
  site: Record<string, Record<Metric, Measure>>
  routes: ({ route: string; device: string; views: number } & Record<Metric, Measure>)[]
  slowest: { route: string; target: string; p75: number; n: number }[]
}
const METRICS: Metric[] = ['INP', 'LCP', 'CLS']
const DEVICE: Record<string, string> = { mobile: 'Phones', desktop: 'Computers', tablet: 'Tablets' }
const hourText = (t: number) => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
const clock = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const n = (v: number) => v.toLocaleString('en-IN')

function Dot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="hli-status" data-tone={tone}>
      <span className="hli-dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  )
}

function Failed({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div className="hli-failed" role="alert">
      <p>{what} couldn't load.</p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

export function SystemInk({ me }: { me: AdminMe }) {
  const sys = useApi(() => api.get<{ system: SystemInfo }>('/api/admin/system'), [], { cacheKey: 'admin:system' })
  const s = sys.data?.system
  return (
    <div className="hli">
      {sys.error && !s ? (
        <Failed what="The server's health" onRetry={() => void sys.refetch()} />
      ) : !s ? (
        <p className="hli-quiet">Reading the server…</p>
      ) : (
        <>
          <div className="hli-strip-row">
            <dl className="hli-strip">
              {stripFacts(s, clock).map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>
                    <span className="hli-v tnum">{f.value}</span> <span className="hli-note">{f.note}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <Button variant="ghost" size="sm" onClick={() => void sys.refetch()} aria-label="Refresh the server's health">
              <Icon icon={RefreshCw} size={16} /> Refresh
            </Button>
          </div>
          <section className="hli-sec" aria-labelledby="hli-server">
            <h2 id="hli-server" className="hli-h">
              Server
            </h2>
            <dl className="hli-kv">
              {(
                [
                  ['Version', s.commit ?? 'Local build'],
                  ['Mode', s.env],
                  ['Node.js', s.node],
                  ['Machine', s.platform],
                  ['App heap', `${n(s.memory.heapUsedMb)} of ${n(s.memory.heapTotalMb)} MB`],
                  ['Machine memory', `${n(s.memory.totalMb - s.memory.freeMb)} of ${n(s.memory.totalMb)} MB in use`],
                  ['Load 1 / 5 / 15 min', s.load.join(' / ')],
                  ['Accounts', s.users === null ? 'Unknown' : n(s.users)],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}
      <Services />
      <Budget />
      <DeviceErrors />
      <RealUsers />
      {me.isOwner && <Danger onDone={() => void sys.refetch()} />}
    </div>
  )
}

function Services() {
  const { data, error, refetch } = useApi(() => api.get<{ services: Service[] }>('/api/admin/system/services'), [])
  return (
    <section className="hli-sec" aria-labelledby="hli-services">
      <h2 id="hli-services" className="hli-h">
        Services
      </h2>
      <p className="hli-sub">Checked now and once an hour. Nothing is sent to anyone: the database answers a one-line query, the rest are read from their settings.</p>
      {error && !data ? (
        <Failed what="The services" onRetry={() => void refetch()} />
      ) : !data ? (
        <p className="hli-quiet">Checking…</p>
      ) : (
        <ul className="hli-list">
          {data.services.map((sv) => (
            <li key={sv.id} className="hli-svc">
              <span className="hli-name">{sv.name}</span>
              <span className="hli-svc-state">
                <Dot tone={toneOf(sv.state)}>{sv.text}</Dot>
                {latency(sv.ms) && sv.id !== 'api' && sv.state !== 'off' && <span className="hli-note tnum"> · {latency(sv.ms)}</span>}
              </span>
              {sv.hours && sv.hours.length > 0 && (
                <span className="hli-tracker">
                  <span className="hli-bars" role="img" aria-label={`${sv.name}, last 24 hours: ${serviceSummary(sv.hours)}`}>
                    {sv.hours.map((h) => (
                      <span key={h.hour} className="hli-bar" data-tone={toneOf(h.state)} data-none={h.state === null || undefined} title={serviceHourLabel(h, hourText)} />
                    ))}
                  </span>
                  <span className="hli-note">{serviceSummary(sv.hours)}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Meter({ label, used, quota, share, warnAt }: { label: string; used: number; quota: number; share: number; warnAt: number }) {
  const pct = Math.min(100, Math.round(share * 100))
  const state = budgetState(share, warnAt)
  return (
    <div className="hli-meter" data-state={state}>
      <div className="hli-meter-top">
        <span>{label}</span>
        <span className="tnum">
          {compact(used)} of {compact(quota)} · {pct}%{state === 'over' ? ' · over the line' : state === 'near' ? ' · getting close' : ''}
        </span>
      </div>
      <div className="hli-track" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${label}: ${pct}% of the free plan`}>
        <span style={{ inlineSize: `${Math.max(pct, 1)}%` }} />
      </div>
    </div>
  )
}

function Budget() {
  const { data, error, refetch } = useApi(() => api.get<DbStats>('/api/admin/db-stats?top=6'), [], { cacheKey: 'admin:db-stats' })
  const hours = (sec: number) => (sec < 3600 ? `${Math.max(1, Math.round(sec / 60))} min` : `${(sec / 3600).toFixed(1)} h`)
  return (
    <section className="hli-sec" aria-labelledby="hli-db">
      <h2 id="hli-db" className="hli-h">
        Database budget
      </h2>
      {error && !data ? (
        <Failed what="The database budget" onRetry={() => void refetch()} />
      ) : !data ? (
        <p className="hli-quiet">Reading the database…</p>
      ) : (
        <>
          <p className="hli-sub">{data.projection.warning ? `Over ${Math.round(data.projection.warnAt * 100)}% of the free plan.` : 'Within the free plan.'}</p>
          <Meter label="Rows read a month" used={data.projection.monthlyReads} quota={data.projection.quota.reads} share={data.projection.share.reads} warnAt={data.projection.warnAt} />
          <Meter label="Rows written a month" used={data.projection.monthlyWrites} quota={data.projection.quota.writes} share={data.projection.share.writes} warnAt={data.projection.warnAt} />
          <p className="hli-note">
            Projected from {hours(data.uptimeSec)} since the server started: {n(data.totals.reads)} rows read{data.detailed ? ' (estimated)' : ' (at least)'}, {n(data.totals.written)} written, {n(data.totals.statements)} statements.
            {data.detailed ? '' : ' Set DB_STATS=1 for scan-aware estimates and the top queries.'}
          </p>
          <details className="hli-details">
            <summary>Top queries by rows read</summary>
            {data.topReads.length === 0 ? (
              <p className="hli-note">{data.detailed ? 'Nothing yet.' : 'Available with DB_STATS=1.'}</p>
            ) : (
              <table className="hli-table">
                <thead>
                  <tr>
                    <th scope="col" className="hli-num">
                      Rows read
                    </th>
                    <th scope="col">Query</th>
                    <th scope="col" className="hli-num">
                      Calls
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.topReads.map((q) => (
                    <tr key={q.sql}>
                      <td className="hli-num">{compact(q.reads)}</td>
                      <td>
                        <code className="hli-sql">{q.sql}</code>
                        {q.scans.length > 0 && <span className="hli-note"> · full scan</span>}
                      </td>
                      <td className="hli-num">{n(q.calls)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </details>
        </>
      )}
    </section>
  )
}

function Vital({ metric, m }: { metric: Metric; m: Measure }) {
  const r = ratingWord(m)
  return (
    <span className="hli-vital">
      <span className="tnum">{vitalText(metric, m)}</span>
      {m.n > 0 && <Dot tone={r.tone}>{r.word}</Dot>}
    </span>
  )
}

type DeviceError = { kind: string; route: string; message: string; stack: string; build: string; ua: string; times: number; refs: string[]; lastAt: number }
const KIND: Record<string, string> = { page: 'Page', app: 'Whole app', chunk: 'Old version', panel: 'Panel' }

function DeviceErrors() {
  const [find, setFind] = useState('')
  const [ref, setRef] = useState('')
  const { data, error, refetch } = useApi(
    () => api.get<{ days: number; errors: DeviceError[] }>('/api/admin/client-errors', { query: ref ? { ref } : { days: 7 } }),
    [ref],
  )
  return (
    <section className="hli-sec" aria-labelledby="hli-errors">
      <h2 id="hli-errors" className="hli-h">
        Device errors
      </h2>
      <p className="hli-sub">Pages that broke on members' devices in the last 7 days. A member's reference (NG-…) finds their report.</p>
      <form
        className="hli-find"
        onSubmit={(e) => {
          e.preventDefault()
          setRef(find.trim().toUpperCase())
        }}
      >
        <label htmlFor="hli-ref" className="sr-only">
          Reference
        </label>
        <Input id="hli-ref" className="hli-ref" value={find} onChange={(e) => setFind(e.target.value)} placeholder="NG-…" spellCheck={false} autoComplete="off" />
        <Button type="submit" variant="outline" size="sm">
          Find
        </Button>
        {ref && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setFind('')
              setRef('')
            }}
          >
            Show all
          </Button>
        )}
      </form>
      {error && !data ? (
        <Failed what="Device errors" onRetry={() => void refetch()} />
      ) : !data ? (
        <p className="hli-quiet">Loading…</p>
      ) : data.errors.length === 0 ? (
        <p className="hli-quiet">{ref ? `No report with the reference ${ref}.` : 'No errors in the last 7 days.'}</p>
      ) : (
        <ul className="hli-errors">
          {data.errors.map((e) => (
            <li key={`${e.kind}:${e.route}:${e.message}`}>
              <details className="hli-details">
                <summary>
                  <code className="hli-sql">{e.route}</code> {e.message}
                  <span className="hli-note tnum">
                    {' '}
                    · {KIND[e.kind] ?? e.kind} · {n(e.times)} {e.times === 1 ? 'time' : 'times'} · last {clock(new Date(e.lastAt).toISOString())}
                  </span>
                </summary>
                <dl className="hli-kv">
                  <div>
                    <dt>References</dt>
                    <dd>{e.refs.slice(0, 8).join(', ')}</dd>
                  </div>
                  <div>
                    <dt>Browser</dt>
                    <dd>{e.ua || 'Unknown'}</dd>
                  </div>
                  <div>
                    <dt>Build</dt>
                    <dd>{e.build || 'Unknown'}</dd>
                  </div>
                </dl>
                {e.stack && <pre className="hli-stack">{e.stack}</pre>}
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function RealUsers() {
  const { data, error, refetch } = useApi(() => api.get<Vitals>('/api/admin/vitals', { query: { days: 7 } }), [])
  return (
    <section className="hli-sec" aria-labelledby="hli-rum">
      <h2 id="hli-rum" className="hli-h">
        Speed for real users
      </h2>
      <p className="hli-sub">The 75th percentile over 7 days, from a quarter of page views. Nothing about the person is stored.</p>
      {error && !data ? (
        <Failed what="Real-user speed" onRetry={() => void refetch()} />
      ) : !data ? (
        <p className="hli-quiet">Loading…</p>
      ) : data.rows === 0 ? (
        <p className="hli-quiet">No readings in the last 7 days yet. They arrive as people use the site.</p>
      ) : (
        <>
          <table className="hli-table">
            <caption className="sr-only">The whole site, by device</caption>
            <thead>
              <tr>
                <th scope="col">Device</th>
                {METRICS.map((m) => (
                  <th key={m} scope="col">
                    {m}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.site).map(([d, ms]) => (
                <tr key={d}>
                  <th scope="row">{DEVICE[d] ?? d}</th>
                  {METRICS.map((m) => (
                    <td key={m}>
                      <Vital metric={m} m={ms[m]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <details className="hli-details">
            <summary>By page ({data.routes.length})</summary>
            <table className="hli-table">
              <thead>
                <tr>
                  <th scope="col">Page</th>
                  <th scope="col" className="hli-wide">
                    Device
                  </th>
                  <th scope="col" className="hli-num hli-wide">
                    Views
                  </th>
                  {METRICS.map((m) => (
                    <th key={m} scope="col">
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.routes.map((r) => (
                  <tr key={`${r.route}:${r.device}`}>
                    <th scope="row">
                      <code className="hli-sql">{r.route}</code>
                    </th>
                    <td className="hli-wide">{DEVICE[r.device] ?? r.device}</td>
                    <td className="hli-num hli-wide">{n(r.views)}</td>
                    {METRICS.map((m) => (
                      <td key={m} className="tnum">
                        {vitalText(m, r[m])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
          {data.slowest.length > 0 && (
            <details className="hli-details">
              <summary>Slowest interactions ({data.slowest.length})</summary>
              <table className="hli-table">
                <thead>
                  <tr>
                    <th scope="col">Page</th>
                    <th scope="col">Element</th>
                    <th scope="col" className="hli-num">
                      INP
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.slowest.map((x) => (
                    <tr key={`${x.route}:${x.target}`}>
                      <th scope="row">
                        <code className="hli-sql">{x.route}</code>
                      </th>
                      <td>
                        <code className="hli-sql">{x.target}</code>
                      </td>
                      <td className="hli-num">{Math.round(x.p75)} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          )}
        </>
      )}
    </section>
  )
}

function Danger({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false)
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null)
  return (
    <section className="hli-sec hli-danger" aria-labelledby="hli-danger">
      <h2 id="hli-danger" className="hli-h">
        Danger zone
      </h2>
      <div className="hli-danger-row">
        <div>
          <p className="hli-name">Sign everyone out</p>
          <p className="hli-sub">Ends every session on every device, except this one. Use it after a leaked password.</p>
        </div>
        <Button variant="outline" className="hli-danger-btn" onClick={() => setOpen(true)}>
          Sign everyone out…
        </Button>
      </div>
      {said && (
        <p className={said.ok ? 'hli-sub' : 'hli-error'} role="status">
          {said.text}
        </p>
      )}
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Sign everyone out?"
        description="Every member and staff member must sign in again. You stay signed in here. This can't be undone."
        actionLabel="Sign everyone out"
        confirmWord={SIGNOUT_TYPED}
        onConfirm={async () => {
          try {
            const r = await api.post<{ removed: number }>('/api/admin/system/signout-all', { confirm: SIGNOUT_SERVER })
            setSaid({ ok: true, text: `Signed out ${n(r.removed)} sessions. You stay signed in here.` })
            onDone()
          } catch (e) {
            setSaid({ ok: false, text: e instanceof ApiError ? e.message : "Couldn't sign everyone out. Try again." })
          }
        }}
      />
    </section>
  )
}
