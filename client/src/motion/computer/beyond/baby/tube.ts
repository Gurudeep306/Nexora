/* The Baby's store as its screen showed it: 32 lines of 32 dots, the lowest bit at the left. No React here. */
import { decode, highestFactor, HIGHEST_FACTOR, MEANING, WORDS, type Op } from '../rules/baby.ts'

export const LAST = 27
export const NAMES: Record<number, string> = { 20: 'the number −3', 21: 'the number 1', 22: 'the number 4', 23: 'minus your number', 24: 'the first divisor', 25: 'the remainder', 26: 'minus the divisor', 27: 'the divisor' }
export const bitOf = (word: number, bit: number) => (word >>> bit) & 1
export const flipped = (word: number, bit: number) => (word ^ (1 << bit)) | 0

/** What stands on a line, in words. `code`: it is one of the program's lines. */
export function reads(line: number, word: number, start: Record<number, number>): { short: string; long: string; code: boolean; broken: boolean } {
  const own = HIGHEST_FACTOR.find(([l]) => l === line)
  if (!own) return { short: NAMES[line] ? String(word) : word ? String(word) : '', long: NAMES[line] ?? 'not used', code: false, broken: line >= 20 && line <= 23 && word !== start[line] }
  const { op, line: s } = decode(word)
  const broken = word !== start[line]
  return { short: `${op} ${needsLine(op) ? s : ''}`.trim(), long: broken ? MEANING[op].replace(/\bS\b/, `word ${s}`) : own[3], code: true, broken }
}
const needsLine = (op: Op) => op !== 'CMP' && op !== 'STP'

export const startWords = (a: number) => highestFactor(a)
export const LINES = Array.from({ length: WORDS }, (_, i) => i)
