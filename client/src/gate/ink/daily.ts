/*
  The question of the day's own record (04 §3.14), as pure logic: days
  answered, the share right and the longest run of consecutive days, from the
  page's log (YYYY-MM-DD → outcome). Facts only: no streak headline.
*/
export type DailyLog = Record<string, { outcome: string; timeMs: number; questionId?: string }>

export interface DailyRecord {
  answered: number
  right: number
  /** The longest run of consecutive days answered. */
  longest: number
}

const next = (d: string) => new Date(Date.parse(`${d}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)

export function dailyRecord(log: DailyLog): DailyRecord {
  const days = Object.keys(log).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort()
  let longest = 0
  let run = 0
  let prev: string | null = null
  for (const d of days) {
    run = prev && next(prev) === d ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = d
  }
  return { answered: days.length, right: days.filter((d) => log[d]!.outcome === 'correct').length, longest }
}

/** The last 30 days ending on `today`, oldest first: right, wrong or missed. */
export function lastThirty(log: DailyLog, today: string): { date: string; state: 'right' | 'wrong' | 'missed' }[] {
  const t = Date.parse(`${today}T00:00:00Z`)
  return Array.from({ length: 30 }, (_, i) => {
    const date = new Date(t - (29 - i) * 86_400_000).toISOString().slice(0, 10)
    const e = log[date]
    return { date, state: !e ? 'missed' : e.outcome === 'correct' ? 'right' : 'wrong' }
  })
}
