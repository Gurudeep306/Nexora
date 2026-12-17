/*
  GATE Home under Nexora Ink (docs/redesign/04-practice-gate.md §3.1), the
  "Desk": what to do today, the question of the day and what you left, with
  the exam, this week and the next test beside it.

    Today                                           [Continue]   │ Exam
    3 of 5 done · 1 review due                                   │ This week
    ━━━━━━━━━━━━━━━━━━━━  (the ink line: today's progress)       │ Next test
    ○ Matrices — 6 past questions
    Question of the day · Digital logic · 1 mark   [Answer]
    Continue where you left off

  Facts, not rewards (D26): no streak, flame or "challenge". One primary.
*/
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { useAuth } from '@/context/AuthContext'
import { GATE_ROUTES, gateApi, type GateSummary, type StudyPlan } from '@/gate/api'
import { GateFrame } from '@/gate/ink/GateFrame'
import { countdownLine } from '@/gate/ink/countdown'
import { planBlockId, suggestedSubjects, weekFacts } from '@/gate/ink/home'
import { indiaToday } from '@/gate/examSchedule'
import { useGateExam } from '@/gate/shell/examStore'
import { practiceLink, testLink } from '@/gate/shell/links'
import { useGateDaily, useGatePlan, useGateSummary, useQuestionsByIds, useReviewDue } from '@/gate/shell/useGateData'
import { generatePlan, type PlanTask } from '@/gate/insights/planner'
import { usePlanInputs, readLocalPlan } from '@/gate/insights/planInputs'
import { useSubjects } from '@/gate/insights/subjects'
import { texToPlain } from '@/gate/texPlain'
import { useApi } from '@/hooks/useApi'
import './gate-home-ink.css'

interface Row {
  id: string
  label: string
  meta: string
  to: string
  done: boolean
}

const fmtShare = (s: number) => `${Math.round(s * 100)}%`

function taskLabel(t: PlanTask): string {
  if (t.kind === 'mock') return 'Full-length mock test'
  if (t.kind === 'revise') return t.topicName ? `Revise ${t.topicName}` : 'Revise mistakes and saved questions'
  return t.topicName ?? t.subjectName ?? 'Practice'
}
function taskMeta(t: PlanTask): string {
  if (t.kind === 'mock') return '65 questions · 3 hours'
  return t.questions > 0 ? `${t.questions} past questions${t.subjectName && t.topicName ? ` · ${t.subjectName}` : ''}` : (t.subjectName ?? '')
}
function taskLink(t: PlanTask, exam: 'CSE' | 'DA'): string {
  if (t.kind === 'mock') return GATE_ROUTES.cbt
  if (t.kind === 'revise' && !t.topic) return testLink({ focus: 'mistakes', count: 15, durationMin: 30 })
  return practiceLink({ exam, subject: t.subject, topic: t.topic })
}

/** Today's rows: the plan's (up to five), or three suggested starts with no plan. */
function useToday(summary: GateSummary | null, plan: StudyPlan | null) {
  const [exam] = useGateExam()
  const inputs = usePlanInputs(exam)
  const today = indiaToday()
  return useMemo(() => {
    if (plan && inputs.subjects.length) {
      const g = generatePlan({ plan, subjects: inputs.subjects, weight: inputs.weight, topicCount: inputs.topicCount, bySubject: summary?.bySubject ?? [], byTopic: summary?.byTopic ?? [] })
      const day = g.days.find((d) => d.date === today)
      const next = g.days.find((d) => d.date > today && d.tasks.some((t) => t.kind === 'mock'))
      const rows: Row[] = (day?.tasks ?? []).slice(0, 5).map((t) => {
        const id = planBlockId(today, t)
        return { id, label: taskLabel(t), meta: taskMeta(t), to: taskLink(t, exam), done: !!plan.blocks?.[id]?.done }
      })
      return { planned: true, rows, nextMock: next?.date ?? null }
    }
    const attempted = Object.fromEntries((summary?.bySubject ?? []).map((s) => [s.subject, s.attempted]))
    const rows: Row[] = suggestedSubjects(inputs.weight, attempted).map((s) => ({
      id: s,
      label: inputs.subjectName(s),
      meta: 'Past questions, newest first',
      to: practiceLink({ exam, subject: s }),
      done: false,
    }))
    return { planned: false, rows, nextMock: null }
  }, [plan, inputs, summary, exam, today])
}

/** The ink line: today's progress, a 1.5px line over a hairline track. */
function InkLine({ done, total }: { done: number; total: number }) {
  const share = total ? done / total : 0
  return (
    <div className="ghi-line" role="progressbar" aria-label="Today's progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-valuetext={`${done} of ${total} done`}>
      <span className="ghi-line-ink" style={{ transform: `scaleX(${share})` }} />
    </div>
  )
}

function TodayList({ rows, planned, onToggle, busy }: { rows: Row[]; planned: boolean; onToggle: (r: Row) => void; busy: string | null }) {
  if (!rows.length)
    return (
      <p className="ghi-quiet">
        Nothing is planned for today.{' '}
        <Link to={GATE_ROUTES.pyqs} className="ghi-link">
          Pick past questions
        </Link>{' '}
        or{' '}
        <Link to={GATE_ROUTES.planner} className="ghi-link">
          change your plan
        </Link>
        .
      </p>
    )
  return (
    <ul className="ghi-rows">
      {rows.map((r) => (
        <li key={r.id} className="ghi-row" data-done={r.done || undefined}>
          {planned && (
            <input
              type="checkbox"
              className="ghi-check"
              checked={r.done}
              disabled={busy === r.id}
              onChange={() => onToggle(r)}
              aria-label={`Mark ${r.label}, ${r.meta}, as ${r.done ? 'not done' : 'done'}`}
            />
          )}
          <Link to={r.to} className="ghi-row-main">
            <span className="ghi-row-label">{r.label}</span>
            {r.meta && <span className="ghi-row-meta">{r.meta}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function DailyCard() {
  const [exam] = useGateExam()
  const subjects = useSubjects(exam)
  const daily = useGateDaily()
  const id = daily.data?.questionId
  const ids = useMemo(() => (id ? [id] : []), [id])
  const qs = useQuestionsByIds(ids)
  const q = id ? qs.data?.[id] : undefined
  if (daily.error && !daily.data) return null
  // One plain line: TeX made plain, and the maths delimiters dropped.
  const stem = q ? texToPlain(q.text).replace(/\$+/g, '').replace(/\s+/g, ' ').trim() : ''
  const yesterday = daily.data?.yesterday
  return (
    <section className="ghi-daily" aria-labelledby="ghi-daily-h">
      <h2 id="ghi-daily-h" className="ghi-h">
        Question of the day
        {q && (
          <span className="ghi-h-meta">
            {' '}
            · {q.subject ? subjects.subjectName(q.subject) : ''}
            {q.marks ? ` · ${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}` : ''}
          </span>
        )}
      </h2>
      {q ? <p className="ghi-daily-stem">{stem.length > 180 ? `${stem.slice(0, 177)}…` : stem}</p> : <p className="ghi-skel" aria-hidden="true" />}
      <div className="ghi-daily-foot">
        {daily.data?.solvedToday ? <span className="ghi-quiet">Answered today.</span> : null}
        <Link to={GATE_ROUTES.daily} className="ghi-daily-go">
          {daily.data?.solvedToday ? 'See the solution' : 'Answer'}
        </Link>
      </div>
      {yesterday && yesterday.rightShare != null && (
        <p className="ghi-quiet tnum">
          {fmtShare(yesterday.rightShare)} of {yesterday.members.toLocaleString('en-IN')} members got yesterday's right.
        </p>
      )}
    </section>
  )
}

function ContinueRow() {
  const { user } = useAuth()
  const papers = useApi(() => (user ? gateApi.myPapers() : Promise.resolve(null)), [user?.username], { cacheKey: `gate:me:papers:${user?.username ?? ''}` })
  const open = papers.data?.open?.find((o) => !o.overdue)
  if (!open) return null
  // the server's clock at the time of the answer: time left as the server counts it
  const left = Math.max(0, open.endsAt - (papers.data?.now ?? open.startedAt))
  const h = Math.floor(left / 3_600_000)
  const m = Math.round((left % 3_600_000) / 60_000)
  return (
    <section className="ghi-continue" aria-labelledby="ghi-cont-h">
      <h2 id="ghi-cont-h" className="ghi-h">
        Continue where you left off
      </h2>
      <Link to={`/gate/cbt/${encodeURIComponent(open.paperId)}`} className="ghi-row-main ghi-continue-row">
        <span className="ghi-row-label">{open.paperId.replace(/-/g, ' ')}</span>
        <span className="ghi-row-meta tnum">
          {h > 0 ? `${h} h ${m} m left` : `${m} m left`} · Resume
        </span>
      </Link>
    </section>
  )
}

function Rail({ summary, plan, nextMock }: { summary: GateSummary | null; plan: StudyPlan | null; nextMock: string | null }) {
  const today = indiaToday()
  const week = weekFacts(summary?.activity, today)
  const line = countdownLine(plan)
  return (
    <aside className="ghi-rail" aria-label="Exam, this week and the next test">
      <section>
        <h2 className="ghi-h4">Exam</h2>
        <p className="ghi-rail-line tnum">{line.kind === 'unset' ? 'No date yet' : line.text}</p>
        <Link to={GATE_ROUTES.planner} className="ghi-link">
          {line.kind === 'unset' ? 'Set your exam date' : 'Change'}
        </Link>
      </section>
      <section>
        <h2 className="ghi-h4">This week</h2>
        <p className="ghi-rail-line tnum">Active {week.activeDays} of 7 days</p>
        <ol className="ghi-week" aria-label="Answers on each of the last seven days">
          {week.days.map((d) => (
            <li key={d.date} className="ghi-day" data-on={d.n > 0 || undefined} title={`${d.date}: ${d.n} answered`}>
              <span className="sr-only">
                {d.date}: {d.n} answered
              </span>
            </li>
          ))}
        </ol>
        <p className="ghi-quiet tnum">{week.answered} answered this week</p>
      </section>
      {nextMock && (
        <section>
          <h2 className="ghi-h4">Next test</h2>
          <p className="ghi-rail-line">Full mock · {new Date(`${nextMock}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })}</p>
        </section>
      )}
    </aside>
  )
}

export default function GateHomeInk() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const summary = useGateSummary()
  const planQ = useGatePlan()
  const review = useReviewDue()
  const plan = planQ.data ?? (user ? null : readLocalPlan())
  const s = user ? (summary.data ?? null) : null
  const today = useToday(s, plan)
  const [busy, setBusy] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const done = today.rows.filter((r) => r.done).length
  const due = user && typeof review.data === 'number' ? review.data : 0
  const next = today.rows.find((r) => !r.done)

  const toggle = async (r: Row) => {
    if (!plan) return
    setBusy(r.id)
    setFailed(false)
    const blocks = { ...(plan.blocks ?? {}), [r.id]: { ...(plan.blocks?.[r.id] ?? {}), done: !r.done } }
    planQ.setData({ ...plan, blocks }) // optimistic
    try {
      const saved = await gateApi.savePlan({ ...plan, blocks })
      planQ.setData(saved.plan)
    } catch {
      planQ.setData(plan)
      setFailed(true)
    } finally {
      setBusy(null)
    }
  }

  const fact = !user
    ? 'Sign in to save your plan and progress.'
    : today.planned
      ? `${done} of ${today.rows.length} done${due ? ` · ${due} to review` : ''}`
      : `No plan yet: three places to start${due ? ` · ${due} to review` : ''}`

  return (
    <GateFrame
      title="Today"
      fact={fact}
      primary={next ? <Button onClick={() => navigate(next.to)}>Continue</Button> : due ? <Button onClick={() => navigate(GATE_ROUTES.review)}>Start review</Button> : undefined}
    >
      <div className="ghi">
        <div className="ghi-main">
          {today.planned && <InkLine done={done} total={today.rows.length} />}
          <TodayList rows={today.rows} planned={today.planned} onToggle={(r) => void toggle(r)} busy={busy} />
          {failed && (
            <p className="ghi-err" role="alert">
              That change wasn't saved. Try again.
            </p>
          )}
          {!today.planned && (
            <p className="ghi-quiet">
              <Link to={GATE_ROUTES.planner} className="ghi-link">
                Build a plan
              </Link>{' '}
              and Today follows it, by weightage and your weak spots.
            </p>
          )}
          <DailyCard />
          <ContinueRow />
        </div>
        <Rail summary={s} plan={plan} nextMock={today.nextMock} />
      </div>
    </GateFrame>
  )
}
