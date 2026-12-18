/*
  Admin → Dashboard under Nexora Ink (docs/redesign/06 F2). Answers "Is
  NexoraGuru healthy and growing, and does anything need me?":

    1. Needs you   one line of links, or "Nothing needs you."
    2. Quick       find a member, and the four jobs people come here for
    3. KPI cards   members · active today · code judged · GATE answers, each
                   with its 30-day sparkline and the change on the week before
                   (Stripe and shadcn/ui "section cards"; Tremor's spark idea)
    4. One chart   the card you pick (Plausible's pattern), with its table
    5. Two columns recent sign-ups · budgets
    6. Speed       real users' p75 INP / LCP / CLS this week
  Research: docs/redesign/polish/research/admin.md.

  Every number comes from the existing APIs (/api/admin/overview,
  /api/admin/db-stats, /api/admin/vitals); nothing is invented. The chart
  is Recharts (MIT, installed) in ink only; numbers change with NumberFlow
  (@number-flow/react, MIT, installed).
*/
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import NumberFlow from '@number-flow/react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, Flag, Megaphone, Search } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { adminPath } from '../addresses'
import { Avatar } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { formatCompact, formatNumber } from '@/lib/utils'
import { ago } from '../../format'
import './dashboard-ink.css'
import type { DbStats, Overview } from '../../types'

type Vital = { p75: number | null; n: number; rating: string | null }
type Vitals = { days: number; rows: number; site: Record<string, { INP: Vital; LCP: Vital; CLS: Vital }> }

function Retry({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <p className="adi-fail" role="status">
      Couldn't load {what}.{' '}
      <button type="button" className="adi-linkbtn" onClick={onRetry}>
        Try again
      </button>
    </p>
  )
}

function NeedsYou({ t, onGo }: { t: Overview['totals']; onGo: (id: string) => void }) {
  const items: { label: string; to: string }[] = []
  if (t.open_reports > 0) items.push({ label: `${formatNumber(t.open_reports)} ${t.open_reports === 1 ? 'report' : 'reports'} waiting`, to: 'moderation' })
  if (t.errors24h > 0) items.push({ label: `${formatNumber(t.errors24h)} server ${t.errors24h === 1 ? 'error' : 'errors'} today`, to: 'system' })
  if (!items.length) return <p className="adi-needs adi-needs--calm">Nothing needs you.</p>
  return (
    <p className="adi-needs">
      <span className="adi-needs-dot" aria-hidden="true" />
      {items.map((it, i) => (
        <span key={it.to}>
          {i > 0 && <span className="adi-sep"> · </span>}
          <button type="button" className="adi-linkbtn" onClick={() => onGo(it.to)}>
            {it.label}
          </button>
        </span>
      ))}
    </p>
  )
}

type MetricId = 'members' | 'active' | 'judged' | 'gate'
interface Metric {
  id: MetricId
  label: string
  value: number
  foot: string
  series: number[]
  /** What one point of the chart is. */
  unit: string
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + (b || 0), 0)

/** The last 7 days against the 7 before them, in words ("Up 4 on last week"). */
function weekChange(series: number[], mean = false): { text: string; trend: 'up' | 'down' | 'flat' } {
  const now = sum(series.slice(-7))
  const before = sum(series.slice(-14, -7))
  const d = mean ? Math.round((now - before) / 7) : now - before
  if (d === 0) return { text: 'Same as last week', trend: 'flat' }
  return { text: `${d > 0 ? 'Up' : 'Down'} ${formatNumber(Math.abs(d))} on last week`, trend: d > 0 ? 'up' : 'down' }
}

/** The four key numbers. Counts labelled "last 30 days" are the sums of the 30-day series. */
function metricsOf(data: Overview): Metric[] {
  const t = data.totals
  return [
    { id: 'members', label: 'Members', value: t.users, foot: `${formatNumber(t.signups7)} joined this week`, series: data.series.signups, unit: 'Sign-ups' },
    { id: 'active', label: 'Active today', value: t.dau, foot: `${formatNumber(t.wau)} this week`, series: data.series.dau, unit: 'Active members' },
    { id: 'judged', label: 'Code judged', value: sum(data.series.submissions), foot: 'last 30 days', series: data.series.submissions, unit: 'Runs judged' },
    { id: 'gate', label: 'GATE answers', value: sum(data.series.gate), foot: 'last 30 days', series: data.series.gate, unit: 'GATE answers' },
  ]
}

function Spark({ series }: { series: number[] }) {
  const data = series.map((v, i) => ({ i, v }))
  return (
    <div className="adi-spark" aria-hidden="true" inert>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <Area type="monotone" dataKey="v" stroke="var(--link)" strokeWidth={1.5} fill="var(--link)" fillOpacity={0.1} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function Cards({ metrics, pick, onPick }: { metrics: Metric[]; pick: MetricId; onPick: (m: MetricId) => void }) {
  return (
    <div className="adi-cards" role="group" aria-label="Key numbers; pick one to chart it">
      {metrics.map((m) => {
        const ch = weekChange(m.series, m.id === 'active')
        return (
          <button key={m.id} type="button" className="adi-card" aria-pressed={pick === m.id} onClick={() => onPick(m.id)}>
            <span className="adi-card-label">{m.label}</span>
            <NumberFlow value={m.value} className="adi-card-n" />
            <span className="adi-card-trend" data-trend={ch.trend}>
              {ch.text}
            </span>
            <span className="adi-card-foot">{m.foot}</span>
            <Spark series={m.series} />
          </button>
        )
      })}
    </div>
  )
}

function Quick({ onGo, reports }: { onGo: (id: string) => void; reports: number }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const find = (e: FormEvent) => {
    e.preventDefault()
    const v = q.trim()
    navigate(v ? `${adminPath('users')}?q=${encodeURIComponent(v)}` : adminPath('users'))
  }
  return (
    <section className="adi-quick" aria-label="Quick actions">
      <form role="search" className="adi-find" onSubmit={find}>
        <Icon icon={Search} size={16} className="adi-find-icon" />
        <label htmlFor="adi-find-q" className="sr-only">
          Find a member
        </label>
        <input id="adi-find-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a member" title="Search by name, username or email" autoComplete="off" />
        <button type="submit" className="adi-find-go">
          Find
        </button>
      </form>
      <div className="adi-actions">
        <button type="button" className="adi-action" onClick={() => onGo('moderation')}>
          <Icon icon={Flag} size={16} /> Review reports{reports > 0 ? ` (${formatNumber(reports)})` : ''}
        </button>
        <button type="button" className="adi-action" onClick={() => onGo('announcements')}>
          <Icon icon={Megaphone} size={16} /> Post an announcement
        </button>
        <button type="button" className="adi-action" onClick={() => onGo('system')}>
          <Icon icon={Activity} size={16} /> Server health
        </button>
      </div>
    </section>
  )
}

const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

function Chart({ days, metric }: { days: string[]; metric: Metric }) {
  const [table, setTable] = useState(false)
  const data = days.map((d, i) => ({ d, v: metric.series[i] ?? 0 }))
  const empty = metric.series.filter((v) => v > 0).length < 3
  const title = `${metric.unit} per day`
  return (
    <section className="adi-block" aria-labelledby="adi-chart">
      <div className="adi-block-head">
        <h2 id="adi-chart" className="adi-h2">
          {title}
        </h2>
        <span className="adi-spacer" />
        <span className="adi-fact">Last 30 days · {formatNumber(sum(metric.series))} in all</span>
        <button type="button" className="adi-linkbtn" aria-pressed={table} onClick={() => setTable((v) => !v)}>
          {table ? 'Show as chart' : 'Show as table'}
        </button>
      </div>
      {empty && <p className="adi-note">Charts fill in after a few days of activity.</p>}
      {table ? (
        <div className="adi-tablewrap">
          <table className="adi-table">
            <caption className="sr-only">{title}, last 30 days</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">{metric.unit}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.d}>
                  <th scope="row">{day(r.d)}</th>
                  <td className="tnum">{formatNumber(r.v)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="adi-chart" role="img" aria-label={`${title}, last 30 days. Today: ${formatNumber(metric.series.at(-1) ?? 0)}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid vertical={false} stroke="var(--hair)" />
              <XAxis dataKey="d" tickFormatter={day} interval="preserveStartEnd" minTickGap={28} tickLine={false} axisLine={false} tick={{ fill: 'var(--text-2)', fontSize: 12 }} dy={6} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={44} tick={{ fill: 'var(--text-2)', fontSize: 12 }} tickFormatter={(v: number) => formatCompact(v)} />
              <Tooltip
                cursor={{ stroke: 'var(--hair)' }}
                contentStyle={{ background: 'var(--surface-3)', border: 0, borderRadius: 6, color: 'var(--text)', boxShadow: 'var(--shadow-float)', fontSize: 13 }}
                labelFormatter={(d) => day(String(d))}
                formatter={(v) => [formatNumber(Number(v)), metric.unit]}
              />
              <Area type="monotone" dataKey="v" stroke="var(--link)" strokeWidth={2} fill="var(--link)" fillOpacity={0.12} isAnimationActive={false} activeDot={{ r: 4, fill: 'var(--link)', stroke: 'var(--bg)' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

function Meter({ label, used, quota, share }: { label: string; used: number; quota: number; share: number }) {
  const pct = Math.min(100, Math.round(share * 100))
  const high = share >= 0.8
  return (
    <div className="adi-meter" data-high={high || undefined}>
      <div className="adi-meter-top">
        <span>{label}</span>
        <span className="tnum adi-meter-n">
          {formatCompact(used)} of {formatCompact(quota)} · {pct}%{high && ' · High'}
        </span>
      </div>
      <div className="adi-meter-track" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${label}, ${pct}% of the free plan`}>
        <div className="adi-meter-fill" style={{ inlineSize: `${Math.max(pct, 1)}%` }} />
      </div>
    </div>
  )
}

function Budgets({ t }: { t: Overview['totals'] }) {
  const { data, error, refetch } = useApi(() => api.get<DbStats>('/api/admin/db-stats?top=6'), [], { cacheKey: 'admin:db-stats' })
  return (
    <section className="adi-block" aria-labelledby="adi-budgets">
      <h2 id="adi-budgets" className="adi-h2">
        Budgets
      </h2>
      {error ? (
        <Retry what="the database budget" onRetry={refetch} />
      ) : !data ? (
        <div className="adi-skel" style={{ blockSize: 96 }} />
      ) : (
        <>
          <Meter label="Database rows read a month" used={data.projection.monthlyReads} quota={data.projection.quota.reads} share={data.projection.share.reads} />
          <Meter label="Database rows written a month" used={data.projection.monthlyWrites} quota={data.projection.quota.writes} share={data.projection.share.writes} />
        </>
      )}
      <p className="adi-row-fact">
        AI tutor: {formatNumber(t.ai_users7)} {t.ai_users7 === 1 ? 'person' : 'people'} · {formatCompact(t.ai_tokens)} tokens in 7 days
      </p>
    </section>
  )
}

function Recent({ data, onOpenUser, onGo }: { data: Overview; onOpenUser: (u: string) => void; onGo: (id: string) => void }) {
  return (
    <section className="adi-block" aria-labelledby="adi-recent">
      <div className="adi-block-head">
        <h2 id="adi-recent" className="adi-h2">
          Recent sign-ups
        </h2>
        <span className="adi-spacer" />
        <button type="button" className="adi-linkbtn" onClick={() => onGo('users')}>
          All users
        </button>
      </div>
      {data.recentSignups.length === 0 ? (
        <p className="adi-note">No one has joined yet.</p>
      ) : (
        <ul className="adi-rows">
          {data.recentSignups.slice(0, 5).map((u) => (
            <li key={u.username}>
              <button type="button" className="adi-row" onClick={() => onOpenUser(u.username)}>
                <Avatar seed={u.username} avatar={u.avatar} src={u.avatar_url} name={u.display_name || u.username} size="sm" />
                <span className="adi-row-text">
                  <span className="adi-row-name">{u.display_name || u.username}</span>
                  <span className="adi-row-sub">
                    @{u.username}
                    {u.role !== 'member' && ` · ${u.role.charAt(0).toUpperCase()}${u.role.slice(1)}`}
                  </span>
                </span>
                <span className="adi-row-time tnum">{ago(u.created_at)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {data.online && <p className="adi-row-fact">{formatNumber(data.online.length)} signed in right now</p>}
    </section>
  )
}

const MS = (v: number | null) => (v == null ? '—' : v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${Math.round(v)} ms`)

function Speed({ onGo }: { onGo: (id: string) => void }) {
  const { data, error, refetch } = useApi(() => api.get<Vitals>('/api/admin/vitals?days=7'), [], { cacheKey: 'admin:vitals:7' })
  const phone = data?.site?.mobile
  const desk = data?.site?.desktop
  const rows: [string, Vitals['site'][string] | undefined][] = [
    ['Phones', phone],
    ['Computers', desk],
  ]
  return (
    <section className="adi-block" aria-labelledby="adi-speed">
      <div className="adi-block-head">
        <h2 id="adi-speed" className="adi-h2">
          Speed for real users
        </h2>
        <span className="adi-spacer" />
        <span className="adi-fact">p75, last 7 days</span>
        <button type="button" className="adi-linkbtn" onClick={() => onGo('system')}>
          Server health
        </button>
      </div>
      {error ? (
        <Retry what="speed" onRetry={refetch} />
      ) : !data ? (
        <div className="adi-skel" style={{ blockSize: 64 }} />
      ) : !data.rows ? (
        <p className="adi-note">No visits measured yet this week.</p>
      ) : (
        <table className="adi-table adi-speed">
          <thead>
            <tr>
              <th scope="col">Device</th>
              <th scope="col">Response (INP)</th>
              <th scope="col">Largest paint (LCP)</th>
              <th scope="col">Layout shift (CLS)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, m]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td className="tnum" data-rating={m?.INP.rating ?? undefined}>
                  {MS(m?.INP.p75 ?? null)}
                </td>
                <td className="tnum" data-rating={m?.LCP.rating ?? undefined}>
                  {MS(m?.LCP.p75 ?? null)}
                </td>
                <td className="tnum" data-rating={m?.CLS.rating ?? undefined}>
                  {m?.CLS.p75 == null ? '—' : m.CLS.p75.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export function DashboardInk({ onOpenUser, onGo }: { onOpenUser: (u: string) => void; onGo: (id: string) => void }) {
  const { data, error, refetch } = useApi(() => api.get<Overview>('/api/admin/overview'), [], { cacheKey: 'admin:overview' })
  const [pick, setPick] = useState<MetricId>('active')
  if (error && !data) return <Retry what="the dashboard" onRetry={refetch} />
  if (!data)
    return (
      <div aria-busy="true" className="adi">
        <div className="adi-skel" style={{ blockSize: 20, inlineSize: 220 }} />
        <div className="adi-skel" style={{ blockSize: 96 }} />
        <div className="adi-skel" style={{ blockSize: 240 }} />
      </div>
    )
  const t = data.totals
  const metrics = metricsOf(data)
  const metric = metrics.find((m) => m.id === pick) ?? metrics[0]!
  return (
    <div className="adi">
      <NeedsYou t={t} onGo={onGo} />
      <Quick onGo={onGo} reports={t.open_reports} />
      <Cards metrics={metrics} pick={metric.id} onPick={setPick} />
      <Chart key={metric.id} days={data.days} metric={metric} />
      <div className="adi-two">
        <Recent data={data} onOpenUser={onOpenUser} onGo={onGo} />
        <Budgets t={t} />
      </div>
      <Speed onGo={onGo} />
    </div>
  )
}
