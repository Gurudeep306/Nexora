/*
  A lesson's rules, one copy for everyone (LESSON-SPEC.md §2, CONTRACTS.md
  C6–C7): the shape of lesson.json and placement.json, how a check and a
  placement check are graded, which prediction or AI-check answer is right,
  and what is still missing before a lesson is done.

  The server (src/routes/engineering.js) imports this file to grade and to
  refuse an early "complete" (409). A learner who keeps their learning on
  their device (RISKS.md R15) gets the same rules in the browser
  (lesson/store.ts), so the two modes can never disagree.

  Pure: no React, no fetch, no storage.
*/
import type { DeeperProblem } from './deeper.ts'
import type { LessonProgress, Reason } from '../contracts.ts'

export type StepKind = 'question' | 'explore' | 'predict' | 'explain' | 'indepth' | 'break' | 'be-the-system' | 'ai-check' | 'mistakes' | 'check' | 'drill' | 'sources'

export interface LessonStep {
  id: string
  kind: StepKind
  scene?: string
  options?: string[]
  answer?: string | number
  /** an Explain section folded in the expert form */
  worked?: boolean
  slice?: { file: string; from: number; to: number; links: Record<string, string> }
}

export interface Question {
  id: string
  options: string[]
  /** an option, or "variant": worked out per seeded variant by the lesson's variants.ts (VALUE.md V2) */
  answer: string
}

/** lesson.json (scripts/engineering/lesson.schema.json). */
export interface Lesson {
  id: string
  slug: string
  module: string
  version: number
  verified: string
  /** waiting for the owner's approval: only staff can open it (LESSON-SPEC.md §7) */
  draft?: boolean
  minutes: number
  labels: ('live' | 'recorded' | 'model')[]
  engines: Record<string, string>
  code: string[]
  support?: string[]
  steps: LessonStep[]
  check: Question[]
  drill: string[]
  sources: { id: string; url: string }[]
  glossary?: string[]
  misconceptions?: Record<string, string>
  deeper?: { sources: string[]; scene?: string; problems: DeeperProblem[] }
  /** seeded variants (VALUE.md V2): each value's range */
  params?: Record<string, { int: [number, number] } | { oneOf: (string | number)[] }>
}

/** placement.json: a module's "I already know this" check (CONTRACTS.md C6). */
export interface Placement {
  module: string
  version: number
  /** the share of questions to get right to pass, 0–1 */
  pass: number
  questions: Question[]
}

/** The learner's answers so far, as GET /progress gives them. */
export type Answered = Pick<LessonProgress, 'predictions' | 'ai' | 'check' | 'drills'>

export const EMPTY: Answered = { predictions: [], ai: [], check: null, drills: [] }

/** A lesson's address part and the page's: "02-01-refresh-warning". */
export function lessonPath(lesson: Pick<Lesson, 'id' | 'slug'>): string {
  return `${lesson.id}-${lesson.slug}`
}

/** Whether a prediction is right: the right option, or the right value (numbers compared as numbers, text without case or outer spaces). */
export function predictionRight(step: LessonStep, option: string | number): boolean {
  if (step.answer === undefined) return false
  if (step.options) return String(option) === String(step.answer)
  if (typeof step.answer === 'number') {
    const n = typeof option === 'number' ? option : Number(String(option).trim())
    return String(option).trim() !== '' && Number.isFinite(n) && n === step.answer
  }
  return String(option).trim().toLowerCase() === String(step.answer).trim().toLowerCase()
}

/** Whether a prediction's answer is acceptable at all (one of the options, or a short value). */
export function predictionValid(step: LessonStep, option: unknown): option is string | number {
  if (step.kind !== 'predict') return false
  if (step.options) return typeof option === 'string' && step.options.includes(option)
  if (typeof option === 'number') return Number.isFinite(option)
  return typeof option === 'string' && option.trim() !== '' && option.length <= 200
}

/** Whether an AI-check answer names one of the step's places. */
export function aiCheckValid(step: LessonStep, answer: unknown): answer is string {
  return step.kind === 'ai-check' && typeof answer === 'string' && !!step.options?.includes(answer)
}

/** Grades questions shaped like a lesson's check: one reason per question, answered or not. */
export function grade(questions: readonly Question[], answers: unknown, key?: Readonly<Record<string, string>>): { correct: number; total: number; reasons: Record<string, Reason> } {
  const given = answers && typeof answers === 'object' && !Array.isArray(answers) ? (answers as Record<string, unknown>) : {}
  const reasons: Record<string, Reason> = {}
  let correct = 0
  for (const q of questions) {
    const v = given[q.id]
    const picked = typeof v === 'string' && q.options.includes(v) ? v : null
    // A seeded variant's own answers (VALUE.md V2); "variant" without them has no right option.
    const answer = key?.[q.id] ?? q.answer
    const right = picked !== null && picked === answer
    if (right) correct += 1
    reasons[q.id] = { picked, answer, correct: right, why: picked ? `${q.id}.${picked}.why` : null }
  }
  return { correct, total: questions.length, reasons }
}

/** Whether an answers object answers at least one question (an empty check is not "answered"). */
export function answersSome(questions: readonly Question[], answers: unknown): boolean {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return false
  const a = answers as Record<string, unknown>
  return questions.some((q) => typeof a[q.id] === 'string' && q.options.includes(a[q.id] as string))
}

/** A placement check's result: passing needs `pass` of the questions right. */
export function gradePlacement(placement: Placement, answers: unknown): { passed: boolean; correct: number; total: number; reasons: Record<string, Reason> } {
  const g = grade(placement.questions, answers)
  return { ...g, passed: g.total > 0 && g.correct / g.total >= placement.pass - 1e-9 }
}

/**
 * What is still to do before the lesson is done (LESSON-SPEC.md §2): every
 * prediction, every AI check, the check (any score) and at least one drill.
 * Each entry is a step id, or "check" / "drill". Empty means earned.
 */
export function missingParts(lesson: Lesson, answered: Answered): string[] {
  const missing: string[] = []
  for (const s of lesson.steps) {
    if (s.kind === 'predict' && !answered.predictions.includes(s.id)) missing.push(s.id)
    if (s.kind === 'ai-check' && !answered.ai.includes(s.id)) missing.push(s.id)
  }
  if (lesson.check.length && answered.check === null) missing.push('check')
  if (lesson.drill.length && !answered.drills.some((d) => lesson.drill.includes(d))) missing.push('drill')
  return missing
}

/** The parts a lesson asks for, for the progress panel: predictions, AI checks, the check, a drill. */
export function requiredParts(lesson: Lesson): { predictions: string[]; ai: string[]; check: boolean; drill: boolean } {
  return {
    predictions: lesson.steps.filter((s) => s.kind === 'predict').map((s) => s.id),
    ai: lesson.steps.filter((s) => s.kind === 'ai-check').map((s) => s.id),
    check: lesson.check.length > 0,
    drill: lesson.drill.length > 0,
  }
}

/** The Explain sections folded in the expert form (LESSON-SPEC.md §2): those marked `worked`. */
export function workedSteps(lesson: Lesson): string[] {
  return lesson.steps.filter((s) => s.kind === 'explain' && s.worked).map((s) => s.id)
}

export const MAX_DRILL_CHARS = 4000
