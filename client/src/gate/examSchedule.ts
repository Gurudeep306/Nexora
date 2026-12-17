/*
  GATE 2027 dates for the CSE and DA papers, as data (04 §3.0.3).

  Source: the official GATE 2027 site (IIT Madras), "Tentative paper
  schedule", https://gate2027.iitm.ac.in/examination_schedule, and the exam
  weeks and result date on https://gate2027.iitm.ac.in/. Checked 2026-12-17.
  The site says the dates are tentative and may change: show them as
  "tentative" and re-check them here when the site changes.

  Times are India Standard Time (UTC+5:30). Pure data and small helpers only.
*/

export type ExamSession = 'CS1' | 'CS2' | 'CS3' | 'DA1' | 'DA2'
/** What a member can save as their sitting (`other` = a date of their own). */
export type ExamSessionChoice = ExamSession | 'other'
export type GatePaper = 'CSE' | 'DA'

export interface SessionSlot {
  id: ExamSession
  paper: GatePaper
  /** Exam day, YYYY-MM-DD (IST). */
  date: string
  shift: 'forenoon' | 'afternoon'
  /** Start and end, 24-hour IST. */
  start: string
  end: string
}

export const EXAM_SCHEDULE_SOURCE = 'https://gate2027.iitm.ac.in/examination_schedule'
export const EXAM_SCHEDULE_HOME = 'https://gate2027.iitm.ac.in/'
export const EXAM_SCHEDULE_CHECKED = '2026-12-17'
export const EXAM_SCHEDULE_TENTATIVE = true
export const OFFICIAL_MOCK_URL = 'https://gate2027.iitm.ac.in/mock_test_links'

const FN = { shift: 'forenoon', start: '09:30', end: '12:30' } as const
const AN = { shift: 'afternoon', start: '14:30', end: '17:30' } as const

export const SESSIONS: readonly SessionSlot[] = [
  { id: 'CS1', paper: 'CSE', date: '2027-02-06', ...FN },
  { id: 'CS2', paper: 'CSE', date: '2027-02-06', ...AN },
  { id: 'CS3', paper: 'CSE', date: '2027-02-07', ...FN },
  { id: 'DA1', paper: 'DA', date: '2027-02-14', ...FN },
  { id: 'DA2', paper: 'DA', date: '2027-02-14', ...AN },
]

/** The three exam weekends (every paper, not only CSE and DA). */
export const EXAM_WEEKS: readonly { start: string; end: string }[] = [
  { start: '2027-02-06', end: '2027-02-07' },
  { start: '2027-02-13', end: '2027-02-14' },
  { start: '2027-02-20', end: '2027-02-21' },
]
export const RESULTS_DATE = '2027-03-19'

export function sessionById(id: string | null | undefined): SessionSlot | undefined {
  return SESSIONS.find((s) => s.id === id)
}

export function sessionsFor(paper: GatePaper | 'BOTH'): SessionSlot[] {
  return SESSIONS.filter((s) => paper === 'BOTH' || s.paper === paper)
}

/** When a session starts, as epoch milliseconds (IST is UTC+5:30). */
export function sessionStartMs(s: SessionSlot): number {
  return Date.parse(`${s.date}T${s.start}:00+05:30`)
}

/** Today's date in India, YYYY-MM-DD. */
export function indiaToday(now: number = Date.now()): string {
  return new Date(now + 330 * 60 * 1000).toISOString().slice(0, 10)
}

/** Whole days from today (India) to a YYYY-MM-DD date; 0 on the day, negative after. */
export function daysUntil(date: string, now: number = Date.now()): number {
  const a = Date.parse(`${indiaToday(now)}T00:00:00Z`)
  const b = Date.parse(`${date}T00:00:00Z`)
  return Math.round((b - a) / 86_400_000)
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Indian date format: "Sat 6 Feb 2027" (or "Sat 6 Feb" without the year). Never mm/dd/yyyy. */
export function formatIndianDate(date: string, withYear = true): string {
  const d = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return date
  const s = `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
  return withYear ? `${s} ${d.getUTCFullYear()}` : s
}

/** "9:30 am" from "09:30". */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const ap = h < 12 ? 'am' : 'pm'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${ap}`
}
