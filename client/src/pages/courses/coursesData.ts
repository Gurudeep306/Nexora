/*
  The Courses index under Nexora Ink (docs/redesign/03-learn.md §C1, §C3–§C5):
  the pure rules — which view and filter the address asks for, one progress
  number per subject, the Continue rows from saved reading positions, and the
  facts lines. No React and no `@/` imports, so tests load this file directly.
*/

export type CoursesView = 'index' | 'map' | 'ranks' | 'tutorials' | 'paths'
export const VIEWS: { id: CoursesView; label: string }[] = [
  { id: 'index', label: 'Browse' },
  { id: 'paths', label: 'Paths' },
  { id: 'map', label: 'Map' },
  { id: 'tutorials', label: 'Tutorials' },
  { id: 'ranks', label: 'Ranks' },
]

/** ?view= → the view. Index is the default on every screen size (D28); old `list` links mean Index. */
export function viewFrom(param: string | null): CoursesView {
  if (param === 'list') return 'index'
  return VIEWS.some((v) => v.id === param) ? (param as CoursesView) : 'index'
}

export type StatusFilter = 'all' | 'going' | 'new' | 'done'
export const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'going', label: 'In progress' },
  { value: 'new', label: 'Not started' },
  { value: 'done', label: 'Finished' },
]
export const STATUS_KEY = 'nx.courses.status'

/** ?status= first, else what this device chose last, else All. */
export function statusFrom(param: string | null, stored: string | null): StatusFilter {
  const ok = (v: string | null): v is StatusFilter => STATUS_FILTERS.some((f) => f.value === v)
  if (ok(param)) return param
  return ok(stored) ? stored : 'all'
}

/* The slice of the course tree these rules read (components/courses/tree.ts). */
export interface IdxLesson { href: string; title: string; pages?: number }
export interface IdxChapter { id: string; title: string; written: boolean; lessons: IdxLesson[] }
export interface IdxSubject { id: string; name: string; stream: string; lessons: number; written: number; pyqs?: number; soon?: boolean; chapters: IdxChapter[] }
export interface IdxStream { id: string; name: string; line?: string }
/** 0..1 per chapter, as useCourseProgress gives it. */
export interface IdxProgress { chapters: Record<string, number> }

export interface Counts {
  done: number
  total: number
  /** Written subjects count lessons; the others count chapters (their skills' mastery). */
  unit: 'lessons' | 'chapters'
}

/** One progress number per subject, the same everywhere: lessons finished / lessons. */
export function subjectCounts(s: IdxSubject, p: IdxProgress | undefined): Counts {
  const share = (id: string) => Math.max(0, Math.min(1, p?.chapters[id] ?? 0))
  if (s.written > 0) {
    let done = 0
    let total = 0
    for (const c of s.chapters) {
      total += c.lessons.length
      // A written chapter's share is finished lessons / lessons, so this is exact.
      done += Math.round(share(c.id) * c.lessons.length)
    }
    return { done, total, unit: 'lessons' }
  }
  return { done: s.chapters.filter((c) => share(c.id) >= 1).length, total: s.chapters.length, unit: 'chapters' }
}

export type RowState = 'none' | 'part' | 'done'
export function stateOf(c: Pick<Counts, 'done' | 'total'>): RowState {
  if (c.total > 0 && c.done >= c.total) return 'done'
  return c.done > 0 ? 'part' : 'none'
}

export function matchesStatus(state: RowState, f: StatusFilter): boolean {
  if (f === 'all') return true
  if (f === 'going') return state === 'part'
  if (f === 'done') return state === 'done'
  return state === 'none'
}

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`

/** The header's one fact, computed from the tree, never typed. */
export function summaryFact(subjects: IdxSubject[]): string {
  // Only what is written counts; the rest is said to be coming (owner, 2026-12-18: nothing made up).
  const ready = subjects.filter((s) => !s.soon)
  const lessons = ready.reduce((n, s) => n + s.lessons, 0)
  const soon = subjects.length - ready.length
  return `${plural(ready.length, 'subject')} ready · ${plural(lessons, 'lesson')}${soon ? ` · ${soon} more coming soon` : ''}.`
}

/** "7 chapters · 26 lessons · 392 GATE Qs" (or "Coming soon"). */
export function subjectFacts(s: IdxSubject): string {
  if (s.soon) return 'Coming soon'
  const parts = [plural(s.chapters.length, 'chapter'), plural(s.lessons, 'lesson')]
  if (s.pyqs) parts.push(`${s.pyqs.toLocaleString('en-IN')} GATE Qs`)
  return parts.join(' · ')
}

/** The row's one line: what the subject covers, from its first chapters (true by construction). */
export function subjectLine(s: IdxSubject, max = 4): string {
  const names = s.chapters.slice(0, max).map((c) => c.title)
  if (!names.length) return ''
  return s.chapters.length > max ? `${names.join(', ')} and more.` : `${names.join(', ')}.`
}

/** The next lesson to open in a subject: the first one in a chapter not yet finished. */
export function nextLesson(s: IdxSubject, p: IdxProgress | undefined): IdxLesson | null {
  for (const c of s.chapters) {
    if ((p?.chapters[c.id] ?? 0) >= 1) continue
    const done = Math.round((p?.chapters[c.id] ?? 0) * c.lessons.length)
    const l = c.lessons[Math.min(done, c.lessons.length - 1)]
    if (l) return l
  }
  return null
}

/** Streams in the tree's order, each with its subjects that pass the filter; empty streams drop. */
export function groupByStream<S extends IdxSubject>(subjects: S[], streams: IdxStream[], keep: (s: S) => boolean): { stream: IdxStream; subjects: S[] }[] {
  return streams.map((stream) => ({ stream, subjects: subjects.filter((s) => s.stream === stream.id && keep(s)) })).filter((g) => g.subjects.length > 0)
}

/** "01", "12": subject numbers across the whole index, in tabular figures. */
export const pad2 = (n: number) => String(n).padStart(2, '0')

/* ── Continue (saved reading positions, 03 §E14) ─────────────────────────── */

export interface Position { key: string; frac?: number; at?: string | number }
export interface ContinueRow { key: string; crumb: string; title: string; to: string; fact: string; /** Share of the lesson read, 0–1. */ share: number; /** The chapter it sits in, when known. */ place?: string }

/** "40% read" from a saved position's share of the lesson scrolled. */
const shareOf = (frac?: number) => (frac && frac > 0 ? Math.min(0.99, frac) : 0)
const readFact = (frac?: number) => (frac && frac > 0 ? `${Math.min(99, Math.round(frac * 100))}% read` : 'Just opened')

/**
 * A saved position ("notes:os/process-states", "dsa:arrays/what-is-an-array")
 * → a row that names the place and links straight there. Positions whose
 * lesson is no longer in the tree are dropped; at most `max` rows.
 */
export function continueRows(positions: Position[], subjects: IdxSubject[], max = 3): ContinueRow[] {
  const out: ContinueRow[] = []
  const seen = new Set<string>()
  for (const pos of positions) {
    if (out.length >= max) break
    const m = /^(notes|dsa):([^/]+)\/(.+)$/.exec(pos.key)
    if (!m) continue
    const [, kind, a, b] = m
    let row: ContinueRow | null = null
    if (kind === 'notes') {
      const s = subjects.find((x) => x.id === a)
      const href = `/courses/${a}/${b}`
      const ch = s?.chapters.find((c) => c.lessons.some((l) => l.href === href))
      const lesson = ch?.lessons.find((l) => l.href === href)
      if (s && ch && lesson) {
        row = { key: pos.key, crumb: s.name, title: lesson.title, to: href, fact: readFact(pos.frac), share: shareOf(pos.frac), place: ch.title }
      }
    } else {
      // A DSA lesson is a topic of pages: /courses/dsa/<topic>/<page>.
      const s = subjects.find((x) => x.id === 'dsa')
      const ch = s?.chapters.find((c) => c.lessons.some((l) => l.href === `/courses/dsa/${a}`))
      const topic = ch?.lessons.find((l) => l.href === `/courses/dsa/${a}`)
      if (s && ch && topic) {
        row = { key: pos.key, crumb: s.name, title: topic.title, to: `/courses/dsa/${a}/${b}`, fact: readFact(pos.frac), share: shareOf(pos.frac), place: ch.title }
      }
    }
    if (row && !seen.has(row.to)) {
      seen.add(row.to)
      out.push(row)
    }
  }
  return out
}

/* ── Paths (tracks and guided paths) ─────────────────────────────────────── */

/** A GATE track's progress over its subjects, counted in the same units as the index. */
export function trackCounts(ids: string[], subjects: IdxSubject[], progress: Record<string, IdxProgress>): { done: number; total: number } {
  let done = 0
  let total = 0
  for (const id of ids) {
    const s = subjects.find((x) => x.id === id)
    if (!s) continue
    const c = subjectCounts(s, progress[id])
    done += c.done
    total += c.total
  }
  return { done, total }
}

/** "12%" — whole per cent, and never 100% until everything is done. */
export function percent(done: number, total: number): string {
  if (total <= 0) return '0%'
  const p = Math.floor((done / total) * 100)
  return `${done >= total ? 100 : Math.min(99, p)}%`
}

/** GATE tracks open GATE → Lessons on their paper. */
export const trackHref = (id: string) => `/gate/lessons?exam=${id === 'gate-da' ? 'DA' : 'CSE'}`

/* ── Ranks (03 §C3) ──────────────────────────────────────────────────────── */

export type Board = 'all' | 'week' | 'friends'
export const BOARDS: { value: Board; label: string }[] = [
  { value: 'all', label: 'Overall' },
  { value: 'week', label: 'This week' },
  { value: 'friends', label: 'Friends' },
]
export const boardFrom = (p: string | null): Board => (p === 'week' || p === 'friends' ? p : 'all')

export interface RankRow { rank: number; username: string; displayName: string }
/** The visible rows (top 50) plus the member's own row pinned after them when it is further down. */
export function rankRows<R extends RankRow>(rows: R[], me: R | undefined, top = 50): { rows: R[]; pinned: R | null } {
  const shown = rows.slice(0, top)
  const pinned = me && !shown.some((r) => r.username === me.username) ? me : null
  return { rows: shown, pinned }
}

/* ── Tutorials and guided paths (03 §C4, §C5) ────────────────────────────── */

export type DoneFilter = 'all' | 'new' | 'done'
export const DONE_FILTERS: { value: DoneFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'Not started' },
  { value: 'done', label: 'Finished' },
]
export const doneFrom = (p: string | null): DoneFilter => (p === 'new' || p === 'done' ? p : 'all')

/** "9 steps · 2 of 9 done" for a guided path's row. */
export function pathFacts(steps: number, topics: number, done: number): string {
  return `${plural(steps, 'step')} · ${plural(topics, 'topic')} · ${done} of ${topics} done`
}
