/*
  Nexora Motion, discrete: a law of lattices as the reader types it, such as
  x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z). Also + and *, | and &, and <= for ≤.
*/
import { join, le, meet, type Order } from './order.ts'

export type Term = string | { op: '∨' | '∧'; a: Term; b: Term }
export interface Law {
  left: Term
  sign: '=' | '≤'
  right: Term
  letters: string[]
}
export const termText = (t: Term, inside = false): string => (typeof t === 'string' ? t : ((s) => (inside ? `(${s})` : s))(`${termText(t.a, true)} ${t.op} ${termText(t.b, true)}`))
export const lawText = (l: Law) => `${termText(l.left)} ${l.sign} ${termText(l.right)}`

export function readLaw(text: string): Law {
  const t = text.replace(/<=/g, '≤').replace(/[+|]/g, '∨').replace(/[*&]/g, '∧').replace(/\s/g, '')
  let i = 0
  const letters = new Set<string>()
  const one = (): Term => {
    const c = t[i++]
    if (c === '(') {
      const x = some()
      if (t[i++] !== ')') throw new Error('A bracket is not closed.')
      return x
    }
    if (!/^[xyz]$/.test(c ?? '')) throw new Error(c ? `“${c}” stands where x, y, z or a bracket is needed.` : 'Something is missing at the end.')
    letters.add(c)
    return c
  }
  const some = (): Term => {
    let a = one()
    const op = t[i]
    while (t[i] === '∨' || t[i] === '∧') {
      if (t[i] !== op) throw new Error('Put brackets where ∨ and ∧ stand side by side.')
      i++
      a = { op: op as '∨' | '∧', a, b: one() }
    }
    return a
  }
  const left = some()
  const sign = t[i++]
  if (sign !== '=' && sign !== '≤') throw new Error('Write one = or ≤ between the two sides.')
  const right = some()
  if (i < t.length) throw new Error(`“${t[i]}” is not expected here.`)
  return { left, sign, right, letters: [...letters].sort() }
}

export type Values = Record<string, string>
export const value = (o: Order, t: Term, v: Values): string => (typeof t === 'string' ? v[t] : (t.op === '∨' ? join : meet)(o, value(o, t.a, v), value(o, t.b, v))!)
export const holds = (o: Order, l: Law, v: Values) => ((a, b) => (l.sign === '=' ? a === b : le(o, a, b)))(value(o, l.left, v), value(o, l.right, v))
export function choices(o: Order, letters: string[]): Values[] {
  return letters.reduce<Values[]>((all, x) => all.flatMap((v) => o.names.map((n) => ({ ...v, [x]: n }))), [{}])
}
/** The inner results in the order they are worked out. */
export const pieces = (t: Term): Exclude<Term, string>[] => (typeof t === 'string' ? [] : [...pieces(t.a), ...pieces(t.b), t])
