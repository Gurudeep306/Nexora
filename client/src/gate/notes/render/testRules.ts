/*
  Our own practice questions: is an answer right, and how a timed test of them
  is marked. GATE's rule: a wrong MCQ costs a third of its marks; MSQ and NAT
  have no negative marks. A problem to write SQL for counts when it is solved. No React here (tests/notes-timed-test.test.js).
*/
import type { PracticeQuestion } from '../types'

export type Pick = string | string[] | null
/** A problem answered by writing SQL: its editor has run and checked it, so the pick is the verdict. */
export interface Written { id: string; type: 'SQL'; marks?: number; revise?: { id: string; title: string } }
export const SOLVED = 'solved'
export const TRIED = 'tried'
export type Graded = Omit<PracticeQuestion, 'text' | 'options' | 'solution' | 'concept' | 'common_wrong' | 'blocks' | 'source'> | Written

export const hasPick = (pick: Pick | undefined): pick is string | string[] => pick !== null && pick !== undefined && pick !== '' && !(Array.isArray(pick) && !pick.length)

export function isCorrect(q: Graded, pick: Pick | undefined): boolean {
  if (!hasPick(pick)) return false
  if (q.type === 'SQL') return pick === SOLVED
  if (q.type === 'MCQ') return pick === q.answer
  if (q.type === 'MSQ') {
    const want = [...(q.answer as string[])].sort().join()
    return Array.isArray(pick) && [...pick].sort().join() === want
  }
  const v = Number(pick)
  if (!Number.isFinite(v)) return false
  const [lo, hi] = Array.isArray(q.answer) ? (q.answer as [number, number]) : [q.answer as number, q.answer as number]
  const tol = 1e-9 * Math.max(1, Math.abs(hi))
  return v >= lo - tol && v <= hi + tol
}

export type Outcome = 'right' | 'wrong' | 'skipped'
export interface Score {
  outcomes: Outcome[]
  right: number
  wrong: number
  skipped: number
  /** Marks for right answers, marks lost, and the total, in thirds so that nothing is rounded on the way. */
  thirds: number
  full: number
  /** Lessons of the questions that were not right, in the order of the test. */
  revise: { id: string; title: string; questions: number[] }[]
}

export function score(questions: Graded[], answers: Record<string, Pick>): Score {
  const s: Score = { outcomes: [], right: 0, wrong: 0, skipped: 0, thirds: 0, full: 0, revise: [] }
  questions.forEach((q, i) => {
    const marks = q.marks ?? 1
    const pick = answers[q.id]
    const outcome: Outcome = !hasPick(pick) ? 'skipped' : isCorrect(q, pick) ? 'right' : 'wrong'
    s.outcomes.push(outcome)
    s[outcome]++
    s.full += marks
    if (outcome === 'right') s.thirds += 3 * marks
    if (outcome === 'wrong' && q.type === 'MCQ') s.thirds -= marks
    if (outcome !== 'right' && q.revise) {
      const at = s.revise.find((r) => r.id === q.revise!.id)
      if (at) at.questions.push(i + 1)
      else s.revise.push({ ...q.revise, questions: [i + 1] })
    }
  })
  return s
}

/** 8, 7⅓, −⅔ */
export function marksText(thirds: number): string {
  const whole = Math.floor(Math.abs(thirds) / 3)
  const part = ['', '⅓', '⅔'][Math.abs(thirds) % 3]
  return `${thirds < 0 ? '−' : ''}${whole || !part ? whole : ''}${part}`
}

export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
