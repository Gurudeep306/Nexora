/*
  Submissions under Nexora Ink (docs/redesign/04-practice-gate.md §2.4): the
  filters in the address, the words for each verdict, the summary line, the
  date quick picks and "Group by problem". Pure: no React and no "@/" imports
  (tests/ink-submissions.test.js loads it directly).
*/

export interface SubmissionItem {
  id: number
  problemId: number
  title: string
  platform: string | null
  code: string | null
  verdict: string
  language: string
  timeMs: number
  memoryKb: number
  at: string
  passed: number | null
  total: number | null
  failedTest: number | null
}

export interface SubFilters {
  q: string
  verdict: string[]
  lang: string[]
  source: string[]
  from: string
  to: string
  group: boolean
}

export const VERDICT_WORD: Record<string, string> = {
  AC: 'Accepted',
  WA: 'Wrong answer',
  TLE: 'Time limit exceeded',
  MLE: 'Memory limit exceeded',
  RE: 'Runtime error',
  CE: 'Compilation error',
  JE: 'Judge error',
  IE: 'Judge error',
  PE: 'Presentation error',
}
export const VERDICT_ORDER = ['AC', 'WA', 'TLE', 'MLE', 'RE', 'CE', 'JE']

export const LANG_LABEL: Record<string, string> = {
  cpp: 'C++',
  c: 'C',
  java: 'Java',
  python: 'Python',
  python3: 'Python',
  py: 'Python',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  go: 'Go',
  rust: 'Rust',
  kotlin: 'Kotlin',
  csharp: 'C#',
}
export const langLabel = (l: string | null | undefined) => (l ? (LANG_LABEL[l.toLowerCase()] ?? l) : 'Unknown')

/** "Wrong answer on test 7"; judge errors say whose fault it isn't. */
export function verdictLine(s: Pick<SubmissionItem, 'verdict' | 'failedTest'>): string {
  const word = VERDICT_WORD[s.verdict] ?? s.verdict
  if (s.verdict === 'JE' || s.verdict === 'IE') return 'Judge error, not your fault'
  if (s.verdict !== 'AC' && s.verdict !== 'CE' && s.failedTest) return `${word} on test ${s.failedTest}`
  return word
}

/** The status glyph for a verdict: accepted is solved, anything else is tried. */
export const verdictStatus = (v: string): 'solved' | 'tried' => (v === 'AC' ? 'solved' : 'tried')

const list = (v: string | null) => (v ? v.split(',').map((x) => x.trim()).filter(Boolean) : [])
const DAY = /^\d{4}-\d{2}-\d{2}$/

export function fromParams(p: URLSearchParams): SubFilters {
  return {
    q: p.get('q') ?? '',
    verdict: list(p.get('verdict')).filter((v) => /^[A-Z]{2,4}$/.test(v)),
    lang: list(p.get('lang')),
    source: list(p.get('source')),
    from: DAY.test(p.get('from') ?? '') ? (p.get('from') as string) : '',
    to: DAY.test(p.get('to') ?? '') ? (p.get('to') as string) : '',
    group: p.get('group') === 'problem',
  }
}

export function toParams(f: SubFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.q.trim()) p.set('q', f.q.trim())
  if (f.verdict.length) p.set('verdict', f.verdict.join(','))
  if (f.lang.length) p.set('lang', f.lang.join(','))
  if (f.source.length) p.set('source', f.source.join(','))
  if (f.from) p.set('from', f.from)
  if (f.to) p.set('to', f.to)
  if (f.group) p.set('group', 'problem')
  return p
}

/** The API query for a page of the list (the group switch is only how it is shown). */
export function apiQuery(f: SubFilters, offset: number, limit: number): string {
  const p = toParams({ ...f, group: false })
  p.set('offset', String(offset))
  p.set('limit', String(limit))
  return p.toString()
}

export const hasFilters = (f: SubFilters) => !!(f.q.trim() || f.verdict.length || f.lang.length || f.source.length || f.from || f.to)
export const clearFilters = (f: SubFilters): SubFilters => ({ ...f, q: '', verdict: [], lang: [], source: [], from: '', to: '' })

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Date quick picks: last 7 and 30 days, this month, this year (LeetCode's year and month picks). */
export function quickRanges(now: Date): { id: string; label: string; from: string; to: string }[] {
  const day = (n: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() - n)
    return isoDay(d)
  }
  const today = isoDay(now)
  return [
    { id: '7d', label: 'Last 7 days', from: day(6), to: today },
    { id: '30d', label: 'Last 30 days', from: day(29), to: today },
    { id: 'month', label: 'This month', from: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`, to: today },
    { id: 'year', label: String(now.getFullYear()), from: `${now.getFullYear()}-01-01`, to: today },
  ]
}

/** "16 Dec to 18 Dec", or the quick pick's own name. */
export function rangeLabel(from: string, to: string, now: Date): string {
  const hit = quickRanges(now).find((r) => r.from === from && r.to === to)
  if (hit) return hit.label
  const fmt = (s: string) => {
    const [y, m, d] = s.split('-').map(Number)
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: y === now.getFullYear() ? undefined : 'numeric' })
  }
  if (from && to) return `${fmt(from)} to ${fmt(to)}`
  if (from) return `From ${fmt(from)}`
  return `Until ${fmt(to)}`
}

export interface Token {
  key: string
  label: string
}

/** The applied filters as removable chips. */
export function tokens(f: SubFilters, now: Date, sourceName: (s: string) => string = (s) => s): Token[] {
  const out: Token[] = []
  for (const v of f.verdict) out.push({ key: `verdict:${v}`, label: VERDICT_WORD[v] ?? v })
  for (const l of f.lang) out.push({ key: `lang:${l}`, label: langLabel(l) })
  for (const s of f.source) out.push({ key: `source:${s}`, label: sourceName(s) })
  if (f.from || f.to) out.push({ key: 'date', label: rangeLabel(f.from, f.to, now) })
  return out
}

export function withoutToken(f: SubFilters, key: string): SubFilters {
  if (key === 'date') return { ...f, from: '', to: '' }
  const [kind, value] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)]
  if (kind === 'verdict') return { ...f, verdict: f.verdict.filter((x) => x !== value) }
  if (kind === 'lang') return { ...f, lang: f.lang.filter((x) => x !== value) }
  if (kind === 'source') return { ...f, source: f.source.filter((x) => x !== value) }
  return f
}

/** "214 submissions · 61% accepted · most used C++" (no tiles, D26). */
export function summaryLine(s: { count: number; acceptedShare: number; topLanguage: string | null } | null | undefined): string {
  if (!s || !s.count) return ''
  const parts = [`${s.count.toLocaleString('en-IN')} submission${s.count === 1 ? '' : 's'}`, `${Math.round(s.acceptedShare * 100)}% accepted`]
  if (s.topLanguage) parts.push(`most used ${langLabel(s.topLanguage)}`)
  return parts.join(' · ')
}

/** "Now", "5 min ago", "2 h ago", "Yesterday", "3 days ago", then the date. */
export function relativeTime(at: string, now: Date): string {
  const t = Date.parse(at)
  if (!Number.isFinite(t)) return ''
  const s = Math.max(0, (now.getTime() - t) / 1000)
  if (s < 60) return 'Now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  const days = Math.floor(s / 86400)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  const d = new Date(t)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' })
}

export const timeText = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms >= 10000 ? 0 : 1)} s` : `${ms} ms`)
export const memoryText = (kb: number) => (kb > 0 ? (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`) : '—')

export interface ProblemGroup {
  problemId: number
  title: string
  latest: SubmissionItem
  attempts: SubmissionItem[]
  solved: boolean
}

/** "Group by problem": one row per problem, newest problem first, its attempts newest first. */
export function groupByProblem(items: readonly SubmissionItem[]): ProblemGroup[] {
  const map = new Map<number, ProblemGroup>()
  for (const s of items) {
    const g = map.get(s.problemId)
    if (g) {
      g.attempts.push(s)
      if (s.verdict === 'AC') g.solved = true
    } else map.set(s.problemId, { problemId: s.problemId, title: s.title, latest: s, attempts: [s], solved: s.verdict === 'AC' })
  }
  return [...map.values()]
}

/** The row's own words for screen readers and the phone's second line. */
export const rowMeta = (s: SubmissionItem, now: Date) => [s.title, langLabel(s.language), relativeTime(s.at, now)].filter(Boolean).join(' · ')
