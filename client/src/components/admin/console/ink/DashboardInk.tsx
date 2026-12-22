/*
  Admin → Dashboard (docs/redesign/polish/research/admin-premium.md). Answers
  "does anything need me, and is NexoraGuru growing?", in this order:

    1. Needs you   reports, page errors, server errors and who is here now, in
                   one card; each part opens its section
    2. Growth      four numbers over 7, 30 or 90 days, each against the same
                   number of days before; pick one to chart it, with the days
                   before as a dashed line (Stripe, Plausible)
    3. Coming back weekly cohorts (PostHog's retention table), what new members
                   do in their first month, and the subjects being practised
    4. Lists       newest members · latest staff actions
    5. Upkeep      speed for real users · database and AI budgets

  Every number comes from /api/admin/overview, /overview/insights, /attention,
  /db-stats, /vitals and /audit. The range is in the address (?range=7|30|90).
*/
import { useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Bug, CheckCircle2, ChevronRight, Code2, Flag, GraduationCap, Server, TriangleAlert, UserPlus, Wifi, Zap, type LucideIcon } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import type { AreaHue } from '@/components/ink/areas'
import { Segmented } from '@/components/sc/segmented'
import { Avatar } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { formatCompact, formatNumber } from '@/lib/utils'
import { ago } from '../../format'
import type { AuditEntry, DbStats, Insights, Overview } from '../../types'
import type { Attention } from './attention'
import { sentence } from './audit'
import { RANGES, changeOf, percent, rangeFrom, shade, subjectName, sum, type Range } from './dashboard'
import { TrendChart, dayText } from './TrendChart'
import './dashboard-ink.css'

type Vital = { p75: number | null; n: number; rating: string | null }
type Vitals = { days: number; rows: number; site: Record<string, { INP: Vital; LCP: Vital; CLS: Vital }> }

function Retry({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <p className="adi-note" role="status">
      Couldn't load {what}.{' '}
      <button type="button" className="adi-linkbtn" onClick={onRetry}>
        Try again
      </button>
    </p>
  )
}

function Block({ id, title, line, action, children }: { id: string; title: string; line?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="adi-block" aria-labelledby={id}>
      <div className="adi-block-head">
        <div>
          <h2 id={id} className="adi-h2">
            {title}
          </h2>
          {line && <p className="adi-line">{line}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/** The first card: what an admin checks before anything else. */
function NeedsYou({ data, attention, onGo, can }: { data: Overview; attention: Attention | null; onGo: (id: string) => void; can: (id: string) => boolean }) {
  const t = data.totals
  const reports = attention?.reports ?? t.open_reports
  const errors = attention?.deviceErrors ?? null
  const here = t.online
  type Cell = { id: string; label: string; n: number | null; icon: LucideIcon; to: string; state: 'ok' | 'warn' | 'info'; line: string }
  const all: Cell[] = [
    { id: 'reports', label: 'Reports waiting', n: reports, icon: Flag, to: 'moderation', state: reports > 0 ? 'warn' : 'ok', line: reports > 0 ? 'Review in Moderation' : 'All clear' },
    { id: 'errors', label: 'Page errors', n: errors, icon: Bug, to: 'errors', state: errors ? 'warn' : errors === 0 ? 'ok' : 'info', line: errors == null ? 'Checking…' : errors ? 'Open, last 7 days' : 'All clear' },
    { id: 'server', label: 'Server errors', n: t.errors24h, icon: Server, to: 'system', state: t.errors24h > 0 ? 'warn' : 'ok', line: t.errors24h > 0 ? 'Last 24 hours' : 'All clear' },
    { id: 'online', label: 'Here now', n: here, icon: Wifi, to: 'users', state: 'info', line: `${formatNumber(t.wau)} active this week` },
  ]
  const cells = all.filter((c) => can(c.to))
  const needs = cells.filter((c) => c.state === 'warn').length
  return (
    <section className="adi-needs" aria-labelledby="adi-needs-h">
      <h2 id="adi-needs-h" className="sr-only">
        {needs ? `${needs} ${needs === 1 ? 'thing needs' : 'things need'} you` : 'Nothing needs you'}
      </h2>
      <ul className="adi-needs-grid">
        {cells.map((c) => (
          <li key={c.id}>
            <button type="button" className="adi-need" data-state={c.state} onClick={() => onGo(c.to)}>
              <span className="adi-need-top">
                <Icon icon={c.icon} size={16} className="adi-need-icon" />
                <span className="adi-need-label">{c.label}</span>
                <Icon icon={ChevronRight} size={16} className="adi-need-go" />
              </span>
              <span className="adi-need-n tnum">{c.n == null ? '–' : formatNumber(c.n)}</span>
              <span className="adi-need-line">
                {c.state !== 'info' && <Icon icon={c.state === 'warn' ? TriangleAlert : CheckCircle2} size={16} />}
                {c.line}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

type MetricId = 'active' | 'joined' | 'gate' | 'judged'
interface Metric {
  id: MetricId
  label: string
  value: number
  before: number
  series: number[]
  previous: number[]
  /** What one point of the chart counts. */
  unit: string
  icon: LucideIcon
  area: AreaHue
}

/** The four numbers. "Active members" counts each person once; the others add up the days. */
function metricsOf(d: Overview): Metric[] {
  const of = (k: keyof Overview['series']) => ({ value: sum(d.series[k]), before: sum(d.previous[k]), series: d.series[k], previous: d.previous[k] })
  return [
    { id: 'active', label: 'Active members', ...of('dau'), value: d.totals.active, before: d.totals.active_before, unit: 'Active members', icon: Zap, area: 'practice' },
    { id: 'joined', label: 'New members', ...of('signups'), unit: 'Sign-ups', icon: UserPlus, area: 'community' },
    { id: 'gate', label: 'GATE answers', ...of('gate'), unit: 'GATE answers', icon: GraduationCap, area: 'gate' },
    { id: 'judged', label: 'Code judged', ...of('submissions'), unit: 'Runs judged', icon: Code2, area: 'engineering' },
  ]
}

function Growth({ data, range, stale, onRange }: { data: Overview; range: Range; stale: boolean; onRange: (r: Range) => void }) {
  const [pick, setPick] = useState<MetricId>('active')
  const [table, setTable] = useState(false)
  const metrics = metricsOf(data)
  const m = metrics.find((x) => x.id === pick) ?? metrics[0]!
  const title = `${m.unit} per day`
  return (
    <section className="adi-growth" aria-labelledby="adi-growth-h" aria-busy={stale} data-area={m.area}>
      <div className="adi-growth-head">
        <div>
          <h2 id="adi-growth-h" className="adi-h2">
            Growth
          </h2>
          <p className="adi-line">
            The last {data.range} days against the {data.range} before. {formatNumber(data.totals.users)} members in all.
          </p>
        </div>
        <Segmented label="Time range" size="sm" value={String(range)} onValueChange={(v) => onRange(Number(v) as Range)} options={RANGES.map((r) => ({ value: String(r.value), label: r.label }))} />
      </div>
      <div className="adi-metrics" role="group" aria-label="Pick a number to chart it">
        {metrics.map((x) => {
          const ch = changeOf(x.value, x.before)
          const Arrow = ch.dir === 'up' ? ArrowUpRight : ch.dir === 'down' ? ArrowDownRight : ArrowRight
          return (
            <button key={x.id} type="button" className="adi-metric" data-area={x.area} aria-pressed={pick === x.id} onClick={() => setPick(x.id)}>
              <span className="adi-metric-label">
                <Icon icon={x.icon} size={16} />
                {x.label}
              </span>
              <span className="adi-metric-row">
                <span className="adi-metric-n tnum">{formatNumber(x.value)}</span>
                <span className="adi-change" data-dir={ch.dir}>
                  <Icon icon={Arrow} size={16} />
                  <span className="sr-only">{ch.dir === 'up' ? 'up' : ch.dir === 'down' ? 'down' : 'no change'}</span>
                  {ch.text}
                </span>
              </span>
              <span className="adi-metric-before tnum">{formatNumber(x.before)} before</span>
            </button>
          )
        })}
      </div>
      <div className="adi-plot">
        <div className="adi-plot-head">
          <h3 className="adi-h3">{title}</h3>
          <span className="adi-legend" aria-hidden="true">
            <span className="adc-key" /> This period
            <span className="adc-key" data-before /> The {data.range} days before
          </span>
          <button type="button" className="adi-linkbtn" aria-pressed={table} onClick={() => setTable((v) => !v)}>
            {table ? 'Show as chart' : 'Show as table'}
          </button>
        </div>
        {table ? (
          <div className="adi-tablewrap" tabIndex={0} role="region" aria-label={title}>
            <table className="adi-table">
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col">{m.unit}</th>
                  <th scope="col">Day before the range</th>
                  <th scope="col">{m.unit}</th>
                </tr>
              </thead>
              <tbody>
                {data.days.map((d, i) => (
                  <tr key={d}>
                    <th scope="row">{dayText(d)}</th>
                    <td className="tnum">{formatNumber(m.series[i] ?? 0)}</td>
                    <td>{dayText(data.previousDays[i]!)}</td>
                    <td className="tnum">{formatNumber(m.previous[i] ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <TrendChart days={data.days} previousDays={data.previousDays} values={m.series} previous={m.previous} unit={m.unit} title={title} />
        )}
      </div>
    </section>
  )
}

function Retention({ data }: { data: Insights }) {
  const rows = data.cohorts.filter((c) => c.joined > 0)
  const weeks = Math.max(0, ...rows.map((c) => c.weeks.length))
  return (
    <Block id="adi-ret" title="Do new members come back?" line="Of the members who joined in a week, the share active again in each full week after.">
      {rows.length === 0 ? (
        <p className="adi-note">This fills in two weeks after the first members join.</p>
      ) : (
        <div className="adi-scroll" tabIndex={0} role="region" aria-label="Retention table">
          <table className="adi-ret">
            <thead>
              <tr>
                <th scope="col">Joined</th>
                <th scope="col">Members</th>
                {Array.from({ length: weeks }, (_, i) => (
                  <th key={i} scope="col">
                    <span className="sr-only">Week </span>
                    <span aria-hidden="true">W</span>
                    {i + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.from}>
                  <th scope="row">
                    {dayText(c.from)} – {dayText(c.to)}
                  </th>
                  <td className="tnum">{formatNumber(c.joined)}</td>
                  {Array.from({ length: weeks }, (_, i) => {
                    const v = c.weeks[i]
                    return v == null ? (
                      <td key={i} />
                    ) : (
                      <td key={i} className="tnum">
                        <span className="adi-ret-cell" style={{ '--shade': `${shade(v)}%` } as React.CSSProperties}>
                          {percent(v)}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Block>
  )
}

function Bars({ rows }: { rows: { key: string; name: string; share: number; value: string; note?: string }[] }) {
  return (
    <ul className="adi-bars">
      {rows.map((r) => (
        <li key={r.key}>
          <span className="adi-bar-top">
            <span className="adi-bar-name">{r.name}</span>
            <span className="tnum">
              {r.value}
              {r.note && <span className="adi-bar-note"> · {r.note}</span>}
            </span>
          </span>
          <span className="adi-bar-track" aria-hidden="true">
            <span style={{ inlineSize: `${Math.max(r.share * 100, r.share > 0 ? 1 : 0)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

function FirstMonth({ data }: { data: Insights }) {
  const n = data.newMembers
  const steps: [string, string, number][] = [
    ['answered', 'Answered a question or ran code', n.answered],
    ['returned', 'Came back on another day', n.returned],
    ['regular', 'Active on 5 days or more', n.regular],
    ['week', 'Active in the last 7 days', n.week],
  ]
  return (
    <Block id="adi-first" title="What new members do" line={`${formatNumber(n.joined)} joined in the last ${n.days} days.`}>
      {n.joined === 0 ? (
        <p className="adi-note">No one has joined in the last {n.days} days.</p>
      ) : (
        <Bars rows={steps.map(([key, name, v]) => ({ key, name, share: v / n.joined, value: percent(v / n.joined), note: formatNumber(v) }))} />
      )}
    </Block>
  )
}

function Subjects({ data }: { data: Insights }) {
  const max = Math.max(1, ...data.subjects.map((s) => s.answers))
  return (
    <Block id="adi-subj" title="Most practised GATE subjects" line="Answers in the last 30 days, and the share that were right.">
      {data.subjects.length === 0 ? (
        <p className="adi-note">No GATE answers in the last 30 days.</p>
      ) : (
        <Bars rows={data.subjects.map((s) => ({ key: s.subject, name: subjectName(s.subject), share: s.answers / max, value: formatNumber(s.answers), note: `${percent(s.correct)} right` }))} />
      )}
    </Block>
  )
}

function InsightCards() {
  const { data, error, refetch } = useApi(() => api.get<Insights>('/api/admin/overview/insights'), [], { cacheKey: 'admin:insights' })
  if (error && !data)
    return (
      <Block id="adi-ins" title="Do new members come back?">
        <Retry what="this" onRetry={refetch} />
      </Block>
    )
  if (!data) return <div className="adi-skel" style={{ blockSize: 320 }} aria-busy="true" />
  return (
    <>
      <Retention data={data} />
      <div className="adi-two">
        <FirstMonth data={data} />
        <Subjects data={data} />
      </div>
    </>
  )
}

function Newest({ data, onOpenUser, onGo }: { data: Overview; onOpenUser: (u: string) => void; onGo: (id: string) => void }) {
  return (
    <Block
      id="adi-newest"
      title="Newest members"
      action={
        <button type="button" className="adi-linkbtn" onClick={() => onGo('users')}>
          All users
        </button>
      }
    >
      {data.recentSignups.length === 0 ? (
        <p className="adi-note">No one has joined yet.</p>
      ) : (
        <ul className="adi-rows">
          {data.recentSignups.slice(0, 6).map((u) => (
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
    </Block>
  )
}

function StaffActions({ onGo }: { onGo: (id: string) => void }) {
  const { data, error, refetch } = useApi(() => api.get<{ entries: AuditEntry[] }>('/api/admin/audit', { query: { limit: 6 } }), [], { cacheKey: 'admin:audit:latest' })
  return (
    <Block
      id="adi-staff"
      title="Latest staff actions"
      action={
        <button type="button" className="adi-linkbtn" onClick={() => onGo('audit')}>
          Audit log
        </button>
      }
    >
      {error && !data ? (
        <Retry what="the latest actions" onRetry={refetch} />
      ) : !data ? (
        <div className="adi-skel" style={{ blockSize: 240 }} />
      ) : data.entries.length === 0 ? (
        <p className="adi-note">Admin actions will appear here.</p>
      ) : (
        <ul className="adi-rows">
          {data.entries.map((e) => (
            <li key={e.id} className="adi-row adi-row--still">
              <Avatar seed={e.actor} name={e.actor} size="sm" />
              <span className="adi-row-text">
                <span className="adi-row-name">{sentence(e)}</span>
                <span className="adi-row-sub">@{e.actor}</span>
              </span>
              <span className="adi-row-time tnum">{ago(e.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Block>
  )
}

function Meter({ label, used, quota, share }: { label: string; used: number; quota: number; share: number }) {
  const pct = Math.min(100, Math.round(share * 100))
  const high = share >= 0.8
  return (
    <div className="adi-meter" data-high={high || undefined}>
      <div className="adi-bar-top">
        <span className="adi-bar-name">{label}</span>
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
    <Block id="adi-budgets" title="Budgets" line="The database's free plan, projected for a month.">
      {error && !data ? (
        <Retry what="the database budget" onRetry={refetch} />
      ) : !data ? (
        <div className="adi-skel" style={{ blockSize: 96 }} />
      ) : (
        <>
          <Meter label="Rows read" used={data.projection.monthlyReads} quota={data.projection.quota.reads} share={data.projection.share.reads} />
          <Meter label="Rows written" used={data.projection.monthlyWrites} quota={data.projection.quota.writes} share={data.projection.share.writes} />
        </>
      )}
      <p className="adi-note">
        AI tutor this week: {formatNumber(t.ai_users7)} {t.ai_users7 === 1 ? 'person' : 'people'}, {formatCompact(t.ai_tokens7)} tokens.
      </p>
    </Block>
  )
}

const MS = (v: number | null) => (v == null ? '–' : v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${Math.round(v)} ms`)
const RATING: Record<string, string> = { good: 'Good', 'needs-improvement': 'Could be better', poor: 'Slow' }

function Speed() {
  const { data, error, refetch } = useApi(() => api.get<Vitals>('/api/admin/vitals?days=7'), [], { cacheKey: 'admin:vitals:7' })
  const rows: [string, Vitals['site'][string] | undefined][] = [
    ['Phones', data?.site?.mobile],
    ['Computers', data?.site?.desktop],
  ]
  const cell = (v: Vital | undefined, text: string) => (
    <td data-rating={v?.rating ?? undefined}>
      <span className="tnum">{text}</span>
      {v?.rating && <span className="adi-rating">{RATING[v.rating] ?? ''}</span>}
    </td>
  )
  return (
    <Block id="adi-speed" title="Speed for real users" line="Three in four visits were at least this fast, last 7 days.">
      {error && !data ? (
        <Retry what="speed" onRetry={refetch} />
      ) : !data ? (
        <div className="adi-skel" style={{ blockSize: 96 }} />
      ) : !data.rows ? (
        <p className="adi-note">No visits measured yet this week.</p>
      ) : (
        <table className="adi-table adi-speed">
          <thead>
            <tr>
              <th scope="col">Device</th>
              <th scope="col">Page shows</th>
              <th scope="col">Tap answers</th>
              <th scope="col">Page jumps</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, m]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {cell(m?.LCP, MS(m?.LCP.p75 ?? null))}
                {cell(m?.INP, MS(m?.INP.p75 ?? null))}
                {cell(m?.CLS, m?.CLS.p75 == null ? '–' : m.CLS.p75.toFixed(2))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Block>
  )
}

export function DashboardInk({
  onOpenUser,
  onGo,
  can = () => true,
  attention = null,
}: {
  onOpenUser: (u: string) => void
  onGo: (id: string) => void
  /** Whether this staff member may open a section (cards for others are left out). */
  can?: (id: string) => boolean
  attention?: Attention | null
}) {
  const [params, setParams] = useSearchParams()
  const range = rangeFrom(params.get('range'))
  const { data: fresh, error, refetch } = useApi(() => api.get<Overview>('/api/admin/overview', { query: { days: range } }), [range], { cacheKey: `admin:overview:${range}` })
  // While another range loads, the last one stays on screen, dimmed.
  const [shown, setShown] = useState(fresh)
  useEffect(() => {
    if (fresh) setShown(fresh)
  }, [fresh])
  const data = fresh ?? shown
  const setRange = (r: Range) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        if (r === 30) n.delete('range')
        else n.set('range', String(r))
        return n
      },
      { replace: true },
    )
  if (error && !data) return <Retry what="the dashboard" onRetry={refetch} />
  if (!data)
    return (
      <div aria-busy="true" className="adi">
        <div className="adi-skel" style={{ blockSize: 128 }} />
        <div className="adi-skel" style={{ blockSize: 480 }} />
      </div>
    )
  return (
    <div className="adi">
      <NeedsYou data={data} attention={attention} onGo={onGo} can={can} />
      <Growth data={data} range={range} stale={!fresh || fresh.range !== range} onRange={setRange} />
      <InsightCards />
      <div className="adi-two">
        <Newest data={data} onOpenUser={onOpenUser} onGo={onGo} />
        {can('audit') ? <StaffActions onGo={onGo} /> : <Budgets t={data.totals} />}
      </div>
      <div className="adi-two">
        <Speed />
        {can('audit') && <Budgets t={data.totals} />}
      </div>
    </div>
  )
}
