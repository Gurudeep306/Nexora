/*
  GATE Home's facts under Nexora Ink (docs/redesign/04-practice-gate.md §3.1),
  as pure logic shared by Home and the Planner and checked by a test.
*/
import type { PlanTask } from '../insights/planner.ts'

/** A plan block's id on the server (`YYYY-MM-DD:<name>`, GET/PUT /api/gate/me/plan `blocks`). */
export function planBlockId(date: string, t: Pick<PlanTask, 'kind' | 'subject' | 'topic'>): string {
  const part = (s: string | null | undefined) => (s ?? 'all').replace(/[^A-Za-z0-9_.-]/g, '-').slice(0, 30)
  return `${date}:${t.kind}.${part(t.subject)}.${part(t.topic)}`
}

/** A paper's name from its id: `cse-2014-1` is "GATE CSE 2014 Set 1". */
export function paperName(id: string): string {
  const m = /^([a-z]+)-(\d{4})(?:-(\d+))?$/.exec(id)
  return m ? `GATE ${m[1].toUpperCase()} ${m[2]}${m[3] ? ` Set ${m[3]}` : ''}` : id
}

export interface WeekFacts {
  /** Days in the last seven (today included) with at least one answer. */
  activeDays: number
  /** Answers in the last seven days. */
  answered: number
  /** Oldest first: answers on each of the last seven days. */
  days: { date: string; n: number }[]
}

/** The last seven days of the activity map (YYYY-MM-DD → answers), ending on `today`. */
export function weekFacts(activity: Record<string, number> | undefined, today: string): WeekFacts {
  const t = Date.parse(`${today}T00:00:00Z`)
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(t - (6 - i) * 86_400_000).toISOString().slice(0, 10)
    return { date, n: Math.max(0, Math.round(activity?.[date] ?? 0)) }
  })
  return { days, activeDays: days.filter((d) => d.n > 0).length, answered: days.reduce((a, d) => a + d.n, 0) }
}

/** With no plan: up to three subjects with the most marks that the member hasn't practised yet, else the heaviest. */
export function suggestedSubjects(weight: Record<string, number>, attempted: Record<string, number>, n = 3): string[] {
  const order = Object.keys(weight).sort((a, b) => (weight[b] ?? 0) - (weight[a] ?? 0) || a.localeCompare(b))
  const fresh = order.filter((s) => !(attempted[s] > 0))
  return [...fresh, ...order.filter((s) => !fresh.includes(s))].slice(0, n)
}
