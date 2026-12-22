/*
  Report under Nexora Ink (docs/redesign/04-practice-gate.md §3.8): what is
  strong, what needs work and where the next marks are, in words; the
  charts on the same page (?view=charts; /gate/analytics opens it). The
  rules stay in gate/insights/report.ts (a subject is judged after 5
  answers, a topic after 3; the API's accuracy is a percentage, so
  rightShare). Each dot strip puts you (dot) against the members' median
  (tick) when 30 or more members answered that subject.
*/
import { PageLoading } from '@/components/page/Loading'
import { indiaToday } from '@/gate/examSchedule'
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { CircleCheck, Clock, Hourglass, ListChecks, RotateCcw, Scale, Target, TrendingDown, TrendingUp, type LucideIcon } from '@/components/icon/lucide'
import { ChartFrame } from '@/components/sc/chart-frame'
import { Segmented } from '@/components/sc/segmented'
import { StatLine, type Stat } from '@/components/sc/stat'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { ErrorRow } from '@/components/page/ErrorRow'
import { useApi } from '@/hooks/useApi'
import { GATE_ROUTES, gateApi } from '@/gate/api'
import { GateFrame } from '@/gate/ink/GateFrame'
import { fmtTime } from '@/gate/insights/format'
import { GATE_PACE_MS, MIN_SUBJECT, MIN_TOPIC, STRONG, WEAK, nextMarks, rightShare, standingOf, subjectWeight } from '@/gate/insights/report'
import { useSubjects } from '@/gate/insights/subjects'
import { useGateSummary, useTopicCounts } from '@/gate/shell/useGateData'
import { useGateExam } from '@/gate/shell/examStore'
import { practiceLink } from '@/gate/shell/links'
import './report-ink.css'

const pct = (v: number) => `${Math.round(v * 100)}%`
const TICK = { fill: 'var(--text-2)', fontSize: 12, fontFamily: 'var(--font-ui)' }
const iso = (t: number) => new Date(t).toISOString().slice(0, 10)

/** Your share right as a filled bar in the section's tone, with the members' median as a tick
    when 30 or more members answered (the same facts the old dot strip showed). */
function AccBar({ you, median }: { you: number; median?: number }) {
  const v = Math.max(0, Math.min(1, you))
  const name = `You ${pct(you)}${median != null ? `, members' median ${pct(median)}` : ''}`
  return (
    <span className="rpi-meter" role="img" aria-label={name}>
      <span className="rpi-meter-fill" style={{ inlineSize: `${v * 100}%` }} />
      {median != null && <span className="rpi-meter-median" style={{ insetInlineStart: `${Math.max(0, Math.min(1, median)) * 100}%` }} />}
    </span>
  )
}

/** A section on its own card: a toned icon tile, the title, a count and a plain line under it. */
function Card({ id, title, tone, icon, count, note, action, children }: { id: string; title: string; tone: string; icon: LucideIcon; count?: number; note?: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rpi-card" data-tone={tone}>
      <header className="rpi-card-head">
        <span className="rpi-card-icon" aria-hidden="true">
          <Icon icon={icon} size={16} />
        </span>
        <div className="rpi-card-titles">
          <h2 id={id} className="rpi-h">
            {title}
            {count != null && <span className="rpi-count tnum">{count}</span>}
          </h2>
          {note && <p className="rpi-quiet">{note}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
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
  const steady = subjects.filter((x) => x.standing === 'steady').sort((a, b) => (b.right ?? 0) - (a.right ?? 0))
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
    if (!parts.length) parts.push(`${answered} ${answered === 1 ? 'answer' : 'answers'} so far. Subjects are judged after ${MIN_SUBJECT} answers each.`)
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
        <PageLoading label="Loading your report" />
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
            totals={s.totals}
            net={s.bySubject.reduce((a, x) => a + x.marksGained - x.marksLost, 0)}
            strong={strong}
            steady={steady}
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
type Totals = NonNullable<ReturnType<typeof useGateSummary>['data']>['totals']

/** A quiet pill that opens practice. */
function PractiseLink({ to, children, label }: { to: string; children: ReactNode; label: string }) {
  return (
    <Button variant="secondary" size="sm" render={<Link to={to} aria-label={label} />}>
      {children}
    </Button>
  )
}

function SubjectRows({ rows, med, exam }: { rows: Row[]; med: Record<string, { rightShare: number }>; exam: 'CSE' | 'DA' }) {
  return (
    <ul className="rpi-rows">
      {rows.map((x) => (
        <li key={x.id} className="rpi-row">
          <span className="rpi-name">
            {x.name}
            <span className="rpi-sub rpi-answers tnum">{x.stat?.attempted ?? 0} answers</span>
          </span>
          <span className="rpi-acc rpi-acc-row">
            <AccBar you={x.right ?? 0} median={med[x.id]?.rightShare} />
            <span className="rpi-pct tnum">{pct(x.right ?? 0)}</span>
          </span>
          <PractiseLink to={practiceLink({ exam, subject: x.id })} label={`Practise 10 in ${x.name}`}>
            Practise 10
          </PractiseLink>
        </li>
      ))}
    </ul>
  )
}

/** A key number on a toned tile. */
function Tile({ label, value, note, tone, icon }: { label: string; value: string; note?: string; tone: string; icon: LucideIcon }) {
  return (
    <div className="rpi-tile" data-tone={tone}>
      <span className="rpi-tile-icon" aria-hidden="true">
        <Icon icon={icon} size={16} />
      </span>
      <p className="rpi-tile-label">{label}</p>
      <p className="rpi-tile-value tnum">{value}</p>
      {note && <p className="rpi-tile-note">{note}</p>}
    </div>
  )
}

function Summary({
  totals,
  net,
  strong,
  steady,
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
  totals: Totals
  net: number
  strong: Row[]
  steady: Row[]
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
  const right = totals.attempted ? totals.correct / totals.attempted : 0
  const netText = (Math.round(net * 100) / 100).toLocaleString('en-IN')
  const nextRows = [
    ...next.weak.map((t) => ({ ...t, started: true })),
    ...next.unstarted.slice(0, Math.max(0, 5 - next.weak.length)).map((t) => ({ ...t, started: false })),
  ]
  return (
    <>
      <div className="rpi-tiles">
        <Tile label="Answered" value={totals.attempted.toLocaleString('en-IN')} note="questions so far" tone="blue" icon={ListChecks} />
        <Tile label="Right" value={pct(right)} note={`${totals.correct.toLocaleString('en-IN')} of ${totals.attempted.toLocaleString('en-IN')}`} tone="jade" icon={Target} />
        <Tile label="Net marks" value={net > 0 ? `+${netText}` : netText} note="after negative marking" tone="violet" icon={Scale} />
        {totals.avgTimeMs ? (
          <Tile label="Average time" value={fmtTime(totals.avgTimeMs)} note={`GATE pace ${fmtTime(GATE_PACE_MS)}`} tone="amber" icon={Clock} />
        ) : null}
      </div>

      {weak.length > 0 && (
        <Card id="rpi-weak" title="Needs work" tone="amber" icon={TrendingDown} count={weak.length} note={`Under ${pct(WEAK)} right. Practise 10 opens ten questions from that subject.`}>
          <SubjectRows rows={weak} med={med} exam={exam} />
        </Card>
      )}
      {nextRows.length > 0 && (
        <Card id="rpi-next" title="Where the next marks are" tone="indigo" icon={Target} note="Topics that carry many past questions and where you are lowest, or haven't started.">
          <ul className="rpi-rows">
            {nextRows.map((t) => {
              const name = topicName(t.subject, t.topic)
              return (
                <li key={`${t.subject}/${t.topic}`} className="rpi-row rpi-row-next">
                  <span className="rpi-name">
                    {name}
                    <span className="rpi-sub">{subjectName(t.subject)}</span>
                  </span>
                  <span className="rpi-facts">
                    <span className="rpi-chip tnum">{pct(t.weight)} of past questions</span>
                    <span className="rpi-chip tnum" data-quiet={t.started ? undefined : ''}>
                      {t.started ? `you're at ${pct(t.accuracy ?? 0)}` : 'not started'}
                    </span>
                  </span>
                  <PractiseLink to={practiceLink({ exam, subject: t.subject, topic: t.topic })} label={`${t.started ? 'Practise' : 'Start'} ${name}`}>
                    {t.started ? 'Practise' : 'Start'}
                  </PractiseLink>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
      {mistakes > 0 && (
        <Card
          id="rpi-mistakes"
          title="Recent mistakes"
          tone="ruby"
          icon={RotateCcw}
          count={mistakes}
          note="Questions you got wrong lately, ready to try again."
          action={
            <PractiseLink to={`${GATE_ROUTES.practice}?ids=${mistakeIds.join(',')}`} label={`Retry ${Math.min(mistakes, 20)} recent mistakes`}>
              Retry {Math.min(mistakes, 20)}
            </PractiseLink>
          }
        />
      )}
      {strong.length > 0 && (
        <Card id="rpi-strong" title="Strong" tone="jade" icon={TrendingUp} count={strong.length} note={`${pct(STRONG)} or more right, after ${MIN_SUBJECT} answers or more.`}>
          <SubjectRows rows={strong} med={med} exam={exam} />
        </Card>
      )}
      {steady.length > 0 && (
        <Card id="rpi-steady" title="Steady" tone="blue" icon={CircleCheck} count={steady.length} note={`Between ${pct(WEAK)} and ${pct(STRONG)} right.`}>
          <SubjectRows rows={steady} med={med} exam={exam} />
        </Card>
      )}
      {early.length > 0 && (
        <Card id="rpi-early" title="Too early to tell" tone="gray" icon={Hourglass} note={`Each subject is judged after ${MIN_SUBJECT} answers.`}>
          <ul className="rpi-chips">
            {early.map((x) => (
              <li key={x.id}>
                <Link to={practiceLink({ exam, subject: x.id })} className="rpi-chip rpi-chip-link">
                  {x.name} <span className="tnum">· {x.stat?.attempted ?? 0} of {MIN_SUBJECT}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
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
    const end = Date.parse(`${indiaToday(today)}T00:00:00Z`)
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
