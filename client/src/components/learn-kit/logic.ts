/*
  The rules behind the shared learning parts (docs/redesign/03-learn.md §A),
  kept free of React and of `@/` imports so tests/learn-kit.test.js can run
  them in Node.
*/

/** A lesson's or skill's state, the one way it is shown (A2). */
export type LearnState = 'none' | 'part' | 'done' | 'current'

/** The words a screen reader hears for a state glyph (A2). `fact` adds the detail ("4 of 9 pages read"). */
export function stateLabel(state: LearnState, fact?: string): string {
  const base = state === 'done' ? 'Finished' : state === 'current' ? 'You are here' : state === 'part' ? 'Started' : 'Not started'
  return fact ? `${base}, ${fact}` : base
}

// ───────────── Reading pace and time left (E15) ─────────────

/** Words a minute when the member has no reading sessions of their own yet. */
export const DEFAULT_WPM = 200
/** Extra time for each figure and each check still ahead (E15). */
export const FIGURE_SECONDS = 30
export const CHECK_SECONDS = 60
/** How many recent sessions make the member's own pace. */
export const PACE_SESSIONS = 10

export interface ReadingSession {
  words: number
  /** Active reading time in milliseconds. */
  ms: number
}

/**
 * The member's own pace from their last sessions (words per minute). Sessions
 * that are too short to mean anything (under 20 s or 50 words) are ignored,
 * and the result is held between 80 and 600 so one odd session can't make
 * "time left" absurd.
 */
export function paceFrom(sessions: readonly ReadingSession[]): number {
  const useful = sessions.filter((s) => s.ms >= 20_000 && s.words >= 50).slice(-PACE_SESSIONS)
  if (!useful.length) return DEFAULT_WPM
  const words = useful.reduce((a, s) => a + s.words, 0)
  const minutes = useful.reduce((a, s) => a + s.ms, 0) / 60_000
  return Math.round(Math.min(600, Math.max(80, words / minutes)))
}

/** Minutes left: words ÷ pace, plus 30 s a figure and 60 s a check (E15). Never below 0; rounds up once anything is left. */
export function minutesLeft(o: { wordsLeft: number; wpm?: number; figuresLeft?: number; checksLeft?: number }): number {
  const wpm = o.wpm && o.wpm > 0 ? o.wpm : DEFAULT_WPM
  const seconds = (Math.max(0, o.wordsLeft) / wpm) * 60 + Math.max(0, o.figuresLeft ?? 0) * FIGURE_SECONDS + Math.max(0, o.checksLeft ?? 0) * CHECK_SECONDS
  return seconds <= 0 ? 0 : Math.max(1, Math.ceil(seconds / 60))
}

/** What the time-left strip shows, in the order a tap (or `t`) cycles through them (E15). */
export const TIME_LEFT_MODES = ['time', 'place', 'share'] as const
export type TimeLeftMode = (typeof TIME_LEFT_MODES)[number]

export function nextTimeLeftMode(mode: TimeLeftMode, hasPlace: boolean): TimeLeftMode {
  const modes: readonly TimeLeftMode[] = hasPlace ? TIME_LEFT_MODES : TIME_LEFT_MODES.filter((m) => m !== 'place')
  const i = modes.indexOf(mode)
  return modes[(i + 1) % modes.length] ?? 'time'
}

export interface TimeLeftFacts {
  minutes: number
  /** 0–1, how much of the lesson is read. */
  share: number
  /** "Page 3 of 24" (DSA) or "Section 4 of 9". */
  place?: { kind: 'page' | 'section'; n: number; of: number }
}

export function timeLeftText(mode: TimeLeftMode, f: TimeLeftFacts): string {
  if (mode === 'place' && f.place) return `${f.place.kind === 'page' ? 'Page' : 'Section'} ${f.place.n} of ${f.place.of}`
  if (mode === 'share') return `${Math.round(Math.min(1, Math.max(0, f.share)) * 100)}% read`
  if (f.minutes <= 0) return 'Read to the end'
  return `${f.minutes} min left in this lesson`
}

// ───────────── Reading line (A3) ─────────────

export interface CourseProgress {
  done: number
  total: number
  /** The next lesson's title, when there is one. */
  next?: string
  /** Minutes the next lesson takes. */
  nextMinutes?: number
  /** Total hours for the whole course, shown before anything is started. */
  hours?: number
  unit?: string
}

/** The reading line's sentence and its one primary (A3 states). */
export function readingLine(p: CourseProgress): { text: string; action: 'Start' | 'Continue' | null; finished: boolean } {
  const unit = p.unit ?? 'lessons'
  if (p.total > 0 && p.done >= p.total) return { text: `All ${p.total} ${unit} done`, action: null, finished: true }
  if (p.done <= 0) {
    const about = p.hours ? ` · about ${p.hours} h` : ''
    return { text: `${p.total} ${unit}${about}`, action: 'Start', finished: false }
  }
  const next = p.next ? ` · next: ${p.next}` : ''
  const mins = p.next && p.nextMinutes ? ` · ${p.nextMinutes} min` : ''
  return { text: `${p.done} of ${p.total} ${unit}${next}${mins}`, action: 'Continue', finished: false }
}

// ───────────── End block (A7) ─────────────

/** Checks a lesson asks for before it can be finished (src/routes/gate-notes.js CHECKS_TO_FINISH). */
export const CHECKS_TO_FINISH = 5

export interface FinishFacts {
  read: boolean
  answered: number
  /** Checks in the lesson. */
  checks: number
  done: boolean
  signedIn: boolean
  /** Overrides CHECKS_TO_FINISH (engineering lessons have their own rule). */
  need?: number
}

/**
 * Why the lesson can't be finished yet, in one sentence, or null when it is
 * earned. Mirrors the server's rule: read to the end, and answer
 * min(need, checks) checks, right or wrong. The server still decides.
 */
export function finishReason(f: FinishFacts): string | null {
  if (!f.signedIn) return 'Sign in to keep your progress.'
  if (f.done) return null
  const need = Math.min(f.need ?? CHECKS_TO_FINISH, f.checks)
  const left = Math.max(0, need - f.answered)
  const checks = (n: number) => `${n} ${n === 1 ? 'check' : 'checks'}`
  if (!f.read && left > 0) return `Read to the end and answer ${checks(left)} to finish.`
  if (!f.read) return 'Read to the end to finish.'
  if (left > 0) return left < need ? `To finish: answer ${left} more ${left === 1 ? 'check' : 'checks'}.` : `To finish: answer ${checks(left)}.`
  return null
}

// ───────────── Lists (A1) ─────────────

/** Where focus goes in a list of rows for a key (j/k, arrows, Home/End), or null for other keys. */
export function rowKeyTarget(key: string, index: number, count: number): number | null {
  if (count <= 0) return null
  const i = index < 0 ? -1 : Math.min(index, count - 1)
  switch (key) {
    case 'j':
    case 'ArrowDown':
      return Math.min(count - 1, i + 1)
    case 'k':
    case 'ArrowUp':
      return i < 0 ? 0 : Math.max(0, i - 1)
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return null
  }
}

// ───────────── Chapter folds (A4) ─────────────

/** A chapter starts open while it is in progress, folded once finished or not yet started (Open edX FC-0046). */
export function chapterOpenByDefault(done: number, total: number, current: boolean): boolean {
  if (current) return true
  return done > 0 && done < total
}

// ───────────── Page stepper (A6) ─────────────

export function pageStep(n: number, of: number): { prev: number | null; next: number | null; last: boolean } {
  const page = Math.min(Math.max(1, n), Math.max(1, of))
  return { prev: page > 1 ? page - 1 : null, next: page < of ? page + 1 : null, last: page >= of }
}
