/*
  The profile's parts (research: docs/redesign/polish/research/profile.md).
  The level ring follows Magic UI's animated circular progress bar (MIT):
  two circles, the progress drawn with a dash offset. The year heatmap is
  react-activity-calendar (MIT); the rating graph is Recharts (MIT) inside
  the kit's ChartFrame, so every chart has its table.
*/
import { cloneElement, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ActivityCalendar } from 'react-activity-calendar'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartFrame } from '@/components/sc/chart-frame'
import { Icon } from '@/components/icon/Icon'
import { Trophy, type LucideIcon } from '@/components/icon/lucide'
import { Segmented } from '@/components/sc/segmented'
import type { Showcase } from '@/components/social/feed/types'
import { dayText, iso, yearDays, type Series } from './data'

const nf = (n: number) => n.toLocaleString('en-IN')

/* ── Level ring ───────────────────────────────────────────────────────────── */

/** A ring around the avatar: how far into the current level (0–1). */
export function LevelRing({ share, size, children, label }: { share: number | null; size: number; children: ReactNode; label?: string }) {
  const stroke = 4
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = share == null ? 0 : Math.max(0, Math.min(1, share))
  return (
    <span className="pfx-ring" style={{ inlineSize: size, blockSize: size }}>
      {share != null && (
        <svg className="pfx-ring-svg" viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={label}>
          <circle cx={size / 2} cy={size / 2} r={r} className="pfx-ring-track" strokeWidth={stroke} fill="none" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            className="pfx-ring-fill"
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - p)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
      )}
      <span className="pfx-ring-inner">{children}</span>
    </span>
  )
}

/* ── Key numbers ──────────────────────────────────────────────────────────── */

export type Tone = 'jade' | 'orange' | 'blue' | 'violet' | 'pink' | 'amber' | 'cyan'

/** A key number on its own coloured tile: an icon, the label, the number, a line under it and an optional picture. */
export function Kpi({ label, value, sub, children, tone, icon }: { label: string; value: ReactNode; sub?: ReactNode; children?: ReactNode; tone: Tone; icon: LucideIcon }) {
  return (
    <div className="pfx-kpi" data-tone={tone}>
      <div className="pfx-kpi-top">
        <span className="pfx-kpi-icon" aria-hidden="true">
          <Icon icon={icon} size={20} />
        </span>
        <p className="pfx-kpi-label">{label}</p>
      </div>
      <p className="pfx-kpi-value tnum">{value}</p>
      {sub && <p className="pfx-kpi-sub tnum">{sub}</p>}
      {children}
    </div>
  )
}

/** A section heading's small coloured icon. */
export function HeadIcon({ icon, tone }: { icon: LucideIcon; tone: Tone }) {
  return (
    <span className="pfx-h-icon" data-tone={tone} aria-hidden="true">
      <Icon icon={icon} size={16} />
    </span>
  )
}

/** The last seven days as dots (filled = something done that day), named for screen readers. */
export function WeekDots({ heat }: { heat: NonNullable<Showcase['heatmap']> }) {
  const [now] = useState(() => Date.now())
  const by = new Map(heat.map((h) => [h.date, h.count]))
  const days = Array.from({ length: 7 }, (_, i) => {
    const t = now - (6 - i) * 86_400_000
    const d = new Date(t)
    return { key: iso(t), on: (by.get(iso(t)) ?? 0) > 0, short: d.toLocaleDateString('en-IN', { weekday: 'narrow' }), long: d.toLocaleDateString('en-IN', { weekday: 'long' }) }
  })
  const done = days.filter((d) => d.on).length
  return (
    <ol className="pfx-week" aria-label={`Active on ${done} of the last 7 days`}>
      {days.map((d) => (
        <li key={d.key} data-on={d.on ? '' : undefined} title={`${d.long}: ${d.on ? 'active' : 'nothing yet'}`}>
          <span className="pfx-week-dot" aria-hidden="true" />
          <span className="pfx-week-day" aria-hidden="true">
            {d.short}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** A share (0–100) as a short bar. */
export function Meter({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <span className="pfx-meter" role="img" aria-label={label}>
      <span style={{ inlineSize: `${v}%` }} />
    </span>
  )
}

const DIFF = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
  { key: 'unrated', label: 'Unrated' },
] as const

/** Solved split by difficulty: one thin bar, then the words and counts (never colour alone). */
export function DifficultySplit({ d }: { d: NonNullable<Showcase['stats']>['difficulty'] }) {
  const total = d.easy + d.medium + d.hard + d.unrated
  if (!total) return null
  return (
    <>
      <span className="pfx-split" aria-hidden="true">
        {DIFF.map((x) => (d[x.key] ? <span key={x.key} data-d={x.key} style={{ flexGrow: d[x.key] }} /> : null))}
      </span>
      <ul className="pfx-split-key tnum">
        {DIFF.filter((x) => d[x.key] > 0).map((x) => (
          <li key={x.key}>
            <span className="pfx-dot" data-d={x.key} aria-hidden="true" />
            {x.label} {nf(d[x.key])}
          </li>
        ))}
      </ul>
    </>
  )
}

/* ── Year heatmap ─────────────────────────────────────────────────────────── */

const RAMP = [
  'var(--surface-2)',
  'color-mix(in oklab, var(--ok) 28%, var(--surface-2))',
  'color-mix(in oklab, var(--ok) 50%, var(--surface-2))',
  'color-mix(in oklab, var(--ok) 74%, var(--surface-2))',
  'var(--ok)',
]
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function YearHeatmap({ heat, small }: { heat: NonNullable<Showcase['heatmap']>; small: boolean }) {
  const { days, facts } = useMemo(() => yearDays(heat), [heat])
  // Start at today's end of the year (the library draws after mount, so wait a frame).
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      // The library keeps its own scroll box inside ours; move whichever one scrolls.
      for (const el of [scroller.current, scroller.current?.querySelector<HTMLElement>('.react-activity-calendar__scroll-container')]) if (el) el.scrollLeft = el.scrollWidth
    })
    return () => cancelAnimationFrame(id)
  }, [days, small])
  const months = useMemo(() => {
    const m = new Map<string, { label: string; count: number; active: number }>()
    for (const d of days) {
      const k = d.date.slice(0, 7)
      const row = m.get(k) ?? { label: `${MONTHS[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`, count: 0, active: 0 }
      row.count += d.count
      if (d.count) row.active++
      m.set(k, row)
    }
    return [...m.values()]
  }, [days])
  return (
    <div className="pfx-heat">
      <p className="pfx-heat-facts tnum">
        <strong>{nf(facts.total)}</strong> {facts.total === 1 ? 'thing' : 'things'} done in the last year · {nf(facts.active)} active {facts.active === 1 ? 'day' : 'days'} · longest run {nf(facts.longest)}{' '}
        {facts.longest === 1 ? 'day' : 'days'}
      </p>
      {/* The grid scrolls inside its own box on phones (never the page) and starts at today's end. */}
      <div className="pfx-heat-scroll" aria-hidden="true" ref={scroller}>
        <ActivityCalendar
          data={days}
          maxLevel={4}
          theme={{ light: RAMP, dark: RAMP }}
          blockSize={small ? 11 : 13}
          blockMargin={small ? 3 : 4}
          blockRadius={3}
          fontSize={12}
          weekStart={1}
          showWeekdayLabels={['mon', 'wed', 'fri']}
          showTotalCount={false}
          labels={{ months: MONTHS, legend: { less: 'Less', more: 'More' } }}
          renderBlock={(block, a) =>
            cloneElement(block, {}, <title>{`${dayText(a.date)}: ${a.count ? `${a.count} solved or answered` : 'nothing'}`}</title>)
          }
        />
      </div>
      {/* A table ignores the 1px box, so the hidden wrapper is a div. */}
      <div className="sr-only">
      <table>
        <caption>Activity by month, last year</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Problems solved and GATE questions answered</th>
            <th scope="col">Active days</th>
          </tr>
        </thead>
        <tbody>
          {months.map((m) => (
            <tr key={m.label}>
              <th scope="row">{m.label}</th>
              <td>{m.count}</td>
              <td>{m.active}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  )
}

/* ── Rating graph ─────────────────────────────────────────────────────────── */

const TICK = { fill: 'var(--text-2)', fontSize: 12, fontFamily: 'var(--font-ui)' }
const shortDate = (t: number) => new Date(t).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })

export function RatingGraph({ series, own }: { series: Series[]; own: boolean }) {
  const [pick, setPick] = useState(series[0]?.id ?? '')
  const s = series.find((x) => x.id === pick) ?? series[0]
  if (!s)
    return (
      <section className="pfx-card pfx-empty-card" aria-labelledby="pfx-rating-h">
        <h2 id="pfx-rating-h" className="pfx-h">
          <HeadIcon icon={Trophy} tone="blue" />
          Contest rating
        </h2>
        <p className="pfx-quiet">{own ? 'No rated contests yet. Your graph starts with your first contest that has two or more players.' : 'No rated contests yet.'}</p>
        {own && (
          <p className="pfx-actions-row">
            <Link to="/contests" className="pfx-link">
              Find a contest
            </Link>
            <Link to="/settings/judges" className="pfx-link">
              Link Codeforces or AtCoder
            </Link>
          </p>
        )}
      </section>
    )
  const data = s.points.map((p, i) => ({ i, x: p.at ? shortDate(p.at) : `#${i + 1}`, rating: p.rating, name: p.name }))
  const last = s.points[s.points.length - 1]!
  const best = Math.max(...s.points.map((p) => p.rating))
  const first = s.points[0]!.rating
  return (
    <div className="pfx-card pfx-rating">
      {series.length > 1 && (
        <Segmented
          size="sm"
          label="Rating from"
          value={s.id}
          onValueChange={setPick}
          options={series.map((x) => ({ value: x.id, label: x.label, content: x.label }))}
          className="pfx-rating-pick"
        />
      )}
      <ChartFrame
        as="h2"
        title={`Contest rating · ${s.label}`}
        value={
          <span className="tnum">
            {nf(last.rating)} <span className="pfx-quiet-inline">best {nf(best)}</span>
          </span>
        }
        delta={s.points.length > 1 ? last.rating - first : undefined}
        summary={`${s.label} rating over ${s.points.length} rated ${s.points.length === 1 ? 'contest' : 'contests'}: now ${last.rating}, best ${best}.`}
        table={{
          columns: [
            { key: 'when', label: 'When' },
            { key: 'name', label: 'Contest' },
            ...(s.id === 'nexora' ? [{ key: 'place', label: 'Place' }] : []),
            { key: 'rating', label: 'Rating', numeric: true },
          ],
          rows: s.points
            .slice()
            .reverse()
            .map((p) => ({ when: p.at ? dayText(iso(p.at)) : '', name: p.name, place: p.place ?? '', rating: p.rating })),
        }}
      >
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke="var(--hair)" />
            <XAxis dataKey="x" tickLine={false} axisLine={false} tick={TICK} interval="preserveStartEnd" minTickGap={24} />
            <YAxis tickLine={false} axisLine={false} width={52} tick={TICK} domain={['dataMin - 50', 'dataMax + 50']} allowDecimals={false} tickCount={4} />
            <Tooltip
              cursor={{ stroke: 'var(--hair)' }}
              contentStyle={{ background: 'var(--surface-3)', border: 0, borderRadius: 8, boxShadow: 'var(--shadow-float)', color: 'var(--text)', fontSize: 12 }}
              formatter={(v) => [String(v), 'Rating']}
              labelFormatter={(_, p) => String(p?.[0]?.payload?.name ?? '')}
            />
            <Line type="monotone" dataKey="rating" stroke="var(--link)" strokeWidth={2} dot={{ r: 3, fill: 'var(--link)', strokeWidth: 0 }} activeDot={{ r: 5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartFrame>
    </div>
  )
}

/* ── Bars (subjects, topics, languages) ───────────────────────────────────── */

export function Bars({ rows, label }: { rows: { key: string; name: ReactNode; value: number; max: number; text: string; href?: string }[]; label: string }) {
  return (
    <ul className="pfx-bars" aria-label={label}>
      {rows.map((r) => (
        <li key={r.key} className="pfx-bar-row">
          <span className="pfx-bar-name">{r.href ? <Link to={r.href} className="pfx-link-quiet">{r.name}</Link> : r.name}</span>
          <span className="pfx-bar-text tnum">{r.text}</span>
          <span className="pfx-bar" aria-hidden="true">
            <span style={{ inlineSize: `${r.max ? Math.max(3, (r.value / r.max) * 100) : 0}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}
