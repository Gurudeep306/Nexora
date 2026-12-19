/*
  Nexora Ink: contest results (docs/redesign/04-practice-gate.md §2.5.4).
  Pure helpers, tested in tests/ink-contest-results.test.js: column letters,
  DOMjudge's five cell states drawn by shape (first solve, solved, tried and
  wrong, pending while frozen, untried), each cell's text and spoken name, the
  Everyone/Friends filter and the scoring caption.
*/

export type Kind = 'problem' | 'workshop' | 'gate' | 'question'
export const isCoding = (k: Kind) => k === 'problem' || k === 'workshop'

export interface Cell {
  idx: number
  kind: Kind
  marks?: number
  solved?: boolean
  tries?: number
  minutes?: number | null
  pending?: number
  first?: boolean
  attempted?: boolean
  correct?: boolean
  timeMs?: number
}
export interface StandingRow {
  rank: number
  username: string
  name: string
  marks: number
  penalty: number
  solved: number
  correct: number
  wrong: number
  skipped: number
  cells: Cell[]
  state: string
}
export interface StandingItem {
  idx: number
  kind: Kind
  marks: number
}

/** A, B, … Z, AA, AB … */
export function letterOf(i: number): string {
  let n = i
  let s = ''
  do {
    s = String.fromCharCode(65 + (n % 26)) + s
    n = Math.floor(n / 26) - 1
  } while (n >= 0)
  return s
}

export type CellState = 'first' | 'solved' | 'wrong' | 'pending' | 'untried' | 'marks' | 'answered'

/** The state a cell is drawn in. Paper cells show marks, or "answered" while marks are hidden. */
export function cellState(c: Cell | undefined): CellState {
  if (!c) return 'untried'
  if (!isCoding(c.kind)) {
    if (!c.attempted) return 'untried'
    return typeof c.marks === 'number' ? 'marks' : 'answered'
  }
  if (c.solved) return c.first ? 'first' : 'solved'
  if (c.pending) return 'pending'
  return c.tries ? 'wrong' : 'untried'
}

const fmtMarks = (m: number) => {
  const r = Math.round(m * 100) / 100
  return r < 0 ? `−${Math.abs(r)}` : String(r)
}

/** What the cell says: "38 +1", "−2", "? 3", "2", "−0.67". */
export function cellText(c: Cell | undefined): string {
  const st = cellState(c)
  if (!c || st === 'untried') return ''
  if (st === 'first' || st === 'solved') {
    const extra = (c.tries ?? 1) - 1
    return `${c.minutes ?? 0}${extra > 0 ? ` +${extra}` : ''}`
  }
  if (st === 'wrong') return `−${c.tries}`
  if (st === 'pending') return `? ${(c.tries ?? 0) + (c.pending ?? 0)}`
  if (st === 'marks') return fmtMarks(c.marks as number)
  return '•'
}

const triesText = (n: number) => (n === 1 ? '1 try' : `${n} tries`)

/** The cell's accessible name: "Problem B: solved at minute 38 after 1 wrong try, first to solve". */
export function cellName(letter: string, c: Cell | undefined): string {
  const st = cellState(c)
  const coding = c ? isCoding(c.kind) : true
  const what = `${coding ? 'Problem' : 'Question'} ${letter}`
  if (!c || st === 'untried') return `${what}: ${coding ? 'not tried' : 'not answered'}`
  if (st === 'first' || st === 'solved') {
    const wrong = (c.tries ?? 1) - 1
    return `${what}: solved at minute ${c.minutes ?? 0}${wrong ? ` after ${wrong} wrong ${wrong === 1 ? 'try' : 'tries'}` : ''}${st === 'first' ? ', first to solve' : ''}`
  }
  if (st === 'wrong') return `${what}: ${c.tries} wrong ${c.tries === 1 ? 'try' : 'tries'}`
  if (st === 'pending') return `${what}: ${triesText((c.tries ?? 0) + (c.pending ?? 0))}, result hidden while the scoreboard is frozen`
  if (st === 'marks') return `${what}: ${fmtMarks(c.marks as number)} mark${Math.abs(c.marks as number) === 1 ? '' : 's'}`
  return `${what}: answered, marks show after review`
}

export type Who = 'everyone' | 'friends'

/** Everyone, or your friends and you. */
export function filterRows(rows: StandingRow[], who: Who, friends: Set<string>, me: string | null): StandingRow[] {
  if (who === 'everyone') return rows
  return rows.filter((r) => r.username === me || friends.has(r.username))
}

/** The table's caption: the scoring rule in words. */
export function scoringCaption(items: StandingItem[], penaltyMins: number, mode: 'points' | 'icpc' = 'points'): string {
  // As the server ranks (src/contests.js standings()).
  const coding = items.some((i) => isCoding(i.kind))
  const penalty = `minutes to each solve plus ${penaltyMins} for each wrong try before it`
  if (mode === 'icpc') return coding ? `Ranked by problems solved, then penalty: ${penalty}.` : 'Ranked by questions answered right, then marks.'
  if (!coding) return 'Ranked by marks.'
  return `Ranked by marks, then penalty: ${penalty}.`
}

/** The frozen banner: "Scoreboard frozen at 1:30:00 — results after that show ?". */
export function frozenLine(minute: number, host = false): string {
  const at = `Results froze at minute ${minute}.`
  return host ? `${at} Members see “?” for later tries; as the host you see every result.` : `${at} Others' tries after that show “?” until the end.`
}

/** The header cell's tooltip: "B · Coding · 100 marks". */
export function itemTitle(letter: string, it: StandingItem): string {
  return `${letter} · ${isCoding(it.kind) ? 'Coding' : 'Question'} · ${fmtMarks(it.marks)} mark${it.marks === 1 ? '' : 's'}`
}
