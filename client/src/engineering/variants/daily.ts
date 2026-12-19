/*
  The daily incident (VALUE.md V2, CONTRACTS.md C6): one short, seeded case a
  day, the same for everyone. The day is the date in India (Asia/Kolkata,
  UTC+5:30 all year: India has no daylight saving), so it changes at
  midnight in India wherever the learner is. The page and the server use the
  same three functions.
*/
import { fnv1a } from './variants.ts'

const IST_MS = (5 * 60 + 30) * 60 * 1000

/** The day in India, YYYY-MM-DD, at a moment (ms since 1970). */
export function indiaDay(now: number): string {
  return new Date(now + IST_MS).toISOString().slice(0, 10)
}

/** The case for a day: one of the case ids (sorted), chosen by the day alone. */
export function dailyCaseOf(day: string, ids: readonly string[]): string | null {
  const sorted = [...ids].sort()
  return sorted.length ? sorted[fnv1a(`eng-daily:${day}`) % sorted.length]! : null
}

/** The seed of a day's case: everyone gets the same values that day. */
export const dailySeed = (day: string): string => `eng-daily:${day}`

/** A case's file (content/engineering/daily/<id>/case.json). */
export interface DailyCase {
  id: string
  version: number
  module: string
  /** the published lesson whose code files the case runs, and where "Learn why" goes */
  lesson: string
  params?: Record<string, { int: [number, number] } | { oneOf: (string | number)[] }>
  options: string[]
  /** an option, or "variant": worked out by the case's variants.ts (its `answer`) */
  answer: string
  minutes: number
}

/** The case as one question for the variant generator: its id is "answer", so its blocks are "answer.<option>". */
export const dailyQuestion = (c: DailyCase) => ({ id: 'answer', options: c.options, answer: c.answer })

/** A case's blocks as the generator reads a question's ("answer", "answer.<option>", "answer.<option>.why"). */
export function caseBlocks(c: DailyCase, blocks: Readonly<Record<string, string>>): Record<string, string> {
  const out: Record<string, string> = { answer: blocks.case ?? '' }
  for (const o of c.options) {
    out[`answer.${o}`] = blocks[o] ?? ''
    out[`answer.${o}.why`] = blocks[`${o}.why`] ?? ''
  }
  return out
}
