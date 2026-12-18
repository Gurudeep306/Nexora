/*
  Admin → Authored problems under Nexora Ink (docs/redesign/06 §F7): the
  list's words. No '@/' imports (tests/redesign-admin-authored.test.js).
*/

export type Tone = 'ok' | 'warn' | 'err' | 'off'
export interface Authored {
  id: number
  status: 'draft' | 'published'
  problemRowid: number | null
  title: string
  tests: number
  verified: boolean
  /** Languages that passed the last check (null: never checked). */
  passing?: number | null
  languages?: number
  /** The tests and solutions are still the ones the last check ran on. */
  checkCurrent?: boolean
  checking?: boolean
  updatedAt: string
  updatedBy: string
}

/** Draft / Checking / Live, as a dot and a word. */
export function statusOf(p: Pick<Authored, 'status' | 'checking'>): { tone: Tone; text: string } {
  if (p.checking) return { tone: 'warn', text: 'Checking' }
  if (p.status === 'published') return { tone: 'ok', text: 'Live' }
  return { tone: 'off', text: 'Draft' }
}

/** "5 of 5 languages pass", "3 of 5 languages pass", "Changed since the last check", "Not checked yet". */
export function passText(p: Pick<Authored, 'passing' | 'languages' | 'checkCurrent' | 'checking'>): { tone: Tone; text: string } {
  const n = p.languages ?? 5
  if (p.checking) return { tone: 'warn', text: 'Checking…' }
  if (p.passing == null) return { tone: 'off', text: 'Not checked yet' }
  if (!p.checkCurrent) return { tone: 'warn', text: 'Changed since the last check' }
  return { tone: p.passing === n ? 'ok' : 'err', text: `${p.passing} of ${n} languages pass` }
}

/** "1 test", "24 tests", "No tests". */
export const testsText = (n: number) => (n === 0 ? 'No tests' : `${n} ${n === 1 ? 'test' : 'tests'}`)

/** Live first, then drafts, each most recently edited first. */
export function ordered<T extends Pick<Authored, 'status' | 'updatedAt'>>(list: T[]): T[] {
  return [...list].sort((a, b) => (a.status === b.status ? Date.parse(b.updatedAt) - Date.parse(a.updatedAt) : a.status === 'published' ? -1 : 1))
}

/** The counts above the table: "2 live · 3 drafts". */
export function countsText(list: Pick<Authored, 'status'>[]): string {
  const live = list.filter((p) => p.status === 'published').length
  const drafts = list.length - live
  return `${live} live · ${drafts} ${drafts === 1 ? 'draft' : 'drafts'}`
}
