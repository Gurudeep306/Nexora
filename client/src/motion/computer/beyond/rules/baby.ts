/*
  Computer Organisation, beyond: the Manchester Baby of 1948, the first machine that ran a program out of its own
  memory. 32 words of 32 bits, one accumulator, seven instructions. No drawing here. The machine is exact, so the
  reader watches the real first program (Kilburn's highest factor, Tootill's copy of 18 July 1948) find a real answer.

  Two things surprise: numbers are only ever loaded negated, and the counter moves on BEFORE the fetch, so a jump
  names the line before the one it wants.
*/
export const WORDS = 32
/** One instruction took about this long (Manchester University, computer50.org). */
export const INSTRUCTION_MS = 1.2

export type Op = 'JMP' | 'JRP' | 'LDN' | 'STO' | 'SUB' | 'CMP' | 'STP'
const CODE: Op[] = ['JMP', 'JRP', 'LDN', 'STO', 'SUB', 'SUB', 'CMP', 'STP']

/** What the instruction does, in one line; `S` is the word it names. */
export const MEANING: Record<Op, string> = {
  JMP: 'Go on after the line whose number stands in S',
  JRP: 'Move the counter by the number in S',
  LDN: 'Accumulator = minus S',
  STO: 'S = accumulator',
  SUB: 'Accumulator = accumulator minus S',
  CMP: 'Skip one line if the accumulator is negative',
  STP: 'Stop',
}

/** Bits 0 to 12 name a word, bits 13 to 15 the operation; the other 16 were not used. */
export const encode = (op: Op, line = 0) => (CODE.indexOf(op) << 13) | (line & 0x1fff)
export const decode = (word: number): { op: Op; line: number } => ({ op: CODE[(word >>> 13) & 7], line: word & (WORDS - 1) })

export interface Baby {
  store: Int32Array
  acc: number
  /** The line that was fetched last. */
  ci: number
  stopped: boolean
  count: number
}
export interface Move {
  /** The line it was fetched from, and the word that stood there. */
  at: number
  op: Op
  line: number
  acc: number
  /** The word that was written, if one was. */
  wrote?: number
  /** The counter was changed by more than the usual one. */
  jumped: boolean
}

export function baby(words: Record<number, number>): Baby {
  const store = new Int32Array(WORDS)
  for (const [line, word] of Object.entries(words)) store[Number(line)] = word
  return { store, acc: 0, ci: 0, stopped: false, count: 0 }
}

/** Runs one instruction in place and says what it did. */
export function step(m: Baby): Move {
  if (m.stopped) throw new Error('The machine has stopped.')
  m.ci = (m.ci + 1) & (WORDS - 1)
  const at = m.ci
  const { op, line } = decode(m.store[at])
  const s = m.store[line]
  let wrote: number | undefined
  if (op === 'JMP') m.ci = s & (WORDS - 1)
  else if (op === 'JRP') m.ci = (m.ci + s) & (WORDS - 1)
  else if (op === 'LDN') m.acc = -s | 0
  else if (op === 'STO') m.store[(wrote = line)] = m.acc
  else if (op === 'SUB') m.acc = (m.acc - s) | 0
  else if (op === 'CMP') m.ci = m.acc < 0 ? (m.ci + 1) & (WORDS - 1) : m.ci
  else m.stopped = true
  m.count++
  return { at, op, line, acc: m.acc, wrote, jumped: m.ci !== at }
}

export function run(m: Baby, most = 5_000_000): Baby {
  while (!m.stopped && m.count < most) step(m)
  return m
}

/** The program as it stood in the store: line, operation, operand, and what the line is for. */
export const HIGHEST_FACTOR: [line: number, op: Op, operand: number, why: string][] = [
  [1, 'LDN', 24, 'Fetch the first divisor to try, negated'],
  [2, 'STO', 26, 'Keep the negated divisor'],
  [3, 'LDN', 26, 'Negate it again: now it is positive'],
  [4, 'STO', 27, 'Keep the divisor'],
  [5, 'LDN', 23, 'Fetch the number'],
  [6, 'SUB', 27, 'Take the divisor away once'],
  [7, 'CMP', 0, 'Below zero? Then skip the next line'],
  [8, 'JRP', 20, 'Not yet: go back and take it away again'],
  [9, 'SUB', 26, 'One too many: add it back, the remainder is left'],
  [10, 'STO', 25, 'Keep the remainder'],
  [11, 'LDN', 25, 'Negate the remainder'],
  [12, 'CMP', 0, 'Below zero? Then there was a remainder: skip'],
  [13, 'STP', 0, 'No remainder: the divisor is a factor. Stop'],
  [14, 'LDN', 26, 'Fetch the divisor'],
  [15, 'SUB', 21, 'Make it one smaller'],
  [16, 'STO', 27, 'Keep the new divisor'],
  [17, 'LDN', 27, 'Negate it'],
  [18, 'STO', 26, 'Keep that too'],
  [19, 'JMP', 22, 'Start again from line 5'],
]
/** The words of the first program for the number `a`, trying `from` first (one less than `a` when left out). */
export function highestFactor(a: number, from = a - 1): Record<number, number> {
  if (!Number.isInteger(a) || a < 2 || from < 1) throw new Error('Give a whole number of 2 or more.')
  const words: Record<number, number> = { 20: -3, 21: 1, 22: 4, 23: -a, 24: from }
  for (const [line, op, operand] of HIGHEST_FACTOR) words[line] = encode(op, operand)
  return words
}
/** Where the answer stands when it stops. */
export const ANSWER = 27
