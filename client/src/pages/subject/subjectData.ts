/*
  The subject page's and skill page's rules under Nexora Ink
  (docs/redesign/03-learn.md §D, §F), kept free of React and of `@/` imports
  so tests/ink-subject.test.js runs them in Node.
*/

// ───────────── Tabs (D0) ─────────────

export type SubjectTab = 'lessons' | 'map' | 'questions' | 'skills' | 'plan' | 'leaderboard'
/* One ladder (owner, 2026-12-18): subject → chapter → lesson → questions. A subject shows one Lessons tab:
   its written lessons, or, while they are being written, its topic pages (the old "skills", tab id kept as
   'skills' so saved addresses still work). The word "skill" is not shown to learners. */
export const SUBJECT_TABS: readonly SubjectTab[] = ['lessons', 'skills', 'map', 'questions', 'plan', 'leaderboard']

/** Old view names that still open their tab (D0 step 4): contents → skills; board and ranks → leaderboard. */
const ALIASES: Record<string, SubjectTab> = { contents: 'skills', board: 'leaderboard', ranks: 'leaderboard' }

export interface TabsOffered {
  lessons: boolean
  questions: boolean
  /** The chapter web: only for a subject with two or more chapters on the Courses tree. */
  map?: boolean
}

/** The tabs a subject shows: Lessons only with written lessons, Map only with a chapter web, Questions only with a question bank. */
export function tabsFor(o: TabsOffered): SubjectTab[] {
  return SUBJECT_TABS.filter((t) => (t === 'lessons' ? o.lessons : t === 'skills' ? !o.lessons : t === 'questions' ? o.questions : t === 'map' ? !!o.map : true))
}

/**
 * The open tab from `?view=` (aliases included), else the one remembered for
 * this subject, else the first offered. `?view=tree` (the old skill tree)
 * lands on the lessons. A view the subject doesn't offer falls back too.
 */
export function tabFrom(view: string | null | undefined, offered: TabsOffered, remembered?: string | null): SubjectTab {
  const list = tabsFor(offered)
  const pick = (v: string | null | undefined): SubjectTab | null => {
    if (!v) return null
    const raw = ALIASES[v] ?? v
    // Lessons and the topic list are the same tab under one name: either address opens whichever this subject has.
    const t = v === 'tree' || raw === 'lessons' || raw === 'skills' ? (offered.lessons ? 'lessons' : 'skills') : raw
    return (list as string[]).includes(t) ? (t as SubjectTab) : null
  }
  return pick(view) ?? pick(remembered) ?? list[0]
}

/** The address of a tab: the first offered tab drops `view`; other parameters stay. */
export function tabSearch(tab: SubjectTab, search: string, offered: TabsOffered): string {
  const q = new URLSearchParams(search)
  if (tab === tabsFor(offered)[0]) q.delete('view')
  else q.set('view', tab)
  const s = q.toString()
  return s ? `?${s}` : ''
}

export const TAB_LABEL: Record<SubjectTab, string> = {
  lessons: 'Lessons',
  map: 'Map',
  questions: 'Questions',
  skills: 'Lessons',
  plan: 'Plan',
  leaderboard: 'Leaderboard',
}

// ───────────── The book (D1) ─────────────

export interface BookLesson {
  id: string
  title: string
  /** null while the lesson is being written (never a lock). */
  href: string | null
  minutes?: number
  /** Check questions it asks before it counts as done (0 when none). */
  checks?: number
  /** DSA: pages in the lesson, and pages read. */
  pages?: number
  read?: number
  done: boolean
  started: boolean
}

export interface BookChapter {
  id: string
  n: number
  title: string
  lessons: BookLesson[]
}

/** The lesson to continue: the first started and unfinished one, else the first unfinished one you can open. */
export function nextLesson(chapters: readonly BookChapter[]): BookLesson | null {
  const all = chapters.flatMap((c) => c.lessons).filter((l) => l.href)
  return all.find((l) => l.started && !l.done) ?? all.find((l) => !l.done) ?? null
}

/** The reading line's numbers (A3): done of total, the next lesson, and hours only when every lesson has minutes. */
export function bookLine(chapters: readonly BookChapter[]): { done: number; total: number; next?: string; nextMinutes?: number; hours?: number; to?: string } {
  const all = chapters.flatMap((c) => c.lessons).filter((l) => l.href)
  const done = all.filter((l) => l.done).length
  const next = nextLesson(chapters)
  const timed = all.length > 0 && all.every((l) => (l.minutes ?? 0) > 0)
  const hours = timed ? Math.max(1, Math.round(all.reduce((a, l) => a + (l.minutes ?? 0), 0) / 60)) : undefined
  return { done, total: all.length, next: next?.title, nextMinutes: next?.minutes, hours, to: next?.href ?? undefined }
}

/** A lesson row's state glyph (A2): the next lesson is "current". */
export function lessonState(l: BookLesson, next: BookLesson | null): 'none' | 'part' | 'done' | 'current' {
  if (l.done) return 'done'
  if (next && l.id === next.id && l.href === next.href) return 'current'
  return l.started ? 'part' : 'none'
}

/** The facts on a lesson row: "12 min · 5 checks", "3 of 9 pages", "Being written". */
export function lessonFacts(l: BookLesson): string {
  if (!l.href) return 'Being written'
  const parts: string[] = []
  if (l.pages) parts.push(l.read ? `${l.read} of ${l.pages} pages` : `${l.pages} pages`)
  if (l.minutes) parts.push(`${l.minutes} min`)
  if (l.checks) parts.push(`${l.checks} check${l.checks === 1 ? '' : 's'}`)
  return parts.join(' · ')
}

// ───────────── Skill levels (D3, F) ─────────────

/** Khan Academy's four steps, plus "Not started" (D3). */
export const LEVELS = ['Not started', 'Attempted', 'Familiar', 'Proficient', 'Mastered'] as const
export type Level = (typeof LEVELS)[number]

/** A skill's level from its mastery: mastered when completed; otherwise by progress (0–100). */
export function levelOf(s: { progress: number; completed: boolean }): { word: Level; filled: number; next: Level | null } {
  const filled = s.completed ? 4 : s.progress >= 70 ? 3 : s.progress >= 35 ? 2 : s.progress > 0 ? 1 : 0
  return { word: LEVELS[filled], filled, next: filled < 4 ? LEVELS[filled + 1] : null }
}

/** "18 of 24 skills are on the GATE syllabus" (D3). */
export function gateLine(onGate: number, all: number): string {
  return `${onGate} of ${all} lesson${all === 1 ? ' is' : 's are'} on the GATE syllabus`
}

/**
 * What moves a skill (F): DSA skills move by problems solved; written ones by
 * the lessons that teach them. Honest: only what the numbers say.
 */
export function movesLine(o: { dsa: boolean; target: number; solved: number; lessonsLeft: number; completed: boolean }): string | null {
  if (o.completed) return null
  if (o.dsa) {
    const left = Math.max(0, o.target - o.solved)
    return left > 0 ? `What moves it: solve ${left} more problem${left === 1 ? '' : 's'} in this lesson.` : null
  }
  return o.lessonsLeft > 0 ? `What moves it: finish ${o.lessonsLeft} lesson${o.lessonsLeft === 1 ? '' : 's'} that teach${o.lessonsLeft === 1 ? 'es' : ''} it.` : null
}

// ───────────── Plan (D4) ─────────────

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "Tue 16 Dec · 60 min" from an ISO day ("2026-12-16"). */
export function dayHeading(iso: string, minutes: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} · ${minutes} min`
}

/** Whole days from `today` (ISO) to the exam (ISO); never below 0. */
export function daysUntil(today: string, exam: string): number {
  return Math.max(0, Math.round((Date.parse(`${exam}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000))
}

/** "Planned for GATE on 7 Feb · 47 days". */
export function examLine(today: string, exam: string): string {
  const d = new Date(`${exam}T00:00:00Z`)
  const n = daysUntil(today, exam)
  return `Planned for GATE on ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} · ${n} day${n === 1 ? '' : 's'}`
}

// ───────────── Past questions (F) ─────────────

/** "GATE CSE 2026 set 1 · Q53" from a question id ("cse-2026-1-cs-53") and its paper ("cse-2026-1"). */
export function pyqTitle(id: string, paper: string, year: number | null): string {
  const m = /^([a-z]+)-(\d{4})(?:-(\d+))?$/i.exec(paper)
  const exam = m ? m[1].toUpperCase() : paper.toUpperCase()
  const y = year ?? (m ? Number(m[2]) : null)
  const set = m?.[3] ? ` set ${m[3]}` : ''
  const q = /-(\d+)$/.exec(id)
  return `GATE ${exam}${y ? ` ${y}` : ''}${set}${q ? ` · Q${Number(q[1])}` : ''}`
}

// ───────────── The hero (premium polish: docs/redesign/polish/research/subject-pages.md) ─────────────

/** Where the next lesson sits: its chapter and its number in it ("1.2"). */
export function nextPlace(chapters: readonly BookChapter[]): { lesson: BookLesson; chapter: BookChapter; n: string } | null {
  const next = nextLesson(chapters)
  if (!next) return null
  for (const c of chapters) {
    const i = c.lessons.findIndex((l) => l.id === next.id && l.href === next.href)
    if (i >= 0) return { lesson: next, chapter: c, n: `${c.n}.${i + 1}` }
  }
  return null
}

/** The hero's numbers: lessons done of those you can open, chapters finished, and hours left (only when every lesson has minutes). */
export function heroNumbers(chapters: readonly BookChapter[]): { done: number; total: number; share: number; chaptersDone: number; chapters: number; hoursLeft?: number } {
  const open = chapters.map((c) => c.lessons.filter((l) => l.href)).filter((ls) => ls.length)
  const all = open.flat()
  const done = all.filter((l) => l.done).length
  const timed = all.length > 0 && all.every((l) => (l.minutes ?? 0) > 0)
  const left = all.filter((l) => !l.done).reduce((a, l) => a + (l.minutes ?? 0), 0)
  return {
    done,
    total: all.length,
    share: all.length ? done / all.length : 0,
    chaptersDone: open.filter((ls) => ls.every((l) => l.done)).length,
    chapters: open.length,
    hoursLeft: timed ? (left === 0 ? 0 : Math.max(1, Math.round(left / 60))) : undefined,
  }
}

/** "33%" for the ring: whole percent, never 100% until every lesson is done, never 0% once one is. */
export function percentText(done: number, total: number): string {
  if (!total) return '0%'
  if (done >= total) return '100%'
  const p = Math.round((done / total) * 100)
  return `${Math.min(99, Math.max(done > 0 ? 1 : 0, p))}%`
}

/**
 * A subject's weight in GATE from the past papers (GET /api/gate/trends):
 * the average marks a paper over the last `span` years (years with none count
 * as 0), rounded to half a mark, and the marks of the last ten years for the line.
 */
export function gateWeight(byYear: Record<string | number, number> | undefined, years: readonly number[], span = 5): { avg: number; from: number; to: number; series: number[]; seriesFrom: number } | null {
  if (!byYear || !years.length) return null
  const sorted = [...years].sort((a, b) => a - b)
  const recent = sorted.slice(-span)
  const marks = (y: number) => Number(byYear[y] ?? 0) || 0
  const avg = recent.reduce((a, y) => a + marks(y), 0) / recent.length
  const last10 = sorted.slice(-10)
  if (!last10.some((y) => marks(y) > 0)) return null
  return { avg: Math.round(avg * 2) / 2, from: recent[0], to: recent[recent.length - 1], series: last10.map(marks), seriesFrom: last10[0] }
}

/** "7 marks", "7.5 marks", "1 mark". */
export function marksText(n: number): string {
  const s = Number.isInteger(n) ? String(n) : n.toFixed(1)
  return `${s} mark${n === 1 ? '' : 's'}`
}

/** A chapter card's line: "7 lessons · about 10 h" (notes) or "3 lessons · 63 pages" (DSA); empty while being written. */
export function chapterFacts(c: BookChapter): string | undefined {
  const open = c.lessons.filter((l) => l.href)
  if (!open.length) return undefined
  const parts = [`${open.length} lesson${open.length === 1 ? '' : 's'}`]
  const minutes = open.reduce((a, l) => a + (l.minutes ?? 0), 0)
  const pages = open.reduce((a, l) => a + (l.pages ?? 0), 0)
  if (open.every((l) => (l.minutes ?? 0) > 0)) parts.push(minutes >= 90 ? `about ${Math.round(minutes / 60)} h` : `${minutes} min`)
  else if (pages) parts.push(`${pages} pages`)
  return parts.join(' · ')
}
