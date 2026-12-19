/*
  Report under Nexora Ink (docs/redesign/04-practice-gate.md §3.8): what is
  strong, what needs work and where the next marks are, in words; the
  charts on the same page (?view=charts; /gate/analytics opens it). The
  rules stay in gate/insights/report.ts (a subject is judged after 5
  answers, a topic after 3; the API's accuracy is a percentage, so
  rightShare). Each dot strip puts you (dot) against the members' median
  (tick) when 30 or more members answered that subject.
*/
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/sc/button'
import { ChartFrame } from '@/components/sc/chart-frame'
import { Segmented } from '@/components/sc/segmented'
import { StatLine, type Stat } from '@/components/sc/stat'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { ErrorRow } from '@/components/page/ErrorRow'
import { useApi } from '@/hooks/useApi'
import { GATE_ROUTES, gateApi } from '@/gate/api'
import { GateFrame } from '@/gate/ink/GateFrame'
import { fmtTime } from '@/gate/insights/format'
import { GATE_PACE_MS, MIN_SUBJECT, MIN_TOPIC, nextMarks, rightShare, standingOf, subjectWeight } from '@/gate/insights/report'
import { useSubjects } from '@/gate/insights/subjects'
import { useGateSummary, useTopicCounts } from '@/gate/shell/useGateData'
import { useGateExam } from '@/gate/shell/examStore'
import { practiceLink } from '@/gate/shell/links'
import './report-ink.css'

const pct = (v: number) => `${Math.round(v * 100)}%`
const TICK = { fill: 'var(--text-2)', fontSize: 12, fontFamily: 'var(--font-ui)' }
const iso = (t: number) => new Date(t).toISOString().slice(0, 10)

/** You (dot) against the members' median (tick), 160×16. */
function DotStrip({ you, median, warn }: { you: number; median?: number; warn?: boolean }) {
  const x = (v: number) => 4 + Math.max(0, Math.min(1, v)) * 152
  const name = `You ${pct(you)}${median != null ? `, members' median ${pct(median)}` : ''}`
  return (
    <svg className="rpi-strip" viewBox="0 0 160 16" width="160" height="16" role="img" aria-label={name}>
      <line x1="4" x2="156" y1="8" y2="8" className="rpi-track" />
      {median != null && <line x1={x(median)} x2={x(median)} y1="3" y2="13" className="rpi-median" />}
      <circle cx={x(you)} cy="8" r="3" className={warn ? 'rpi-you rpi-you-warn' : 'rpi-you'} />
    </svg>
  )
}

function csvOf(rows: { name: string; weight: number; answers: number; right: number | null; time: number | null }[]) {
  const q = (s: string) => `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`
  return [['Subject', 'Share of GATE %', 'Answers', 'Right %', 'Average time (s)'], ...rows.map((r) => [r.name, Math.round(r.weight * 100), r.answers, r.right == null ? '' : Math.round(r.right * 100), r.time == null ? '' : Math.round(r.time / 1000)])]
    .map((r) => r.map((c) => q(String(c))).join(','))
    .join('\n')
}

export default function GateReportInk() {
  const [exam] = useGateExam()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'charts' ? 'charts' : 'summary'
  const summary = useGateSummary()
  const facets = useTopicCounts(exam)
  const medians = useApi(() => gateApi.medians(exam).catch(() => null), [exam], { cacheKey: `gate:medians:${exam}` })
  const { list, subjectName, topicName } = useSubjects(exam)
  const s = summary.data
  const answered = s?.totals.attempted ?? 0
  const subjCounts = useMemo(() => facets.data?.subject ?? {}, [facets.data])

  const subjects = useMemo(() => {
    const stat = new Map((s?.bySubject ?? []).map((x) => [x.subject, x]))
    return list
      .filter((x) => x.id !== 'legacy' && (subjCounts[x.id] ?? 0) > 0)
      .map((x) => {
        const st = stat.get(x.id)
        return { id: x.id, name: x.name, stat: st, standing: standingOf(st, MIN_SUBJECT), weight: subjectWeight(subjCounts, x.id), right: st && st.attempted ? rightShare(st) : null }
      })
      .sort((a, b) => b.weight - a.weight)
  }, [list, s, subjCounts])
  const strong = subjects.filter((x) => x.standing === 'strong').sort((a, b) => (b.right ?? 0) - (a.right ?? 0))
  const weak = subjects.filter((x) => x.standing === 'weak').sort((a, b) => (a.right ?? 0) - (b.right ?? 0))
  const early = subjects.filter((x) => x.standing === 'early')
  const next = useMemo(() => nextMarks(facets.data?.topic ?? {}, s?.byTopic ?? [], { limit: 5 }), [facets.data, s])
  const mistakes = useMemo(() => {
    const seen = new Set<string>()
    return (s?.recent ?? []).filter((r) => r.outcome === 'wrong' && !seen.has(r.questionId) && seen.add(r.questionId))
  }, [s])
  const med = medians.data?.subjects ?? {}

  // The lead sentence: only facts the numbers hold.
  const lead = (() => {
    if (!answered) return undefined
    const parts: string[] = []
    const top = strong[0]
    if (top?.stat) parts.push(`You're strongest in ${top.name} (${pct(top.right ?? 0)} over ${top.stat.attempted} answers).`)
    const n = next.weak[0]
    if (n) parts.push(`The most marks are waiting in ${topicName(n.subject, n.topic)}: ${pct(n.weight)} of past questions, you're at ${pct(n.accuracy ?? 0)}.`)
    if (!parts.length) parts.push(`${answered} answers so far. Subjects are judged after ${MIN_SUBJECT} answers each.`)
    return parts.join(' ')
  })()
  const practiseFirst = next.weak[0] ?? next.unstarted[0]

  const download = () => {
    const url = URL.createObjectURL(
      new Blob([csvOf(subjects.map((x) => ({ name: x.name, weight: x.weight, answers: x.stat?.attempted ?? 0, right: x.right, time: x.stat?.avgTimeMs ?? null })))], { type: 'text/csv' }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = `nexora-gate-report-${exam}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const header = {
    title: 'Report',
    fact: lead,
    primary: practiseFirst ? (
      <Button render={<Link to={practiceLink({ exam, subject: practiseFirst.subject, topic: practiseFirst.topic })} />}>Practise 10</Button>
    ) : (
      <Button render={<Link to={GATE_ROUTES.pyqs} />}>Choose questions</Button>
    ),
  }

  const toggle = (
    <div className="rpi-toggle">
      <Segmented
        label="View"
        value={view}
        onValueChange={(v) => setParams(v === 'charts' ? { view: 'charts' } : {}, { replace: true })}
        options={[
          { value: 'summary', label: 'Summary' },
          { value: 'charts', label: 'Charts' },
        ]}
        size="sm"
      />
      {answered > 0 && (
        <button type="button" className="rpi-link" onClick={download}>
          Export CSV
        </button>
      )}
    </div>
  )

  if (summary.error && !s)
    return (
      <GateFrame {...header}>
        <ErrorRow message="Your report couldn't load." onRetry={summary.refetch} />
      </GateFrame>
    )
  if (!s)
    return (
      <GateFrame {...header}>
        <p className="rpi-quiet">Loading your report…</p>
      </GateFrame>
    )
  if (!answered)
    return (
      <GateFrame {...header} fact="Your report starts with a few answers.">
        <p className="rpi-quiet">
          Each subject is judged once you have answered {MIN_SUBJECT} of its questions, and each topic after {MIN_TOPIC}.
        </p>
      </GateFrame>
    )

  return (
    <GateFrame {...header}>
      <div className="rpi">
        {toggle}
        {view === 'summary' ? (
          <Summary
            strong={strong}
            weak={weak}
            early={early}
            med={med}
            exam={exam}
            next={next}
            subjectName={subjectName}
            topicName={topicName}
            mistakes={mistakes.length}
            mistakeIds={mistakes.slice(0, 20).map((m) => m.questionId)}
          />
        ) : (
          <Charts s={s} subjects={subjects} />
        )}
      </div>
    </GateFrame>
  )
}

type Row = { id: string; name: string; stat?: { attempted: number }; right: number | null }

function SubjectRows({ rows, med, exam, warn }: { rows: Row[]; med: Record<string, { rightShare: number }>; exam: 'CSE' | 'DA'; warn?: boolean }) {
  return (
    <ul className="rpi-rows">
      {rows.map((x) => (
        <li key={x.id} className="rpi-row">
          <span className="rpi-name">{x.name}</span>
          <span className="rpi-n rpi-answers tnum">{x.stat?.attempted ?? 0} answers</span>
          <span className="rpi-n rpi-pct tnum">{pct(x.right ?? 0)}</span>
          <DotStrip you={x.right ?? 0} median={med[x.id]?.rightShare} warn={warn} />
          <Link to={practiceLink({ exam, subject: x.id })} className="rpi-link" aria-label={`Practise 10 in ${x.name}`}>
            Practise 10
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Summary({
  strong,
  weak,
  early,
  med,
  exam,
  next,
  subjectName,
  topicName,
  mistakes,
  mistakeIds,
}: {
  strong: Row[]
  weak: Row[]
  early: Row[]
  med: Record<string, { rightShare: number }>
  exam: 'CSE' | 'DA'
  next: ReturnType<typeof nextMarks>
  subjectName: (id: string) => string
  topicName: (s: string, t: string) => string
  mistakes: number
  mistakeIds: string[]
}) {
  return (
    <>
      {strong.length > 0 && (
        <section aria-labelledby="rpi-strong">
          <h2 id="rpi-strong" className="rpi-h">
            Strong
          </h2>
          <SubjectRows rows={strong} med={med} exam={exam} />
        </section>
      )}
      {weak.length > 0 && (
        <section aria-labelledby="rpi-weak">
          <h2 id="rpi-weak" className="rpi-h">
            Needs work
          </h2>
          <SubjectRows rows={weak} med={med} exam={exam} warn />
        </section>
      )}
      {(next.weak.length > 0 || next.unstarted.length > 0) && (
        <section aria-labelledby="rpi-next">
          <h2 id="rpi-next" className="rpi-h">
            Where the next marks are
          </h2>
          <ul className="rpi-rows">
            {next.weak.map((t) => (
              <li key={`${t.subject}/${t.topic}`} className="rpi-row rpi-row-2">
                <span className="rpi-name">
                  {topicName(t.subject, t.topic)} <span className="rpi-sub">· {subjectName(t.subject)}</span>
                </span>
                <span className="rpi-n tnum">
                  {pct(t.weight)} of past questions · you're at {pct(t.accuracy ?? 0)}
                </span>
                <Link to={practiceLink({ exam, subject: t.subject, topic: t.topic })} className="rpi-link" aria-label={`Practise ${topicName(t.subject, t.topic)}`}>
                  Practise
                </Link>
              </li>
            ))}
            {next.unstarted.slice(0, Math.max(0, 5 - next.weak.length)).map((t) => (
              <li key={`${t.subject}/${t.topic}`} className="rpi-row rpi-row-2">
                <span className="rpi-name">
                  {topicName(t.subject, t.topic)} <span className="rpi-sub">· {subjectName(t.subject)}</span>
                </span>
                <span className="rpi-n tnum">{pct(t.weight)} of past questions · not started</span>
                <Link to={practiceLink({ exam, subject: t.subject, topic: t.topic })} className="rpi-link" aria-label={`Start ${topicName(t.subject, t.topic)}`}>
                  Start
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {early.length > 0 && (
        <section aria-labelledby="rpi-early">
          <h2 id="rpi-early" className="rpi-h">
            Too early to tell
          </h2>
          <p className="rpi-quiet">
            {early.map((x) => `${x.name} (${x.stat?.attempted ?? 0} of ${MIN_SUBJECT})`).join(' · ')}
          </p>
        </section>
      )}
      {mistakes > 0 && (
        <section aria-labelledby="rpi-mistakes" className="rpi-head">
          <h2 id="rpi-mistakes" className="rpi-h">
            Recent mistakes ({mistakes})
          </h2>
          <Link to={`${GATE_ROUTES.practice}?ids=${mistakeIds.join(',')}`} className="rpi-link">
            Retry all
          </Link>
        </section>
      )}
    </>
  )
}

function Charts({ s, subjects }: { s: NonNullable<ReturnType<typeof useGateSummary>['data']>; subjects: (Row & { weight: number; stat?: { attempted: number; avgTimeMs: number } })[] }) {
  const [today] = useState(() => Date.now())
  const t = s.totals
  const stats: Stat[] = [{ label: 'Answered', value: t.attempted.toLocaleString('en-IN') }]
  if (t.attempted) stats.push({ label: 'Right', value: pct(t.correct / t.attempted) })
  if (t.avgTimeMs) stats.push({ label: 'Average time', value: fmtTime(t.avgTimeMs), note: `GATE pace ${fmtTime(GATE_PACE_MS)}` })
  const net = s.bySubject.reduce((a, x) => a + x.marksGained - x.marksLost, 0)
  if (net) stats.push({ label: 'Net marks', value: (Math.round(net * 100) / 100).toLocaleString('en-IN') })

  // Answers per week, the last 12 weeks.
  const weeks = useMemo(() => {
    const end = Date.parse(`${iso(today)}T00:00:00Z`)
    const monday = end - ((new Date(end).getUTCDay() + 6) % 7) * 86_400_000
    return Array.from({ length: 12 }, (_, k) => {
      const from = monday - (11 - k) * 7 * 86_400_000
      let n = 0
      for (let d = 0; d < 7; d++) n += s.activity[iso(from + d * 86_400_000)] ?? 0
      return { week: new Date(from).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }), answers: n }
    })
  }, [s.activity, today])
  const anyWeeks = weeks.some((w) => w.answers > 0)
  const tried = subjects.filter((x) => (x.stat?.attempted ?? 0) > 0)
  const types = s.byType.filter((x) => x.attempted > 0)
  const years = s.byYear.filter((x) => x.attempted > 0).sort((a, b) => b.year - a.year)

  return (
    <>
      <StatLine items={stats} label="Your GATE practice in numbers" />
      {anyWeeks && (
        <ChartFrame
          as="h2"
          title="Answers per week, last 12 weeks"
          summary={`Past questions answered each week for the last 12 weeks, ${weeks.reduce((a, w) => a + w.answers, 0)} in all.`}
          table={{
            columns: [
              { key: 'week', label: 'Week of' },
              { key: 'answers', label: 'Answers', numeric: true },
            ],
            rows: weeks,
          }}
        >
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weeks} margin={{ top: 4, right: 0, bottom: 0, left: -24 }}>
              <CartesianGrid vertical={false} stroke="var(--hair)" />
              <XAxis dataKey="week" tickLine={false} axisLine={false} tick={TICK} interval="preserveStartEnd" minTickGap={16} />
              <YAxis tickLine={false} axisLine={false} width={48} tick={TICK} allowDecimals={false} tickCount={4} />
              <Bar dataKey="answers" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                {weeks.map((w, k) => (
                  <Cell key={w.week} className={k === weeks.length - 1 ? 'rpi-bar-now' : 'rpi-bar'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      )}
      {tried.length > 0 && (
        <section aria-labelledby="rpi-by-subject">
          <h2 id="rpi-by-subject" className="rpi-h">
            By subject
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead className="rpi-num">Answers</TableHead>
                <TableHead className="rpi-acc-h">Right</TableHead>
                <TableHead className="rpi-num rpi-wide">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tried.map((x) => (
                <TableRow key={x.id}>
                  <TableCell>{x.name}</TableCell>
                  <TableCell className="rpi-num">{x.stat?.attempted}</TableCell>
                  <TableCell>
                    <span className="rpi-acc">
                      <span className="rpi-acc-n tnum">{pct(x.right ?? 0)}</span>
                      <span className="rpi-acc-bar" aria-hidden="true">
                        <span style={{ inlineSize: pct(x.right ?? 0) }} />
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="rpi-num rpi-wide">{x.stat?.avgTimeMs ? fmtTime(x.stat.avgTimeMs) : '–'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
      {types.length > 0 && (
        <section aria-labelledby="rpi-by-type">
          <h2 id="rpi-by-type" className="rpi-h">
            By question type
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead className="rpi-num">Answers</TableHead>
                <TableHead className="rpi-num">Right</TableHead>
                <TableHead className="rpi-num rpi-wide">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {types.map((x) => (
                <TableRow key={x.type}>
                  <TableCell>{x.type}</TableCell>
                  <TableCell className="rpi-num">{x.attempted}</TableCell>
                  <TableCell className="rpi-num">{Math.round(x.accuracy)}%</TableCell>
                  <TableCell className="rpi-num rpi-wide">{x.avgTimeMs ? fmtTime(x.avgTimeMs) : '–'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
      {years.length > 0 && (
        <section aria-labelledby="rpi-by-year">
          <h2 id="rpi-by-year" className="rpi-h">
            By paper year
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Year</TableHead>
                <TableHead className="rpi-num">Answers</TableHead>
                <TableHead className="rpi-num">Right</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {years.map((x) => (
                <TableRow key={x.year}>
                  <TableCell className="tnum">{x.year}</TableCell>
                  <TableCell className="rpi-num">{x.attempted}</TableCell>
                  <TableCell className="rpi-num">{Math.round(x.accuracy)}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </>
  )
}
