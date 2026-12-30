/* The eight worlds of p, q and r as corners, numbered from TTT to FFF, and what is read off them. */
import { holds, type Clause } from './clauses.ts'

const NAMES = ['p', 'q', 'r'] as const
export const CORNERS = Array.from({ length: 8 }, (_, i) => ({ p: !(i & 4), q: !(i & 2), r: !(i & 1) }))
/** The corners where a clause is false. */
export const forbidden = (c: Clause) => CORNERS.flatMap((e, i) => (holds(c, e) ? [] : [i]))
/** The full normal forms of a function given by its eight values. */
export const forms = (ones: string) => ({
  dnf: CORNERS.flatMap((e, i) => (ones[i] === '1' ? [NAMES.map((n) => (e[n] ? n : `¬${n}`)).join(' ∧ ')] : [])),
  cnf: CORNERS.flatMap((e, i) => (ones[i] === '1' ? [] : [NAMES.map((n) => (e[n] ? `¬${n}` : n)).join(' ∨ ')])),
})
