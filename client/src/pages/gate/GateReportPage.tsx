/*
  GATE report: how a student is really doing on past questions, in words.

    four numbers: accuracy, net marks per answer (GATE scoring), speed
      against GATE pace, and how much of the bank has been tried
    strengths and what needs work: subjects judged only with enough answers
    where the next marks are: topics GATE asks often that are still being lost,
      and the most-asked topics not yet started, each one click from practice
    every subject in one table: its share of GATE, answers, accuracy, time,
      net marks, standing
    question kinds and speed: where rushing or slowness costs marks
    recent tests

  The rules live in gate/insights/report.ts (tested in tests/gate-report.test.js)
  and are stated on the page. The full charts stay on /gate/analytics.
*/
import { useInk } from '@/lib/ink'
import GateReportInk from './ink/GateReportInk'
import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '@/components/ui'
import { GATE_ROUTES, type SubjectStat } from '@/gate/api'
import { GateShell } from '@/gate/shell/GateShell'
import { useGateExam } from '@/gate/shell/examStore'
import { useGateSummary, useGateTests, useTopicCounts } from '@/gate/shell/useGateData'
import { practiceLink, testLink } from '@/gate/shell/links'
import { useSubjects } from '@/gate/insights/subjects'
import { EmptyHint, LinkButton, Panel, PanelLink } from '@/gate/insights/ui'
import { fmtMarks, fmtTime } from '@/gate/insights/format'
import { TestLine } from '@/gate/insights/TestLine'
import {
  GATE_PACE_MS,
  MIN_SUBJECT,
  MIN_TOPIC,
  STANDING_LABEL,
  STRONG,
  WEAK,
  netPerAttempt,
  nextMarks,
  paceOf,
  reasonOf,
  rightShare,
  standingOf,
  subjectWeight,
  type Standing,
} from '@/gate/insights/report'
import { useGateProgress } from '@/gate/progress'
import '@/gate/insights/pyqs.css'
import '@/gate/insights/report.css'

const pctOf = (v: number) => `${Math.round(v * 100)}%`
const PACE_WORD = { fast: 'Faster than GATE pace', 'on-pace': 'On GATE pace', slow: 'Slower than GATE pace' } as const

function Figure({ label, value, note, loading }: { label: string; value: ReactNode; note: ReactNode; loading?: boolean }) {
  return (
    <div className="rp-figure ui-solid">
      <p className="text-[13px] text-text-muted">{label}</p>
      {loading ? <Skeleton className="mt-2 h-8 w-20" /> : <p className="rp-figure-n">{value}</p>}
      <p className="mt-1 text-[12.5px] leading-snug text-text-secondary">{note}</p>
    </div>
  )
}

function Tag({ standing }: { standing: Standing }) {
  return (
    <span className="pq-tag" data-standing={standing}>
      {STANDING_LABEL[standing]}
    </span>
  )
}

/** Nexora Ink (04 §3.8) or today's look, by the site switch. */
export default function GateReportPage() {
  return useInk() ? <GateReportInk /> : <GateReportOld />
}

function GateReportOld() {
  const [exam] = useGateExam()
  const summary = useGateSummary()
  const tests = useGateTests()
  const facets = useTopicCounts(exam)
  const progress = useGateProgress()
  const { list, subjectName, topicName } = useSubjects(exam)
  const s = summary.data
  const loading = summary.loading && !s

  const tried = useMemo(() => Object.values(progress).filter((p) => p.attempts > 0).length, [progress])
  const bankTotal = facets.data?.total ?? s?.totals.questionsInBank ?? 0
  const subjCounts = facets.data?.subject ?? {}

  const subjects = useMemo(() => {
    const stat = new Map((s?.bySubject ?? []).map((x) => [x.subject, x]))
    return list
      .filter((x) => (subjCounts[x.id] ?? 0) > 0)
      .map((x) => {
        const st = stat.get(x.id)
        return { id: x.id, name: x.name, stat: st, standing: standingOf(st, MIN_SUBJECT), weight: subjectWeight(subjCounts, x.id) }
      })
      .sort((a, b) => b.weight - a.weight)
  }, [list, s, subjCounts])

  const strong = subjects.filter((x) => x.standing === 'strong').sort((a, b) => rightShare(b.stat) - rightShare(a.stat))
  const weak = subjects.filter((x) => x.standing === 'weak').sort((a, b) => rightShare(a.stat) - rightShare(b.stat))
  const early = subjects.filter((x) => x.standing === 'early')
  const next = useMemo(() => nextMarks(facets.data?.topic ?? {}, s?.byTopic ?? [], { limit: 6 }), [facets.data, s])

  const totals = s?.totals
  const graded = (s?.bySubject ?? []).reduce(
    (a, x) => ({ attempted: a.attempted + x.attempted, gained: a.gained + x.marksGained, lost: a.lost + x.marksLost }),
    { attempted: 0, gained: 0, lost: 0 },
  )
  const net = netPerAttempt({ attempted: graded.attempted, marksGained: graded.gained, marksLost: graded.lost })
  const pace = paceOf(totals?.avgTimeMs)
  const hasData = (totals?.attempted ?? 0) > 0

  const kinds = (s?.byType ?? []).filter((t) => t.attempted > 0).sort((a, b) => b.attempted - a.attempted)
  const done = (tests.data ?? []).filter((t) => t.submittedAt && t.result).slice(0, 5)

  return (
    <GateShell title="Your report" subtitle="What you are strong at, what needs work, and where the next marks are.">
      {!loading && !hasData ? (
        <Panel title="Your report starts with a few answers" icon="chart">
          <EmptyHint
            icon="chart"
            title="Answer a few past questions to see your report"
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <LinkButton to={GATE_ROUTES.pyqs} variant="primary" icon="play">
                  Choose questions
                </LinkButton>
                <LinkButton to={testLink({ exam, preset: 'random', count: 10, durationMin: 30 })} icon="timer">
                  10-question test
                </LinkButton>
              </div>
            }
          >
            Each subject is judged once you have answered {MIN_SUBJECT} of its questions, and each topic after {MIN_TOPIC}. Until then it says “too early to tell”.
          </EmptyHint>
        </Panel>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          {/* Four numbers */}
          <div className="rp-figures">
            <Figure
              label="Accuracy"
              loading={loading}
              value={totals && totals.attempted ? pctOf(totals.correct / totals.attempted) : '—'}
              note={totals ? `${totals.correct} right of ${totals.attempted} answers` : ''}
            />
            <Figure
              label="Net marks per answer"
              loading={loading}
              value={net === null ? '—' : fmtMarks(net)}
              note="With GATE's negative marking on wrong MCQs"
            />
            <Figure
              label="Time per question"
              loading={loading}
              value={fmtTime(totals?.avgTimeMs)}
              note={pace ? `${PACE_WORD[pace]} (${fmtTime(GATE_PACE_MS)})` : `GATE pace is ${fmtTime(GATE_PACE_MS)}`}
            />
            <Figure
              label="Questions tried"
              loading={loading}
              value={tried.toLocaleString('en-IN')}
              note={bankTotal ? `${pctOf(tried / bankTotal)} of ${bankTotal.toLocaleString('en-IN')} past questions` : ''}
            />
          </div>

          {/* Strengths and what needs work */}
          <div className="rp-two">
            <Panel title="Strong" icon="trophy" subtitle={`${pctOf(STRONG)} or more right, from ${MIN_SUBJECT}+ answers`}>
              {strong.length ? (
                <ul className="rp-list">
                  {strong.map((x) => (
                    <li key={x.id}>
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium text-text-primary">{x.name}</span>
                        <span className="block text-[12.5px] text-text-muted">{reasonOf(x.stat, MIN_SUBJECT, fmtTime, x.stat?.avgTimeMs)}</span>
                      </span>
                      <span className="rp-pct" data-standing="strong">
                        {pctOf(rightShare(x.stat))}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rp-none">No subject is there yet. Keep going: a subject counts once you have {MIN_SUBJECT} answers in it.</p>
              )}
            </Panel>
            <Panel title="Needs work" icon="target" subtitle={`Under ${pctOf(WEAK)} right, from ${MIN_SUBJECT}+ answers`}>
              {weak.length ? (
                <ul className="rp-list">
                  {weak.map((x) => (
                    <li key={x.id}>
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium text-text-primary">{x.name}</span>
                        <span className="block text-[12.5px] text-text-muted">{reasonOf(x.stat, MIN_SUBJECT, fmtTime, x.stat?.avgTimeMs)}</span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="rp-pct" data-standing="weak">
                          {pctOf(rightShare(x.stat))}
                        </span>
                        <Link to={practiceLink({ exam, subject: x.id, status: 'wrong' })} className="rp-act">
                          Fix mistakes
                        </Link>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rp-none">Nothing below {pctOf(WEAK)} so far.</p>
              )}
              {early.length > 0 && (
                <p className="mt-3 text-[12.5px] leading-relaxed text-text-muted">
                  Too early to tell: {early.map((x) => `${x.name} (${MIN_SUBJECT - (x.stat?.attempted ?? 0)} more)`).join(', ')}.
                </p>
              )}
            </Panel>
          </div>

          {/* Where the next marks are */}
          <Panel
            title="Where the next marks are"
            icon="crosshair"
            subtitle="Topics GATE asks often that you are still losing: how often it is asked × how much you miss"
            action={<PanelLink to={testLink({ exam, focus: 'weak', count: 15, durationMin: 45 })}>Test on these</PanelLink>}
          >
            {next.weak.length ? (
              <ol className="rp-next">
                {next.weak.map((t, k) => (
                  <li key={`${t.subject}/${t.topic}`}>
                    <span className="rp-rank tabular-nums">{k + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium text-text-primary">{topicName(t.subject, t.topic)}</span>
                      <span className="block text-[12.5px] text-text-muted">
                        {subjectName(t.subject)} · {pctOf(t.weight)} of past questions · {pctOf(t.accuracy ?? 0)} right in {t.attempted}
                      </span>
                    </span>
                    <span className="rp-weight" role="img" aria-label={`Priority ${Math.round(t.score * 1000) / 10}`}>
                      <span style={{ width: `${Math.min(100, Math.round((t.score / next.weak[0]!.score) * 100))}%` }} />
                    </span>
                    <Link to={practiceLink({ exam, subject: t.subject, topic: t.topic })} className="rp-act">
                      Practise
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="rp-none">A topic shows up here once you have {MIN_TOPIC} answers in it and are under {pctOf(STRONG)}.</p>
            )}
            {next.unstarted.length > 0 && (
              <div className="mt-5">
                <p className="text-[13px] font-medium text-text-primary">Often asked, not started yet</p>
                <ul className="rp-chips">
                  {next.unstarted.map((t) => (
                    <li key={`${t.subject}/${t.topic}`}>
                      <Link to={practiceLink({ exam, subject: t.subject, topic: t.topic, status: 'unseen' })} className="rp-chip">
                        {topicName(t.subject, t.topic)}
                        <span className="text-text-muted">{pctOf(t.weight)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>

          {/* Every subject */}
          <Panel title="Every subject" icon="list" subtitle="Biggest share of GATE first">
            <div className="rp-table-wrap">
              <table className="rp-table">
                <thead>
                  <tr>
                    <th scope="col">Subject</th>
                    <th scope="col">Share of GATE</th>
                    <th scope="col">Answers</th>
                    <th scope="col">Accuracy</th>
                    <th scope="col">Time each</th>
                    <th scope="col">Net marks</th>
                    <th scope="col">Standing</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((x) => (
                    <SubjectRow key={x.id} id={x.id} name={x.name} weight={x.weight} stat={x.stat} standing={x.standing} exam={exam} />
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="rp-two">
            {/* Kinds and speed */}
            <Panel title="Question kinds and speed" icon="timer" subtitle={`GATE pace: ${fmtTime(GATE_PACE_MS)} a question`}>
              {kinds.length ? (
                <ul className="rp-list">
                  {kinds.map((t) => {
                    const p = paceOf(t.avgTimeMs)
                    const rushing = p === 'fast' && rightShare(t) < WEAK && t.attempted >= MIN_TOPIC
                    const slow = p === 'slow' && t.attempted >= MIN_TOPIC
                    return (
                      <li key={t.type}>
                        <span className="min-w-0">
                          <span className="block text-[14px] font-medium text-text-primary">{t.type}</span>
                          <span className="block text-[12.5px] text-text-muted">
                            {pctOf(rightShare(t))} right in {t.attempted} · {fmtTime(t.avgTimeMs)} each
                          </span>
                          {(rushing || slow) && (
                            <span className="mt-1 block text-[12.5px] text-state-warning">
                              {rushing ? 'Quick but often wrong: slow down and check the options.' : 'Slower than GATE allows: practise these against the clock.'}
                            </span>
                          )}
                        </span>
                        <Link to={practiceLink({ exam, type: t.type })} className="rp-act">
                          Practise
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="rp-none">No answers yet.</p>
              )}
            </Panel>

            {/* Tests */}
            <Panel title="Recent tests" icon="clock" action={<PanelLink to={GATE_ROUTES.tests}>All tests</PanelLink>}>
              {done.length ? (
                <div className="divide-y divide-border/60">
                  {done.map((t) => (
                    <TestLine key={t.id} t={t} />
                  ))}
                </div>
              ) : (
                <EmptyHint icon="timer" title="No tests yet" action={<LinkButton to={GATE_ROUTES.tests}>Take a test</LinkButton>}>
                  A timed test shows how you do under exam pressure.
                </EmptyHint>
              )}
            </Panel>
          </div>

          <p className="text-[12.5px] text-text-muted">
            How this is judged: a subject needs {MIN_SUBJECT} answers and a topic {MIN_TOPIC}; strong is {pctOf(STRONG)} or more right, needs work is under {pctOf(WEAK)}. Every chart, by day, year and topic, is in{' '}
            <Link to={GATE_ROUTES.analytics} className="underline underline-offset-2">
              Analytics
            </Link>
            .
          </p>
        </div>
      )}
    </GateShell>
  )
}

function SubjectRow({ id, name, weight, stat, standing, exam }: { id: string; name: string; weight: number; stat: SubjectStat | undefined; standing: Standing; exam: 'CSE' | 'DA' }) {
  const net = stat ? stat.marksGained - stat.marksLost : 0
  return (
    <tr>
      <th scope="row">
        <Link to={practiceLink({ exam, subject: id })} className="rp-subject">
          {name}
        </Link>
      </th>
      <td className="tabular-nums">{pctOf(weight)}</td>
      <td className="tabular-nums">{stat?.attempted ?? 0}</td>
      <td>
        {stat?.attempted ? (
          <span className="flex items-center gap-2">
            <span className="pq-bar w-16" role="img" aria-label={`${pctOf(rightShare(stat))} right`}>
              <span style={{ width: pctOf(rightShare(stat)) }} />
            </span>
            <span className="tabular-nums">{pctOf(rightShare(stat))}</span>
          </span>
        ) : (
          <span className="text-text-muted">—</span>
        )}
      </td>
      <td className="tabular-nums">{fmtTime(stat?.avgTimeMs)}</td>
      <td className="tabular-nums">{stat?.attempted ? fmtMarks(net) : '—'}</td>
      <td>
        <Tag standing={standing} />
      </td>
    </tr>
  )
}
