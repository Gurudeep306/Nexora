/*
  Pure rules for the Ink reader (docs/redesign/03-learn.md §E). No React and
  no "@/" imports, so tests/ink-reader.test.js loads this file directly.
*/

export interface OutlineEntry {
  id: string
  text: string
  level: 2 | 3
}

/** The most sections "On this page" lists (§E4). */
export const OUTLINE_MAX = 10
/** Fewer headings than this and the right rail is hidden (§E4 states). */
export const OUTLINE_MIN = 3

/**
 * What "On this page" shows (§E4): h2 only, at most ten; the h3s appear only
 * under the h2 being read. `active` may be an h2 or an h3 id.
 */
export function visibleOutline(items: readonly OutlineEntry[], active: string | null): OutlineEntry[] {
  // the h2 that owns the active entry
  let owner: string | null = null
  let lastH2: string | null = null
  for (const it of items) {
    if (it.level === 2) lastH2 = it.id
    if (it.id === active) {
      owner = it.level === 2 ? it.id : lastH2
      break
    }
  }
  const out: OutlineEntry[] = []
  let h2s = 0
  let under: string | null = null
  for (const it of items) {
    if (it.level === 2) {
      if (h2s >= OUTLINE_MAX) break
      h2s++
      under = it.id
      out.push(it)
    } else if (under && under === owner) out.push(it)
  }
  return out
}

/** Whether the lesson has enough sections for the right rail. */
export function hasOutline(items: readonly OutlineEntry[]): boolean {
  return items.filter((i) => i.level === 2).length >= OUTLINE_MIN
}

/** 0–1: how far through an element the reader is, from its box and the window height. */
export function readShare(top: number, height: number, viewport: number): number {
  const span = height - viewport
  if (span <= 0) return 1
  return Math.max(0, Math.min(1, -top / span))
}

/**
 * "Section 4 of 9" (§E15): the place of the section being read among the h2s,
 * 1-based; the first when reading hasn't reached one.
 */
export function sectionPlace(items: readonly OutlineEntry[], active: string | null): { n: number; of: number } | null {
  const h2 = items.filter((i) => i.level === 2)
  if (!h2.length) return null
  let n = 1
  let lastH2 = 0
  for (const it of items) {
    if (it.level === 2) lastH2 = h2.indexOf(it) + 1
    if (it.id === active) {
      n = Math.max(1, lastH2)
      break
    }
  }
  return { n, of: h2.length }
}

/** The difficulty meter's bars (§E3, D27): three bars, filled by level. */
export const DIFFICULTY_WORDS = ['Easy', 'Medium', 'Hard'] as const
export type DifficultyWord = (typeof DIFFICULTY_WORDS)[number]

/**
 * The notes' five difficulty levels (1 Easy … 5 Very hard) folded into the
 * meter's three: 1–2 easy, 3 medium, 4–5 hard.
 */
export function difficultyBars(level: number): { bars: 1 | 2 | 3; word: DifficultyWord } {
  if (level >= 4) return { bars: 3, word: 'Hard' }
  if (level === 3) return { bars: 2, word: 'Medium' }
  return { bars: 1, word: 'Easy' }
}

/** "22 min" / "1 h 30 min" for the meta line. */
export function fmtMin(n: number): string {
  const m = Math.max(1, Math.round(n))
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  const r = m % 60
  return r ? `${h} h ${r} min` : `${h} h`
}

/** "2 animations", "1 check": a count and its noun, or null for none. */
export function countOf(n: number, one: string, many = `${one}s`): string | null {
  if (n <= 0) return null
  return `${n} ${n === 1 ? one : many}`
}

/** The meta line's parts, in order, without empties (§E3: counts computed, never typed). */
export function metaParts(m: { minutes: number; checks?: number; figures?: number; problems?: number; past?: number; part?: { n: number; of: number } }): string[] {
  return [
    m.part && m.part.of > 1 ? `Part ${m.part.n} of ${m.part.of}` : null,
    fmtMin(m.minutes),
    countOf(m.checks ?? 0, 'check'),
    countOf(m.figures ?? 0, 'animation'),
    countOf(m.problems ?? 0, 'coding problem'),
    countOf(m.past ?? 0, 'past question'),
  ].filter((s): s is string => !!s)
}

/** Words in a piece of text (for time left: words still ahead of the reader). */
export function wordCount(text: string): number {
  const m = text.trim().match(/\S+/g)
  return m ? m.length : 0
}

/**
 * The share of a lesson's words that are still ahead, given the share read.
 * Figures and checks are counted by the page; this keeps the minutes honest
 * at the start: at share 0 it is the whole lesson.
 */
export function wordsAhead(total: number, share: number): number {
  return Math.max(0, Math.round(total * (1 - Math.min(1, Math.max(0, share)))))
}
