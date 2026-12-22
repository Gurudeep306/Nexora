/*
 * Draft shapes for this stop, used until the shared lesson format is on a
 * branch (docs/languages/PLAN.md §5 and §8). Everything one language says
 * lives in in/<language>.ts; the words all languages share live in plan.ts.
 */

/** [text, what it does]; text without a job is just drawn. Joined, they are the line. */
export type Part = [text: string, says?: string]

/**
 * One row of the language switch. Two languages with the same `means` and
 * text read "Same", the same `means` and other text "New words", the same
 * text and another `means` "Trap", and a missing text "Not here".
 */
export type Piece = { text: string | null; means: string; note?: string }

export interface Lab {
  code: string
  out: string
}
export interface Break {
  code: string
  /** What the mistake does: refused, accepted with a warning, stopped while running, or a wrong answer. */
  kind: 'compile' | 'warning' | 'run' | 'wrong'
  /** Words of the real message (or the real output for `wrong`). */
  shows: string
  why: string
  fixed: string
  out: string
}
export interface Arrange {
  before: string
  lines: string[]
  after: string
  /** The line with a gap, the right text and the other choices. */
  blank: { line: number; answer: string; others: string[] }
}
export interface Make {
  starter: string
  solution: string
}
export interface InLanguage {
  viz: Record<'call' | 'args' | 'stack' | 'overload' | 'defaults', string>
  syntax: Record<'define' | 'params' | 'stack' | 'overloading' | 'defaults', Part[]>
  bridge: Record<'define' | 'params' | 'overloading' | 'defaults', Record<string, Piece>>
  labs: Record<'define' | 'params' | 'stack' | 'overloading' | 'defaults', Lab>
  breaks: Record<'define' | 'params' | 'overloading' | 'defaults', Break>
  arrange: Arrange
  makes: Record<'cube' | 'order' | 'total', Make>
}
