/*
  Nexora Ink, Problems and problem sets (docs/redesign/04-practice-gate.md §2.1,
  §2.2): the pure parts, kept free of React and '@/' imports so
  tests/ink-problems.test.js loads them directly.

  - Filters live in the URL (04 §0.1 "URL holds the state"): `fromParams`
    reads them, `apiQuery` turns them into GET /api/problems parameters,
    `tokens` names each applied filter for its chip, `withoutToken` removes one.
  - Difficulty is one number plus three ink bars (D27): `difficultyBars`.
  - Source ids read "CF 1915C", "LC 42", "AC abc301_d" (`sourceId`).
  - Sets: their sections in order, the next unsolved problem, and an A–Z index
    of companies.
*/

export type Status = 'solved' | 'seen' | 'tried' | 'none'
export type StatusFilter = '' | 'solved' | 'attempted' | 'unsolved' | 'examples'
export type SortKey = 'rating' | 'title' | 'id'

export interface ProblemFilters {
  q: string
  min: number | null
  max: number | null
  status: StatusFilter
  platform: string
  topics: string[]
  sort: SortKey
  dir: 'asc' | 'desc'
}

export const RATING_FLOOR = 800
export const RATING_CEIL = 3500
export const RATING_STEP = 100

/** Codeforces-style numbers in hundreds between 800 and 3500. */
export const RATING_CHOICES: number[] = Array.from({ length: (RATING_CEIL - RATING_FLOOR) / RATING_STEP + 1 }, (_, i) => RATING_FLOOR + i * RATING_STEP)

const STATUSES: StatusFilter[] = ['solved', 'attempted', 'unsolved', 'examples']
export const STATUS_LABEL: Record<Exclude<StatusFilter, ''>, string> = {
  solved: 'Solved',
  attempted: 'Tried, not solved',
  unsolved: 'Not tried',
  examples: 'Passed the examples',
}
const SORTS: SortKey[] = ['rating', 'title', 'id']
export const SORT_LABEL: Record<SortKey, string> = { rating: 'Difficulty', title: 'Title', id: 'Source id' }

function rating(v: string | null): number | null {
  if (v == null || v === '') return null
  const n = Math.round(Number(v) / RATING_STEP) * RATING_STEP
  if (!Number.isFinite(n)) return null
  return Math.min(RATING_CEIL, Math.max(RATING_FLOOR, n))
}

/** The list's filters from the address (unknown values fall back to "all"). */
export function fromParams(p: URLSearchParams): ProblemFilters {
  const st = p.get('status') ?? ''
  const sort = p.get('sort') ?? ''
  let min = rating(p.get('min'))
  let max = rating(p.get('max'))
  if (min != null && max != null && min > max) [min, max] = [max, min]
  return {
    q: (p.get('q') ?? '').trim(),
    min,
    max,
    status: (STATUSES as string[]).includes(st) ? (st as StatusFilter) : '',
    platform: (p.get('platform') ?? '').trim().toLowerCase(),
    topics: [...new Set((p.get('topic') ?? '').split(',').map((t) => t.trim()).filter(Boolean))],
    sort: (SORTS as string[]).includes(sort) ? (sort as SortKey) : 'rating',
    dir: p.get('dir') === 'desc' ? 'desc' : 'asc',
  }
}

/** Writes filters back to the address, leaving out defaults so links stay short. */
export function toParams(f: ProblemFilters, base?: URLSearchParams): URLSearchParams {
  const p = new URLSearchParams(base)
  const set = (k: string, v: string | null) => (v ? p.set(k, v) : p.delete(k))
  set('q', f.q || null)
  set('min', f.min != null ? String(f.min) : null)
  set('max', f.max != null ? String(f.max) : null)
  set('status', f.status || null)
  set('platform', f.platform || null)
  set('topic', f.topics.length ? f.topics.join(',') : null)
  set('sort', f.sort !== 'rating' ? f.sort : null)
  set('dir', f.dir !== 'asc' ? f.dir : null)
  return p
}

/** GET /api/problems parameters for one page of the list. */
export function apiQuery(f: ProblemFilters, offset: number, limit: number): Record<string, string | number | undefined> {
  return {
    search: f.q || undefined,
    minRating: f.min ?? undefined,
    maxRating: f.max ?? undefined,
    status: f.status || undefined,
    platform: f.platform || undefined,
    topic: f.topics.length ? f.topics.join(',') : undefined,
    sort: f.sort,
    order: f.dir,
    limit,
    offset,
  }
}

export interface Token {
  key: 'difficulty' | 'status' | 'platform' | `topic:${string}`
  label: string
}

/** One chip per applied filter, in the order they appear in the Filter menu. */
export function tokens(f: ProblemFilters, names: { platform: (id: string) => string; topic: (id: string) => string }): Token[] {
  const out: Token[] = []
  if (f.min != null || f.max != null) out.push({ key: 'difficulty', label: `Difficulty ${ratingRange(f.min, f.max)}` })
  if (f.status) out.push({ key: 'status', label: STATUS_LABEL[f.status] })
  if (f.platform) out.push({ key: 'platform', label: names.platform(f.platform) })
  for (const t of f.topics) out.push({ key: `topic:${t}`, label: names.topic(t) })
  return out
}

/** "1200–1600", "1900+", "up to 1100". */
export function ratingRange(min: number | null, max: number | null): string {
  if (min != null && max != null) return min === max ? String(min) : `${min}–${max}`
  if (min != null) return `${min}+`
  if (max != null) return `up to ${max}`
  return 'any'
}

export function withoutToken(f: ProblemFilters, key: Token['key']): ProblemFilters {
  if (key === 'difficulty') return { ...f, min: null, max: null }
  if (key === 'status') return { ...f, status: '' }
  if (key === 'platform') return { ...f, platform: '' }
  const t = key.slice('topic:'.length)
  return { ...f, topics: f.topics.filter((x) => x !== t) }
}

export function clearFilters(f: ProblemFilters): ProblemFilters {
  return { ...f, q: '', min: null, max: null, status: '', platform: '', topics: [] }
}

export function hasFilters(f: ProblemFilters): boolean {
  return !!(f.q || f.min != null || f.max != null || f.status || f.platform || f.topics.length)
}

/** "No problems match Graphs · 2400+" (the no-results line, 04 §2.1 States). */
export function noMatchLine(f: ProblemFilters, toks: Token[]): string {
  const parts = toks.map((t) => (t.key === 'difficulty' ? ratingRange(f.min, f.max) : t.label))
  if (f.q) parts.unshift(`‘${f.q}’`)
  return parts.length ? `No problems match ${parts.join(' · ')}` : 'No problems match'
}

/**
 * A broader difficulty to offer when nothing matches: drop the upper bound,
 * else lower the floor by 400 ("Show 2000+ instead"). Null when there is none.
 */
export function broader(f: ProblemFilters): ProblemFilters | null {
  if (f.max != null) return { ...f, max: null }
  if (f.min != null && f.min > RATING_FLOOR) return { ...f, min: Math.max(RATING_FLOOR, f.min - 400) }
  return null
}

/* ── Difficulty (D27): one number, three ink bars ─────────────────────────── */

/** 1 bar ≤ 1199, 2 bars 1200–1899, 3 bars ≥ 1900; 0 when unrated. */
export function difficultyBars(r: number | null | undefined): 0 | 1 | 2 | 3 {
  if (!r || !(r > 0)) return 0
  return r < 1200 ? 1 : r < 1900 ? 2 : 3
}
export function difficultyWord(r: number | null | undefined): string {
  return ['unrated', 'easy', 'medium', 'hard'][difficultyBars(r)]
}

/* ── Status ───────────────────────────────────────────────────────────────── */

export function statusOf(solve: string | null | undefined): Status {
  if (solve === 'solved') return 'solved'
  if (solve === 'examples') return 'seen'
  if (solve === 'attempted') return 'tried'
  return 'none'
}
export const STATUS_WORD: Record<Status, string> = {
  solved: 'Solved',
  seen: 'Passed the examples',
  tried: 'Tried, not solved',
  none: 'Not tried',
}

/* ── Source ids ───────────────────────────────────────────────────────────── */

const SHORT: Record<string, string> = {
  codeforces: 'CF',
  codechef: 'CC',
  atcoder: 'AC',
  leetcode: 'LC',
  spoj: 'SPOJ',
  euler: 'PE',
  cses: 'CSES',
  dmoj: 'DMOJ',
  timus: 'Timus',
  kattis: 'Kattis',
  uva: 'UVa',
  nexora: 'NG',
}

/** "CF 1915C", "LC 42", "AC abc301_d": the judge's short name and its own id. */
export function sourceId(platform: string, problemId: string): string {
  const short = SHORT[platform] ?? platform
  let id = String(problemId ?? '')
  if (id.toUpperCase().startsWith(short.toUpperCase())) id = id.slice(short.length)
  id = id.replace(/^[\s_-]+/, '')
  return id ? `${short} ${id}` : short
}

/* ── Counts and the progress line ─────────────────────────────────────────── */

const fmt = (n: number) => n.toLocaleString('en-IN')

/** "124 of 3,498 problems" (always names the scope, 04 §1.3). */
export function countLine(total: number, catalogue: number | null, filtered: boolean): string {
  if (!filtered || catalogue == null || catalogue === total) return `${fmt(total)} ${total === 1 ? 'problem' : 'problems'}`
  return `${fmt(total)} of ${fmt(catalogue)} problems`
}

export interface ProgressPart {
  label: string
  status: StatusFilter
}
/** "38 solved · 12 tried · 1,204 to go": only after the first solve or try. */
export function progressParts(s: { total: number; solved: number; attempted: number } | null | undefined): ProgressPart[] {
  if (!s || (s.solved === 0 && s.attempted === 0)) return []
  const toGo = Math.max(0, s.total - s.solved - s.attempted)
  return [
    { label: `${fmt(s.solved)} solved`, status: 'solved' },
    { label: `${fmt(s.attempted)} tried`, status: 'attempted' },
    { label: `${fmt(toGo)} to go`, status: 'unsolved' },
  ]
}

/* ── Sets ─────────────────────────────────────────────────────────────────── */

export interface SetItem {
  position: number
  section: string
  note?: string
  problem?: { id: number; title: string; platform: string; rating: number; topics?: string[] }
  link?: { title: string; url: string }
  status?: string
}

export interface Section<T extends SetItem = SetItem> {
  name: string
  items: T[]
  solved: number
  /** Items hosted here (the ones that can be solved and counted). */
  hosted: number
}

/** Items grouped by section, in their first-seen order (a set with no sections is one unnamed section). */
export function sections<T extends SetItem>(items: readonly T[]): Section<T>[] {
  const out: Section<T>[] = []
  const by = new Map<string, Section<T>>()
  for (const it of [...items].sort((a, b) => a.position - b.position)) {
    const name = it.section || ''
    let s = by.get(name)
    if (!s) {
      s = { name, items: [], solved: 0, hosted: 0 }
      by.set(name, s)
      out.push(s)
    }
    s.items.push(it)
    if (it.problem) {
      s.hosted++
      if (it.status === 'solved') s.solved++
    }
  }
  return out
}

/** The first hosted problem in order that isn't solved: the set page's "Continue". */
export function nextUnsolved<T extends SetItem>(items: readonly T[]): T | null {
  return [...items].sort((a, b) => a.position - b.position).find((i) => i.problem && i.status !== 'solved') ?? null
}

/** True when every item links out (none hosted here). */
export function allExternal(items: readonly SetItem[]): boolean {
  return items.length > 0 && items.every((i) => !i.problem)
}

/** "12 / 150" and the share for the 2px progress rule (0–1). */
export function setProgress(solved: number, count: number): { text: string; share: number } {
  const c = Math.max(0, count)
  const s = Math.min(Math.max(0, solved), c)
  return { text: `${fmt(s)} / ${fmt(c)}`, share: c ? s / c : 0 }
}

/** Companies under their first letter (A–Z, then "#" for the rest), each letter sorted. */
export function byLetter<T extends { title: string }>(list: readonly T[]): { letter: string; items: T[] }[] {
  const map = new Map<string, T[]>()
  for (const c of list) {
    const ch = c.title.trim().charAt(0).toUpperCase()
    const letter = ch >= 'A' && ch <= 'Z' ? ch : '#'
    const arr = map.get(letter) ?? []
    arr.push(c)
    map.set(letter, arr)
  }
  return [...map.keys()]
    .sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)))
    .map((letter) => ({ letter, items: map.get(letter)!.sort((a, b) => a.title.localeCompare(b.title)) }))
}

/** Set tabs, in the order of 04 §2.2; the ids are the API's (and the old page's) so links keep working. */
export type SetTab = 'series' | 'company' | 'public' | 'mine'
export const SET_TABS: { id: SetTab; label: string }[] = [
  { id: 'series', label: 'Famous lists' },
  { id: 'company', label: 'Companies' },
  { id: 'public', label: 'Shared' },
  { id: 'mine', label: 'Yours' },
]
export function setTab(v: string | null): SetTab {
  return SET_TABS.some((t) => t.id === v) ? (v as SetTab) : 'series'
}

/** "Dec 2026" from an ISO date; '' when missing. */
export function monthYear(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
}
