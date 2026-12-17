/*
  Home under Nexora Ink (docs/redesign/03-learn.md §B1): the rules the page is
  built from, worked out from real data only. Pure functions with no imports
  from the app, so tests/ink-home.test.js can load this file directly.
*/

const DAY = 86_400_000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Local calendar day, YYYY-MM-DD. */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * The greeting's name: the first word of the display name. Never the handle
 * (03 §B1 step 3): when the display name is missing or is the handle itself,
 * the greeting stands alone.
 */
export function greetingName(displayName: string | null | undefined, username: string | null | undefined): string | null {
  const dn = (displayName ?? '').trim()
  if (!dn || dn.toLowerCase() === (username ?? '').trim().toLowerCase()) return null
  return dn.split(/\s+/)[0] || null
}

export function greetingWord(now: Date): string {
  const h = now.getHours()
  return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export function headline(now: Date, displayName: string | null | undefined, username: string | null | undefined): string {
  const name = greetingName(displayName, username)
  return name ? `${greetingWord(now)}, ${name}` : 'Welcome back'
}

/** Whole days from today to the exam (0 on the day), or null without a date or after it. */
export function daysToExam(examDate: string | null | undefined, now: Date): number | null {
  if (!examDate) return null
  const t = Date.parse(examDate)
  if (!Number.isFinite(t)) return null
  const today = Date.parse(`${dayKey(now)}T00:00:00`)
  const exam = Date.parse(`${dayKey(new Date(t))}T00:00:00`)
  const d = Math.round((exam - today) / DAY)
  return d < 0 ? null : d
}

/** "Tue 16 Dec · GATE in 47 days" — `soon` when the exam is 0–7 days away. */
export function dateLine(now: Date, examDays: number | null, offline = false): { text: string; soon: boolean } {
  const parts = [`${WEEKDAYS[now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]}`]
  if (examDays !== null) parts.push(examDays === 0 ? 'GATE is today' : `GATE in ${examDays} ${examDays === 1 ? 'day' : 'days'}`)
  if (offline) parts.push('Offline · changes will sync')
  return { text: parts.join(' · '), soon: examDays !== null && examDays <= 7 }
}

export interface TodayRow {
  id: 'plan' | 'review' | 'question' | 'challenge'
  title: string
  line?: string
  facts: string
  to: string
  done: boolean
  /** Needs the network to open; offline rows say so. */
  online: boolean
}

export interface TodayInput {
  /** The next lesson in the member's path (Continue's target or the first lesson for a new member). */
  next: { title: string; to: string; minutes?: number } | null
  reviewDue: number | null
  /** The GATE question of the day; null while unknown. */
  daily: { solvedToday?: boolean } | null
  /** Today's coding challenge, if the judge has one. */
  challenge: { title: string; to: string; completed: boolean } | null
}

/** About 40 seconds a review card (the review page's own pace), in whole minutes. */
export function reviewMinutes(cards: number): number {
  return Math.max(1, Math.round((cards * 40) / 60))
}

/**
 * Today's rows in the member's own order, never shuffled (Khan unit missions):
 * the plan item, then review due, then the daily GATE question, then the daily
 * challenge. Rows done today stay, ticked and quiet, at the bottom.
 */
export function todayRows(o: TodayInput): TodayRow[] {
  const rows: TodayRow[] = []
  if (o.next) rows.push({ id: 'plan', title: `Next in your path · ${o.next.title}`, facts: o.next.minutes ? `${o.next.minutes} min` : 'Lesson', to: o.next.to, done: false, online: false })
  if (o.reviewDue !== null) {
    if (o.reviewDue > 0) rows.push({ id: 'review', title: `Review queue · ${o.reviewDue} ${o.reviewDue === 1 ? 'card' : 'cards'} due`, facts: `about ${reviewMinutes(o.reviewDue)} min`, to: '/gate/review', done: false, online: true })
    else rows.push({ id: 'review', title: 'Review queue · nothing due', facts: 'Done', to: '/gate/review', done: true, online: true })
  }
  if (o.daily) rows.push({ id: 'question', title: 'Question of the day', facts: o.daily.solvedToday ? 'Answered' : 'about 4 min', to: '/gate/daily', done: !!o.daily.solvedToday, online: true })
  if (o.challenge) rows.push({ id: 'challenge', title: `Coding challenge · ${o.challenge.title}`, facts: o.challenge.completed ? 'Solved' : 'Today', to: o.challenge.to, done: o.challenge.completed, online: true })
  return [...rows.filter((r) => !r.done), ...rows.filter((r) => r.done)]
}

export interface DayCount {
  date: string
  count: number
}

/**
 * The activity grid's days: the last `weeks` whole weeks (Monday first) up to
 * today, each with problems solved plus lesson pages read, and an ink level
 * 0–4 (0 none; then quarters of the busiest day, at least one level per
 * activity so a single solve still shows).
 */
export function gridDays(counts: Map<string, number>, weeks: number, now: Date): { date: string; count: number; level: number }[] {
  const dow = (now.getDay() + 6) % 7
  const start = new Date(now)
  start.setHours(12, 0, 0, 0)
  start.setDate(start.getDate() - dow - (weeks - 1) * 7)
  const out: { date: string; count: number; level: number }[] = []
  const end = dayKey(now)
  for (let d = new Date(start); ; d.setDate(d.getDate() + 1)) {
    const key = dayKey(d)
    out.push({ date: key, count: counts.get(key) ?? 0, level: 0 })
    if (key === end) break
  }
  const max = Math.max(0, ...out.map((x) => x.count))
  for (const x of out) x.level = x.count === 0 || max === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((x.count / max) * 4)))
  return out
}

/** "Active 5 of the last 7 days" (D26: no flames, nothing ever resets). */
export function activeLine(counts: Map<string, number>, now: Date): string {
  let active = 0
  for (let i = 0; i < 7; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    if ((counts.get(dayKey(d)) ?? 0) > 0) active++
  }
  return `Active ${active} of the last 7 days`
}

/** Sum of a map's values over the last 7 days, today included. */
export function lastWeekSum(counts: Map<string, number>, now: Date): number {
  let sum = 0
  for (let i = 0; i < 7; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    sum += counts.get(dayKey(d)) ?? 0
  }
  return sum
}
