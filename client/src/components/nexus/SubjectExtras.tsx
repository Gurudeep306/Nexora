import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Target } from 'lucide-react'
import { fmtMinutes, studyPlan, type PlanNode } from './insights'
import { Select } from '@/components/ui'

/*
 * The subject page's advanced parts: the progress history sparkline and
 * the study plan to the exam date.
 */

/** Mastery over time (one point a day), as a small line. */
export function HistorySpark({ points }: { points: { day: string; p: number }[] }) {
  if (points.length < 2) return null
  const W = 120
  const H = 28
  const max = Math.max(100, ...points.map((x) => x.p))
  const step = W / (points.length - 1)
  const d = points.map((x, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(1)},${(H - (x.p / max) * H).toFixed(1)}`).join(' ')
  return (
    <svg width={W} height={H} role="img" aria-label={`Mastery from ${points[0].p}% (${points[0].day}) to ${points[points.length - 1].p}% (${points[points.length - 1].day})`}>
      <path d={d} fill="none" stroke="var(--color-accent-brand)" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={W} cy={H - (points[points.length - 1].p / max) * H} r={2.4} fill="var(--color-accent-brand)" />
    </svg>
  )
}

/** The study plan: to the exam date, prerequisites first, heavier weight earlier. */
export function StudyPlanView({
  subject,
  nodes,
  names,
  minutes,
  weight,
  examDate,
  onPick,
}: {
  subject: string
  nodes: PlanNode[]
  names: Record<string, string>
  minutes: Record<string, number>
  weight: Record<string, number>
  examDate: string | null
  onPick: (id: string) => void
}) {
  const key = `nexus:plan:${subject}`
  const [perDay, setPerDay] = useState<number>(() => {
    try {
      return Number(JSON.parse(localStorage.getItem(key) || '{}').perDay) || 60
    } catch {
      return 60
    }
  })
  const [target, setTarget] = useState<string>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || '{}').target || ''
    } catch {
      return ''
    }
  })
  const end = examDate || target || null
  const save = (next: { perDay: number; target: string }) => {
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      /* storage blocked */
    }
  }
  const plan = useMemo(() => studyPlan(nodes, minutes, weight, new Date(), perDay, end ? new Date(`${end}T23:59:59Z`) : null), [nodes, minutes, weight, perDay, end])
  const today = plan.days[0]
  if (!plan.days.length) return <p className="mb-0 text-[13px] text-text-secondary">Everything here is mastered — nothing left to plan.</p>
  return (
    <section aria-label="Study plan" className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <label className="text-[12px] text-text-secondary">
          <span className="mb-1 block text-[13px] font-medium text-text-muted">Time a day</span>
          <Select
            value={perDay}
            onChange={(e) => {
              setPerDay(Number(e.target.value))
              save({ perDay: Number(e.target.value), target })
            }}
            className="rounded-lg border border-border bg-transparent px-2 py-1.5 text-[13px] text-text-primary"
          >
            {[30, 45, 60, 90, 120, 180].map((m) => (
              <option key={m} value={m}>
                {fmtMinutes(m)}
              </option>
            ))}
          </Select>
        </label>
        <label className="text-[12px] text-text-secondary">
          <span className="mb-1 block text-[13px] font-medium text-text-muted">{examDate ? 'GATE exam date' : 'Target date'}</span>
          {examDate ? (
            <span className="inline-flex items-center gap-1.5 py-1.5 text-[13px] text-text-primary">
              <CalendarDays className="size-3.5" aria-hidden="true" /> {examDate}{' '}
              <Link to="/gate/planner" className="text-[11.5px] text-accent-brand hover:underline">
                change
              </Link>
            </span>
          ) : (
            <input
              type="date"
              value={target}
              onChange={(e) => {
                setTarget(e.target.value)
                save({ perDay, target: e.target.value })
              }}
              className="rounded-lg border border-border bg-transparent px-2 py-1 text-[13px] text-text-primary"
            />
          )}
        </label>
        <p className="mb-0 pb-1.5 text-[13px] text-text-secondary">
          Done by <span className="font-semibold text-text-primary">{plan.finish}</span>
          {plan.onTime === null ? null : plan.onTime ? <span className="ml-1.5 text-success">· on time</span> : <span className="ml-1.5 text-warning">· after {end} — add time a day</span>}
        </p>
      </div>

      {today && (
        <div className="rounded-xl border border-accent-brand/40 px-4 py-3">
          <p className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-accent-brand">
            <Target className="size-3.5" aria-hidden="true" /> Today · {fmtMinutes(today.minutes)}
          </p>
          <ul className="mb-0 space-y-1">
            {today.items.map((it) => (
              <li key={it.id} className="flex items-baseline justify-between gap-3 text-[13.5px]">
                <button type="button" className="cursor-pointer text-left text-text-primary underline decoration-text-muted/50 underline-offset-[3px] hover:decoration-current" onClick={() => onPick(it.id)}>
                  {names[it.id] ?? it.id}
                </button>
                <span className="font-mono text-[11.5px] text-text-muted tabular-nums">{fmtMinutes(it.minutes)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ol className="mb-0 space-y-3">
        {plan.weeks.map((w, i) => {
          const ids = [...new Set(w.days.flatMap((d) => d.items.map((x) => x.id)))]
          return (
            <li key={w.start} className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 text-[13px]">
              <div>
                <p className="mb-0 font-semibold text-text-primary">Week {i + 1}</p>
                <p className="mb-0 font-mono text-[11px] text-text-muted tabular-nums">
                  {w.start.slice(5)} · {fmtMinutes(w.minutes)}
                </p>
              </div>
              <p className="mb-0 leading-relaxed text-text-secondary">
                {ids.map((id, k) => (
                  <span key={id}>
                    {k ? ' · ' : ''}
                    <button type="button" className="cursor-pointer text-text-primary underline decoration-text-muted/50 underline-offset-[3px] hover:decoration-current" onClick={() => onPick(id)}>
                      {names[id] ?? id}
                    </button>
                    {(weight[id] ?? 0) > 0 && <span className="ml-0.5 text-[10.5px] text-warning">★</span>}
                  </span>
                ))}
              </p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
