/*
  Analytics (lane P-B; research: docs/redesign/polish/research/progress.md):
  what your practice says about you, at the dashboard width. A sentence, the
  period switch, four KPI cards, then cards on a 12-column grid: weekly
  solves, where your attempts go (verdicts), topics, languages, difficulty
  and when you solve (hour of day, India time). Every chart keeps its table
  (ChartFrame's "Show as table"). No XP, streak or "next level" (D26).
  Data: GET /api/analytics/summary?period= (src/analytics/summary.js).
*/
import { Link, useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/sc/button'
import { ChartFrame } from '@/components/sc/chart-frame'
import { Segmented } from '@/components/sc/segmented'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Illustrated } from '@/components/page/Illustrated'
import { DashboardTemplate } from '@/components/page/templates'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import './analytics-ink.css'

type Period = '4w' | 'year' | 'all'
interface Summary {
  period: Period
  from: string
  to: string
  empty: boolean
  sentence: string
  numbers: { solved: number; solvedChange: number | null; accuracy: number | null; judged: number; activeDays: number; periodDays: number }
  byTopic: { topic: string; solved: number; attemptsPerSolve: number | null; accuracy: number | null; lost: number }[]
  byBand: { band: string; solved: number; attemptsPerSolve: number }[]
  weekly: { week: string; solved: number }[]
  byVerdict?: { verdict: string; count: number }[]
  byLanguage?: { language: string; runs: number; accepted: number }[]
  byHour?: { hour: number; accepted: number }[]
}

const PERIODS: { value: Period; label: string }[] = [
  { value: '4w', label: '4 weeks' },
  { value: 'year', label: 'Year' },
  { value: 'all', label: 'All time' },
]
const BEFORE: Record<Period, string> = { '4w': 'on the 4 weeks before', year: 'on the year before', all: '' }
const VERDICT: Record<string, string> = { AC: 'Accepted', WA: 'Wrong answer', TLE: 'Time limit', RE: 'Runtime error', CE: 'Compile error', MLE: 'Memory limit', other: 'Other' }
const LANG: Record<string, string> = { cpp: 'C++', c: 'C', python: 'Python', python3: 'Python', java: 'Java', javascript: 'JavaScript', js: 'JavaScript', go: 'Go', rust: 'Rust', kotlin: 'Kotlin' }
/** Axis text: caption size, secondary ink, tabular figures (04 §1.8). */
const TICK = { fill: 'var(--text-2)', fontSize: 12, fontFamily: 'var(--font-ui)', style: { fontVariantNumeric: 'tabular-nums' } }
const TIP = { background: 'var(--surface-3)', border: 0, borderRadius: 8, boxShadow: 'var(--shadow-float)', color: 'var(--text)', fontSize: 12 }
const n = (v: number) => v.toLocaleString('en-IN')
const weekLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const hourLabel = (h: number) => (h === 0 ? '12 am' : h < 12 ? `${h} am` : h === 12 ? '12 pm' : `${h - 12} pm`)
/** Accuracy in words, so the bar's colour is never the only signal. */
const strength = (acc: number | null) => (acc == null ? 'Not judged yet' : acc >= 70 ? 'Strong' : acc >= 40 ? 'Getting there' : 'Needs work')

function csv(d: Summary): string {
  const q = (s: string) => (/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')
  const rows = [['Topic', 'Solved', 'Attempts per solve', 'Accuracy %'], ...d.byTopic.map((t) => [t.topic, t.solved, t.attemptsPerSolve ?? '', t.accuracy ?? ''])]
  return rows.map((r) => r.map((c) => `"${q(String(c))}"`).join(',')).join('\n')
}

function Kpi({ label, value, sub, trend }: { label: string; value: string; sub?: string; trend?: 'up' | 'down' | 'flat' }) {
  return (
    <div className="anx-kpi">
      <p className="anx-kpi-label">{label}</p>
      <p className="anx-kpi-value tnum">{value}</p>
      {sub && (
        <p className="anx-kpi-sub tnum" data-trend={trend}>
          {sub}
        </p>
      )}
    </div>
  )
}

/** A bar list (after Tremor's BarList, Apache-2.0): name, bar, value, an optional word. */
function BarList({ rows, label }: { rows: { key: string; name: string; value: number; max: number; text: string; tone?: 'ok' | 'warn' | 'err' }[]; label: string }) {
  return (
    <ul className="anx-bars" aria-label={label}>
      {rows.map((r) => (
        <li key={r.key} className="anx-bar-row">
          <span className="anx-bar-name">{r.name}</span>
          <span className="anx-bar-text tnum">{r.text}</span>
          <span className="anx-bar" aria-hidden="true">
            <span data-tone={r.tone} style={{ inlineSize: `${r.max ? Math.max(2, (r.value / r.max) * 100) : 0}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function AnalyticsInk() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('period')
  const period: Period = raw === 'year' || raw === 'all' ? raw : '4w'
  const res = useApi(() => api.get<{ ok: true } & Summary>(`/api/analytics/summary?period=${period}`), [period], { cacheKey: `analytics-ink:${period}` })
  const d = res.data

  const download = () => {
    if (!d) return
    const url = URL.createObjectURL(new Blob([csv(d)], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `nexora-analytics-${d.period}-${d.to}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const header = (
    <PageHeader
      title="Analytics"
      fact={d && !d.empty ? d.sentence : undefined}
      secondary={
        d && !d.empty ? (
          <Button variant="ghost" onClick={download}>
            Export CSV
          </Button>
        ) : undefined
      }
      printable
    />
  )

  if (res.error && !d)
    return (
      <DashboardTemplate header={header}>
        <ErrorRow message="Analytics couldn't load." onRetry={res.refetch} />
      </DashboardTemplate>
    )
  if (!d) return <DashboardTemplate.Skeleton />

  if (d.empty)
    return (
      <DashboardTemplate header={header}>
        <div className="anx-span-12">
          <Illustrated
            scene="chart"
            title="Your analytics start with your first run"
            text="Solve or submit a problem and this page shows your topics, accuracy, languages and the hours you solve best."
            steps={[
              { label: 'Open a problem', to: '/problems' },
              { label: 'Practise GATE questions', to: '/gate/pyqs' },
            ]}
          />
        </div>
      </DashboardTemplate>
    )

  const x = d.numbers
  const solvedTrend = x.solvedChange == null ? undefined : x.solvedChange > 0 ? 'up' : x.solvedChange < 0 ? 'down' : 'flat'
  const totalAttempts = d.byBand.reduce((a, b) => a + b.attemptsPerSolve * b.solved, 0)
  const bandSolved = d.byBand.reduce((a, b) => a + b.solved, 0)
  const meanAttempts = bandSolved ? Math.round((totalAttempts / bandSolved) * 10) / 10 : null

  const weekly = d.weekly.map((w) => ({ week: weekLabel(w.week), solved: w.solved }))
  const anyWeekly = weekly.some((w) => w.solved > 0)
  const best = weekly.reduce((m, w) => (w.solved > m.solved ? w : m), weekly[0] ?? { week: '', solved: 0 })
  const topics = d.byTopic.filter((t) => t.solved > 0 || t.lost > 0).slice(0, 10)
  const verdicts = d.byVerdict ?? []
  const judged = verdicts.reduce((a, v) => a + v.count, 0)
  const langs = d.byLanguage ?? []
  const hours = (d.byHour ?? []).map((h) => ({ hour: hourLabel(h.hour), accepted: h.accepted }))
  const anyHour = hours.some((h) => h.accepted > 0)
  const peak = hours.reduce((m, h) => (h.accepted > m.accepted ? h : m), hours[0] ?? { hour: '', accepted: 0 })

  return (
    <DashboardTemplate header={header}>
      <div className="anx-span-12 anx-toolbar">
        <Segmented label="Period" value={period} onValueChange={(v) => setParams(v === '4w' ? {} : { period: v }, { replace: true })} options={PERIODS} />
        <span className="anx-quiet tnum">
          {weekLabel(d.from)} to {weekLabel(d.to)}
        </span>
      </div>

      <section className="anx-span-12 anx-kpis" aria-label="This period in numbers">
        <Kpi
          label="Solved"
          value={n(x.solved)}
          trend={solvedTrend}
          sub={x.solvedChange == null ? undefined : x.solvedChange === 0 ? `Same as ${BEFORE[period].replace('on ', '')}` : `${x.solvedChange > 0 ? 'Up' : 'Down'} ${n(Math.abs(x.solvedChange))} ${BEFORE[period]}`}
        />
        <Kpi label="Accuracy" value={x.accuracy == null ? '—' : `${x.accuracy}%`} sub={x.judged ? `of ${n(x.judged)} judged runs` : 'No judged runs yet'} />
        <Kpi label="Active days" value={`${n(x.activeDays)}`} sub={`of ${n(x.periodDays)} days`} />
        <Kpi label="Attempts per solve" value={meanAttempts == null ? '—' : String(meanAttempts)} sub={meanAttempts == null ? 'No rated solves yet' : 'fewer is better'} />
      </section>

      <div className="anx-span-8 anx-card">
        {anyWeekly ? (
          <ChartFrame
            as="h2"
            title="Weekly solves, last 12 weeks"
            value={<span className="tnum">{n(weekly.reduce((a, w) => a + w.solved, 0))}</span>}
            summary={`Problems solved each week for the last 12 weeks; the most was ${best.solved} in the week of ${best.week}.`}
            table={{
              columns: [
                { key: 'week', label: 'Week of' },
                { key: 'solved', label: 'Solved', numeric: true },
              ],
              rows: weekly,
            }}
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weekly} margin={{ top: 4, right: 0, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--hair)" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tick={TICK} interval="preserveStartEnd" minTickGap={16} />
                <YAxis tickLine={false} axisLine={false} width={48} tick={TICK} allowDecimals={false} tickCount={4} />
                <Tooltip cursor={{ fill: 'var(--hover)' }} contentStyle={TIP} formatter={(v) => [String(v), 'Solved']} />
                <Bar dataKey="solved" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {weekly.map((w, i) => (
                    <Cell key={w.week} className={i === weekly.length - 1 ? 'anx-bar-now' : 'anx-bar-past'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        ) : (
          <>
            <h2 className="anx-h">Weekly solves, last 12 weeks</h2>
            <p className="anx-quiet">No solves in the last 12 weeks. Your first one starts this chart.</p>
          </>
        )}
      </div>

      <section className="anx-span-4 anx-card" aria-labelledby="anx-verdict-h">
        <h2 id="anx-verdict-h" className="anx-h">
          Where your attempts go
        </h2>
        {judged ? (
          <BarList
            label="Judged runs by verdict"
            rows={verdicts.map((v) => ({
              key: v.verdict,
              name: VERDICT[v.verdict] ?? v.verdict,
              value: v.count,
              max: judged,
              text: `${n(v.count)} · ${Math.round((v.count / judged) * 100)}%`,
              tone: v.verdict === 'AC' ? 'ok' : v.verdict === 'WA' ? 'err' : 'warn',
            }))}
          />
        ) : (
          <p className="anx-quiet">No judged runs in this period.</p>
        )}
      </section>

      {topics.length > 0 && (
        <section className="anx-span-8 anx-card" aria-labelledby="anx-topic-h">
          <h2 id="anx-topic-h" className="anx-h">
            Topics
          </h2>
          <ul className="anx-topics">
            {topics.map((t) => (
              <li key={t.topic} className="anx-topic">
                <span className="anx-topic-name">{t.topic.charAt(0).toUpperCase() + t.topic.slice(1)}</span>
                <span className="anx-topic-facts tnum">
                  {n(t.solved)} solved{t.attemptsPerSolve != null ? ` · ${t.attemptsPerSolve} ${t.attemptsPerSolve === 1 ? 'try' : 'tries'} each` : ''}
                </span>
                <span className="anx-topic-word" data-tone={t.accuracy == null ? undefined : t.accuracy >= 70 ? 'ok' : t.accuracy >= 40 ? 'warn' : 'err'}>
                  {strength(t.accuracy)}
                  {t.accuracy != null ? ` · ${t.accuracy}%` : ''}
                </span>
                <span className="anx-bar" aria-hidden="true">
                  <span data-tone={t.accuracy == null ? undefined : t.accuracy >= 70 ? 'ok' : t.accuracy >= 40 ? 'warn' : 'err'} style={{ inlineSize: `${t.accuracy ?? 0}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={`${topics.length > 0 ? 'anx-span-4' : 'anx-span-12'} anx-card`} aria-labelledby="anx-lang-h">
        <h2 id="anx-lang-h" className="anx-h">
          Languages
        </h2>
        {langs.length ? (
          <BarList
            label="Judged runs by language"
            rows={langs.map((l) => ({ key: l.language, name: LANG[l.language] ?? l.language, value: l.runs, max: langs[0]!.runs, text: `${n(l.accepted)} of ${n(l.runs)} accepted` }))}
          />
        ) : (
          <p className="anx-quiet">No judged runs in this period.</p>
        )}
      </section>

      {d.byBand.length > 0 && (
        <div className="anx-span-6 anx-card">
          <ChartFrame
            as="h2"
            title="By difficulty"
            summary={`Problems solved by rating band: ${d.byBand.map((b) => `${b.band} ${b.solved}`).join(', ')}.`}
            table={{
              columns: [
                { key: 'band', label: 'Rating band' },
                { key: 'solved', label: 'Solved', numeric: true },
                { key: 'attemptsPerSolve', label: 'Attempts per solve', numeric: true },
              ],
              rows: d.byBand,
            }}
          >
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={d.byBand} margin={{ top: 4, right: 0, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--hair)" />
                <XAxis dataKey="band" tickLine={false} axisLine={false} tick={TICK} interval={0} />
                <YAxis tickLine={false} axisLine={false} width={48} tick={TICK} allowDecimals={false} tickCount={4} />
                <Tooltip cursor={{ fill: 'var(--hover)' }} contentStyle={TIP} formatter={(v) => [String(v), 'Solved']} />
                <Bar dataKey="solved" radius={[4, 4, 0, 0]} className="anx-bar-band" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </div>
      )}

      <div className={`${d.byBand.length > 0 ? 'anx-span-6' : 'anx-span-12'} anx-card`}>
        {anyHour ? (
          <ChartFrame
            as="h2"
            title="When you solve"
            value={<span className="anx-quiet-inline">Most around {peak.hour}, India time</span>}
            summary={`Accepted runs by hour of the day, India time; the most at ${peak.hour}.`}
            table={{
              columns: [
                { key: 'hour', label: 'Hour' },
                { key: 'accepted', label: 'Accepted runs', numeric: true },
              ],
              rows: hours.filter((h) => h.accepted > 0),
            }}
          >
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hours} margin={{ top: 4, right: 0, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--hair)" />
                <XAxis dataKey="hour" tickLine={false} axisLine={false} tick={TICK} interval={5} />
                <YAxis tickLine={false} axisLine={false} width={48} tick={TICK} allowDecimals={false} tickCount={4} />
                <Tooltip cursor={{ fill: 'var(--hover)' }} contentStyle={TIP} formatter={(v) => [String(v), 'Accepted']} />
                <Bar dataKey="accepted" radius={[3, 3, 0, 0]} className="anx-bar-band" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        ) : (
          <>
            <h2 className="anx-h">When you solve</h2>
            <p className="anx-quiet">Your accepted runs by hour show here.</p>
          </>
        )}
      </div>

      <p className="anx-span-12 anx-quiet">
        GATE accuracy by subject is in{' '}
        <Link to="/gate/report" className="anx-link">
          GATE → Report
        </Link>
        ; your year of activity and contest rating are on{' '}
        <Link to="/profile" className="anx-link">
          your profile
        </Link>
        .
      </p>
    </DashboardTemplate>
  )
}
