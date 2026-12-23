/*
  Nexora Motion, grammars: what is right and wrong about a grammar the reader
  wrote. No program can decide in general whether two grammars make the same
  language, so this compares every string up to a length and says so.
*/
import { ambiguous, cnfProblem, cycle, difference, parseGrammar, ruleText, terminals, type Grammar } from './grammar.ts'
import { grammarOf, LIMITS, small, type GrammarSpec } from './spec.ts'

export type Verdict =
  | { kind: 'unread'; say: string }
  | { kind: 'wrong'; word: string; makes: boolean }
  | { kind: 'form'; rule: string }
  | { kind: 'trees'; word: string }
  | { kind: 'cycle'; variable: string }
  | { kind: 'right'; upto: number }

export function checkGrammar(spec: GrammarSpec, text: string): { verdict: Verdict; grammar?: Grammar } {
  const goal = grammarOf(spec)
  let mine: Grammar
  try {
    mine = small(parseGrammar(text.split(/[\n;]/)))
  } catch (e) {
    return { verdict: { kind: 'unread', say: (e as Error).message } }
  }
  const letters = terminals(goal)
  const odd = terminals(mine).find((t) => !letters.includes(t))
  if (odd) return { verdict: { kind: 'unread', say: `${odd} is not in the alphabet. Use ${letters.join(' and ')}.` } }
  const d = difference(mine, goal, LIMITS.check)
  if (d) return { verdict: { kind: 'wrong', word: d.word, makes: d.first }, grammar: mine }
  if (spec.also === 'cnf') {
    const r = cnfProblem(mine)
    if (r) return { verdict: { kind: 'form', rule: ruleText(r) }, grammar: mine }
  }
  if (spec.also === 'one-tree') {
    const v = cycle(mine)
    if (v) return { verdict: { kind: 'cycle', variable: v }, grammar: mine }
    const w = ambiguous(mine, LIMITS.check)
    if (w) return { verdict: { kind: 'trees', word: w.join('') }, grammar: mine }
  }
  return { verdict: { kind: 'right', upto: LIMITS.check }, grammar: mine }
}
