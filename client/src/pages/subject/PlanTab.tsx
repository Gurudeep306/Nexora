/*
  D4 Plan tab under Nexora Ink: the subject's remaining skills in order
  (prerequisites first, heavier exam weight earlier), grouped by day toward
  the exam. "Export to calendar" writes an .ics file on the device. The GATE
  planner owns the date and the reordering: "Change date" opens it.
*/
import { indiaToday } from '@/gate/examSchedule'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Empty } from '@/components/page/Empty'
import { IndexRow } from '@/components/learn-kit'
import { studyPlan } from '@/components/nexus/insights'
import { subjectHref } from '@/components/nexus/course'
import type { NexusNode } from '@/components/nexus/types'
import { downloadIcs, icsCalendar } from '@/lib/ics'
import type { Insights } from './useSubject'
import { dayHeading, examLine } from './subjectData'

const PER_DAY = 60

export function PlanTab({
  subject,
  name,
  subjRef,
  nodes,
  insights,
  examDate,
  signedIn,
}: {
  subject: string
  name: string
  subjRef: { id: string; engine: 'dsa' | null }
  nodes: NexusNode[]
  insights: Insights | null
  examDate: string | null
  signedIn: boolean
}) {
  const navigate = useNavigate()
  const [today] = useState(() => indiaToday())
  const names = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n.name])), [nodes])
  const plan = useMemo(() => {
    const minutes = Object.fromEntries(Object.entries(insights?.nodes ?? {}).map(([id, x]) => [id, x.min]))
    const weight = Object.fromEntries(Object.entries(insights?.nodes ?? {}).map(([id, x]) => [id, x.w?.marks ?? 0]))
    const planNodes = nodes.map((n) => ({ id: n.id, requires: n.requires, completed: n.completed, progress: n.progress }))
    return studyPlan(planNodes, minutes, weight, new Date(`${today}T00:00:00Z`), PER_DAY, examDate ? new Date(`${examDate}T00:00:00Z`) : null)
  }, [nodes, insights, examDate, today])

  if (!nodes.length) return <Empty title="No lessons to plan" description="This subject has no lessons yet." />
  if (!plan.days.length) return <Empty kind="cleared" title="Everything planned is done" description="Every lesson in this subject is done." />

  const exportIcs = () => {
    const events = plan.days.map((d) => ({
      id: `${subject}-${d.date}`,
      date: d.date,
      title: `${name}: ${d.items.map((x) => names[x.id] ?? x.id).join(', ')}`,
      description: `${d.minutes} min of study · NexoraGuru plan`,
    }))
    downloadIcs(`${subject}-plan.ics`, icsCalendar(`${name} plan`, events, new Date()))
  }

  // Only the next two weeks on screen; the file has the whole plan.
  const shown = plan.days.slice(0, 14)

  return (
    <div className="sj-plan">
      <div className="sj-plan-top">
        <p className="sj-note t-num">
          {examDate ? (
            <>
              {examLine(today, examDate)}
              {plan.onTime === false && ' · the plan runs past it at an hour a day'}
            </>
          ) : signedIn ? (
            'Set your exam date to plan by day.'
          ) : (
            'An hour a day, from today.'
          )}
        </p>
        <div className="sj-plan-actions">
          {signedIn && (
            <Button variant="ghost" size="sm" onClick={() => navigate('/gate/planner')}>
              {examDate ? 'Change date' : 'Set exam date'}
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={exportIcs}>
            Export to calendar
          </Button>
        </div>
      </div>
      {shown.map((d) => (
        <section key={d.date} className="sj-day" aria-labelledby={`sj-day-${d.date}`}>
          <h3 id={`sj-day-${d.date}`} className="sj-day-h t-num">
            {dayHeading(d.date, d.minutes)}
          </h3>
          <ol className="lk-index">
            {d.items.map((x) => {
              const n = nodes.find((y) => y.id === x.id)
              return (
                <IndexRow
                  key={`${d.date}-${x.id}`}
                  title={names[x.id] ?? x.id}
                  to={`${subjectHref(subjRef, x.id)}?card=1`}
                  facts={`${x.minutes} min`}
                  state={n?.completed ? 'done' : n && n.progress > 0 ? 'part' : 'none'}
                />
              )
            })}
          </ol>
        </section>
      ))}
      {plan.days.length > shown.length && <p className="sj-note t-num">{plan.days.length - shown.length} more days in the plan · all of them go into the calendar file</p>}
    </div>
  )
}
