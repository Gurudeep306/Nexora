/*
  Nexora Motion, pushdown: machines worked out from numbers a reader can set,
  each with the steps that build it and a reason for every move.
*/
import type { Move, Pda } from './pda.ts'

export interface PdaStep {
  title: string
  text: string
  /** States and moves (by index) that arrive in this step, and states that start accepting. */
  states?: string[]
  moves?: number[]
  accept?: string[]
}

/** 0ⁿ1ᵐ with least·n ≤ m ≤ most·n. */
export interface Range {
  kind: 'range'
  least: number
  most: number
}

const times = (k: number) => (k === 1 ? '' : String(k))
export const describeRange = (f: Range) => {
  const side = (k: number) => (k ? `${times(k)}n` : '0')
  return f.least === f.most ? `strings 0ⁿ1ᵐ with m = ${side(f.least)}` : `strings 0ⁿ1ᵐ with ${side(f.least)} ≤ m ≤ ${side(f.most)}`
}

const markers = (k: number) => (k === 0 ? 'nothing' : k === 1 ? 'one X' : `${['', '', 'two', 'three'][k]} X’s`)

export function makeRange(f: Range): { machine: Pda; steps: PdaStep[] } {
  const pushes = Array.from({ length: f.most - f.least + 1 }, (_, i) => f.least + i)
  const n = pushes.length
  const moves: Move[] = [...pushes.map((k): Move => ['0s', '0', '', '0s', 'X'.repeat(k)]), ['0s', '1', 'X', '1s', ''], ['1s', '1', 'X', '1s', ''], ['1s', '', 'Z', 'end', 'Z'], ['0s', '', 'Z', 'end', 'Z']]
  const machine: Pda = {
    alphabet: ['0', '1'],
    states: [
      { id: '0s', means: 'store what each 0 is worth' },
      { id: '1s', means: 'each 1 takes one X away' },
      { id: 'end', means: 'only Z is left' },
    ],
    start: '0s',
    bottom: 'Z',
    accept: ['end'],
    by: 'final',
    moves,
  }
  const steps: PdaStep[] = [
    { title: 'Ask what one 0 is worth', text: f.least === f.most ? `Every 0 must be paid for by exactly ${f.least} later 1s. Nothing has to be chosen.` : `One 0 may be paid for by ${pushes.slice(0, -1).join(', ')} or ${f.most} later 1s. The machine may choose again for every 0.`, states: ['0s'] },
    { title: n === 1 ? `Push ${markers(f.least)} per 0` : 'One push move for each choice', text: n === 1 ? `Read 0, look at nothing, push ${markers(f.least)}. An X means: a 1 is owed.` : `Each 0 pushes ${pushes.map(markers).join(' or ')}. An X means: a 1 is owed. Two moves for the same letter is the guess.`, moves: pushes.map((_, i) => i) },
    { title: 'The first 1 changes state', text: 'It pops one X and leaves the 0s. No move there reads a 0, so a 0 after a 1 has nowhere to go.', states: ['1s'], moves: [n] },
    { title: 'Every later 1 pops one X', text: 'If there are too many 1s, no X is left to pop and the branch is stuck.', moves: [n + 1] },
    { title: 'Accept when only Z is left', text: 'Z on top means every X was paid for. Too few 1s leave an X on top, and this move cannot fire.', states: ['end'], moves: [n + 2], accept: ['end'] },
    { title: 'Do not forget n = 0', text: `The empty string has no 1 to change the state. This move accepts it${f.least === 0 ? ', and also strings whose 0s pushed nothing' : ''}.`, moves: [n + 3] },
  ]
  return { machine, steps }
}

/* ── Counting: how many shapes aⁿbᵐ of one length are accepted ─────────── */

export type CountRule = 'fewer' | 'at-most' | 'between'
export const COUNT_RULES: Record<CountRule, { name: string; says: string }> = {
  fewer: { name: 'm < n', says: 'fewer b’s than a’s' },
  'at-most': { name: 'm ≤ n', says: 'at most as many b’s as a’s' },
  between: { name: 'n ≤ m ≤ 2n', says: 'between n and 2n b’s' },
}

/** A machine for aⁿbᵐ under each rule. */
export function counter(rule: CountRule): Pda {
  const states = [{ id: 'as' }, { id: 'bs' }, { id: 'end' }]
  const base = { alphabet: ['a', 'b'], states, start: 'as', bottom: 'Z', by: 'final' as const }
  const go: Move[] = [['as', '', '', 'bs', ''], ['bs', 'b', 'X', 'bs', '']]
  if (rule === 'between') return { ...base, accept: ['end'], moves: [['as', 'a', '', 'as', 'X'], ['as', 'a', '', 'as', 'XX'], ...go, ['bs', '', 'Z', 'end', 'Z']] }
  if (rule === 'at-most') return { ...base, accept: ['bs'], moves: [['as', 'a', '', 'as', 'X'], ...go] }
  return { ...base, accept: ['end'], moves: [['as', 'a', '', 'as', 'X'], ...go, ['bs', '', 'X', 'end', 'X']] }
}
