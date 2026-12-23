/*
  Nexora Motion, language classes: the smallest class that is certain to hold
  the result of an operation. The closure table itself is written by
  content/gate-notes/_checks/toc/_closure.py (closureTable.ts), so a figure can
  never disagree with the answer keys.
*/
import { CLOSURE } from './closureTable.ts'

export const CLASSES = ['REG', 'DCFL', 'CFL', 'CSL', 'REC', 'RE'] as const
export type Cls = (typeof CLASSES)[number]
export const CLASS_NAME: Record<Cls | 'ALL', string> = { REG: 'Regular', DCFL: 'Deterministic CFL', CFL: 'Context-free', CSL: 'Context-sensitive', REC: 'Recursive', RE: 'Recursively enumerable', ALL: 'Not even RE' }
export type Op = 'union' | 'intersection' | 'difference' | 'concatenation'
export const OP_SIGN: Record<Op, string> = { union: '∪', intersection: '∩', difference: '−', concatenation: '·' }

export const rankOf = (c: Cls) => CLASSES.indexOf(c)
export const closed = (c: Cls, op: string) => CLOSURE[c][op][0]
export const reason = (c: Cls, op: string) => CLOSURE[c][op][1]

export interface Climb {
  /** Classes tried from the larger operand upwards, with the verdict of each. */
  tried: { cls: Cls; ok: boolean; why: string }[]
  /** Where the result is certain to be; null when not even RE is certain. */
  to: Cls | null
}

function climbFrom(from: Cls, op: string): Climb {
  const tried: Climb['tried'] = []
  for (const cls of CLASSES.slice(rankOf(from))) {
    const ok = closed(cls, op)
    tried.push({ cls, ok, why: reason(cls, op) })
    if (ok) return { tried, to: cls }
  }
  return { tried, to: null }
}

export const complement = (a: Cls) => climbFrom(a, 'complement')

export function combine(op: Op, a: Cls, b: Cls): Climb {
  const top = rankOf(a) >= rankOf(b) ? a : b
  const one = (cls: Cls, why: string): Climb => ({ tried: [{ cls, ok: true, why }], to: cls })
  if (op === 'intersection' && (a === 'REG' || b === 'REG')) return one(top, reason(top, 'with_regular'))
  if (op === 'union' && (a === 'REG' || b === 'REG') && top === 'DCFL') return one('DCFL', 'one side is regular: run its DFA beside the stack machine')
  if (op === 'difference') {
    if (b === 'REG') return one(a, 'A − B is A ∩ B̄, and B̄ is regular')
    const c = complement(b)
    if (!c.to) return { tried: [{ cls: 'RE', ok: false, why: 'A − B is A ∩ B̄, and B̄ may not be RE' }], to: null }
    return combine('intersection', a, c.to)
  }
  return climbFrom(top, op)
}
