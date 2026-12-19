/*
  The exam countdown's words (docs/redesign/04-practice-gate.md §3.0.3), as
  pure logic so a test can check every case. Days only, never hours before
  the last day, and the words never turn urgent.
*/
import { RESULTS_DATE, daysUntil, formatIndianDate, formatTime, sessionById, type SessionSlot } from '../examSchedule.ts'

export interface PlanDate {
  examDate: string | null
  examSession?: string | null
}

export type CountdownLine =
  /** no date yet: "Set your exam date" */
  | { kind: 'unset'; text: string }
  /** before the exam: "CS1 · Sat 6 Feb · 52 days" */
  | { kind: 'before'; text: string; days: number; session?: SessionSlot }
  /** the day itself: "CS1 · today, 9:30 am" */
  | { kind: 'today'; text: string; session?: SessionSlot }
  /** after the exam, until results: "Results on Fri 19 Mar" */
  | { kind: 'results'; text: string }
  /** after the results */
  | { kind: 'past'; text: string }

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

export function countdownLine(plan: PlanDate | null | undefined, now: number = Date.now()): CountdownLine {
  const session = sessionById(plan?.examSession ?? null)
  const date = session?.date ?? plan?.examDate ?? null
  if (!date) return { kind: 'unset', text: 'Set your exam date' }
  const left = daysUntil(date, now)
  const label = session ? `${session.id} · ` : ''
  if (left > 0) return { kind: 'before', text: `${label}${formatIndianDate(date, false)} · ${days(left)}`, days: left, session }
  if (left === 0) return { kind: 'today', text: session ? `${session.id} · today, ${formatTime(session.start)}` : 'Your exam is today', session }
  if (daysUntil(RESULTS_DATE, now) >= 0 && session) return { kind: 'results', text: `Results on ${formatIndianDate(RESULTS_DATE, false)}` }
  return { kind: 'past', text: 'Set your next exam date' }
}
