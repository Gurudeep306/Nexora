// The profile's numbers, worked out from the showcase (kept apart from the components).
import { indiaToday } from '@/gate/examSchedule'
import type { Showcase } from '@/components/social/feed/types'

const DAY = 86_400_000
export const iso = (t: number) => new Date(t).toISOString().slice(0, 10)
export const dayText = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export const JUDGE: Record<string, string> = { codeforces: 'Codeforces', atcoder: 'AtCoder', leetcode: 'LeetCode', codechef: 'CodeChef', dmoj: 'DMOJ' }

export interface YearFacts {
  total: number
  active: number
  longest: number
}

/** 365 days ending today, every day present (the library needs them all), levels 0–4 against the year's busiest day. */
export function yearDays(heat: NonNullable<Showcase['heatmap']>, now = Date.now()) {
  const by = new Map(heat.map((h) => [h.date, h.count]))
  const end = Date.parse(`${indiaToday(now)}T00:00:00Z`)
  const days: { date: string; count: number; level: number }[] = []
  for (let t = end - 364 * DAY; t <= end; t += DAY) {
    const d = iso(t)
    days.push({ date: d, count: by.get(d) ?? 0, level: 0 })
  }
  const max = Math.max(0, ...days.map((d) => d.count))
  let run = 0
  let longest = 0
  for (const d of days) {
    d.level = d.count && max ? Math.max(1, Math.min(4, Math.ceil((d.count / max) * 4))) : 0
    run = d.count ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  const facts: YearFacts = { total: days.reduce((a, d) => a + d.count, 0), active: days.filter((d) => d.count).length, longest }
  return { days, facts }
}

/** Room the weekday names take at the grid's left (Mon, Wed, Fri at 12px). */
const LABEL_W = 32

/**
 * Square size for the year grid in a box `width` wide: the whole year when the
 * squares can be at least 9px, else the latest weeks that fit at 11px (weeks set).
 */
export function heatFit(width: number, dayCount = 365): { block: number; margin: number; weeks: number } {
  const cols = Math.ceil(dayCount / 7) + 1
  const room = Math.max(0, width - LABEL_W)
  const cell = Math.floor(room / cols)
  if (cell >= 12) {
    const margin = cell >= 16 ? 4 : 3
    return { block: Math.min(14, cell - margin), margin, weeks: 0 }
  }
  return { block: 11, margin: 3, weeks: Math.max(8, Math.floor(room / 14) - 1) }
}

/** Index of the first Monday that leaves `weeks` whole weeks to the end of `days`. */
export function firstMonday(days: { date: string }[], weeks: number): number {
  let i = Math.max(0, days.length - weeks * 7)
  while (i > 0 && new Date(`${days[i].date}T00:00:00Z`).getUTCDay() !== 1) i--
  return i
}

export interface Series {
  id: string
  label: string
  points: { at: number | null; rating: number; name: string; link?: string; change?: number; place?: string }[]
}

export function ratingSeries(show: Showcase): Series[] {
  const out: Series[] = []
  if (show.ratingHistory?.length)
    out.push({
      id: 'nexora',
      label: 'NexoraGuru',
      points: show.ratingHistory.map((h) => ({ at: h.at, rating: h.rating, name: h.title, link: h.link, change: h.change, place: `${h.place} of ${h.of}` })),
    })
  for (const l of show.linked ?? []) if (l.history?.length) out.push({ id: l.platform, label: JUDGE[l.platform] ?? l.platform, points: l.history.map((h) => ({ at: h.at, rating: h.rating, name: h.name })) })
  return out
}

