/*
  Analytics under Nexora Ink (docs/redesign/04-practice-gate.md §4.2): what
  your practice says about you, in a sentence, a few numbers and a few
  charts. No zero tiles, no empty chart frames, no XP, streak, consistency or
  "next level" (D26). Every chart has its table (ChartFrame's "Show as
  table"). Data: GET /api/analytics/summary?period= (src/analytics/summary.js).
*/
import { Link, useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/sc/button'
import { ChartFrame } from '@/components/sc/chart-frame'
import { Segmented } from '@/components/sc/segmented'
import { StatLine, type Stat } from '@/components/sc/stat'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexTemplate } from '@/components/page/templates'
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
}

const PERIODS: { value: Period; label: string }[] = [
  { value: '4w', label: '4 weeks' },
  { value: 'year', label: 'Year' },
  { value: 'all', label: 'All time' },
]
/** Axis text: caption size, secondary ink, tabular figures (04 §1.8). */
const TICK = { fill: 'var(--text-2)', fontSize: 12, fontFamily: 'var(--font-ui)', style: { fontVariantNumeric: 'tabular-nums' } }
const n = (v: number) => v.toLocaleString('en-IN')
const weekLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** The non-empty numbers only (no zero tiles). */
function numbersOf(d: Summary): Stat[] {
  const out: Stat[] = []
  const x = d.numbers
  if (x.solved > 0 || x.solvedChange)
    out.push({ label: 'Solved', value: n(x.solved), note: x.solvedChange ? `${x.solvedChange > 0 ? 'up' : 'down'} ${n(Math.abs(x.solvedChange))}` : undefined })
  if (x.accuracy != null) out.push({ label: 'Accuracy', value: `${x.accuracy}%`, note: `of ${n(x.judged)} judged` })
  if (x.activeDays > 0) out.push({ label: 'Active days', value: `${n(x.activeDays)} of ${n(x.periodDays)}` })
  return out
}

function csv(d: Summary): string {
  const q = (s: string) => (/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')
  const rows = [['Topic', 'Solved', 'Attempts per solve', 'Accuracy %'], ...d.byTopic.map((t) => [t.topic, t.solved, t.attemptsPerSolve ?? '', t.accuracy ?? ''])]
  return rows.map((r) => r.map((c) => `"${q(String(c))}"`).join(',')).join('\n')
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
  const toolbar = d && !d.empty && (
    <Segmented
      label="Period"
      value={period}
      onValueChange={(v) => setParams(v === '4w' ? {} : { period: v }, { replace: true })}
      options={PERIODS}
    />
  )

  if (res.error && !d)
    return (
      <IndexTemplate variant="narrow" header={header}>
        <ErrorRow message="Analytics couldn't load." onRetry={res.refetch} />
      </IndexTemplate>
    )
  if (!d) return <IndexTemplate.Skeleton variant="narrow" />

  if (d.empty)
    return (
      <IndexTemplate variant="narrow" header={header}>
        <div className="ani-empty">
          <p>{d.sentence}</p>
          <Button render={<Link to="/problems" />}>Open a problem</Button>
        </div>
      </IndexTemplate>
    )

  const stats = numbersOf(d)
  const weekly = d.weekly.map((w) => ({ week: weekLabel(w.week), solved: w.solved }))
  const anyWeekly = weekly.some((w) => w.solved > 0)
  const best = weekly.reduce((m, w) => (w.solved > m.solved ? w : m), weekly[0] ?? { week: '', solved: 0 })
  const topics = d.byTopic.filter((t) => t.solved > 0 || t.lost > 0).slice(0, 15)

  return (
    <IndexTemplate variant="narrow" header={header} toolbar={toolbar}>
      <div className="ani">
        {stats.length > 0 && <StatLine items={stats} label="This period in numbers" className="ani-stats" />}

        {anyWeekly && (
          <ChartFrame
            as="h2"
            title="Weekly solves, last 12 weeks"
            summary={`Problems solved each week for the last 12 weeks; the most was ${best.solved} in the week of ${best.week}.`}
            table={{
              columns: [
                { key: 'week', label: 'Week of' },
                { key: 'solved', label: 'Solved', numeric: true },
              ],
              rows: weekly,
            }}
          >
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weekly} margin={{ top: 4, right: 0, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--hair)" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tick={TICK} interval="preserveStartEnd" minTickGap={16} />
                <YAxis tickLine={false} axisLine={false} width={48} tick={TICK} allowDecimals={false} tickCount={4} />
                <Bar dataKey="solved" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                  {weekly.map((w, i) => (
                    <Cell key={w.week} className={i === weekly.length - 1 ? 'ani-bar-now' : 'ani-bar'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        )}

        {topics.length > 0 && (
          <section aria-labelledby="ani-topic-h">
            <h2 id="ani-topic-h" className="ani-h">
              By topic
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Topic</TableHead>
                  <TableHead className="ani-num">Solved</TableHead>
                  <TableHead className="ani-num ani-wide">Attempts per solve</TableHead>
                  <TableHead className="ani-acc-h">Accuracy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topics.map((t) => (
                  <TableRow key={t.topic}>
                    <TableCell>{t.topic}</TableCell>
                    <TableCell className="ani-num">{n(t.solved)}</TableCell>
                    <TableCell className="ani-num ani-wide">{t.attemptsPerSolve ?? '–'}</TableCell>
                    <TableCell>
                      {t.accuracy == null ? (
                        '–'
                      ) : (
                        <span className="ani-acc">
                          <span className="ani-acc-n">{t.accuracy}%</span>
                          <span className="ani-acc-bar" aria-hidden="true">
                            <span style={{ inlineSize: `${t.accuracy}%` }} />
                          </span>
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}

        {d.byBand.length > 0 && (
          <section aria-labelledby="ani-band-h">
            <h2 id="ani-band-h" className="ani-h">
              By difficulty
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rating band</TableHead>
                  <TableHead className="ani-num">Solved</TableHead>
                  <TableHead className="ani-num">Attempts per solve</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {d.byBand.map((b) => (
                  <TableRow key={b.band}>
                    <TableCell>{b.band}</TableCell>
                    <TableCell className="ani-num">{n(b.solved)}</TableCell>
                    <TableCell className="ani-num">{b.attemptsPerSolve}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}

        <p className="ani-quiet">Rating appears after your first rated contest.</p>
      </div>
    </IndexTemplate>
  )
}
