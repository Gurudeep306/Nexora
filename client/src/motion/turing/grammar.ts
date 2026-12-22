/*
  Nexora Motion, language classes: which type a grammar is, read from the
  shape of its rules alone. Capital letters are variables, everything else is
  a terminal, ε (or nothing) is the empty string.
*/
export interface GRule {
  left: string
  right: string
}
export type GType = 0 | 1 | 2 | 3
export interface RuleCheck {
  rule: GRule
  /** Pass or fail at the gates of types 3, 2, 1, 0, each with its reason. */
  gates: { type: GType; ok: boolean; why: string }[]
  type: GType
}

const isVar = (c: string) => c >= 'A' && c <= 'Z'
export const ruleText = (r: GRule) => `${r.left} → ${r.right || 'ε'}`

/** "S -> aSb | ab, A -> a": throws a sentence for the reader when it cannot be read. */
export function parseGrammar(text: string): GRule[] {
  const out: GRule[] = []
  for (const line of text.split(/[,;\n]/).map((s) => s.replace(/\s/g, '')).filter(Boolean)) {
    const parts = line.split(/->|→/)
    if (parts.length !== 2) throw new Error('Write each rule like S -> aSb, with commas between rules.')
    const [left, rights] = parts
    if (!left) throw new Error('A rule needs something on its left.')
    if (![...left].some(isVar)) throw new Error(`The left side ${left} needs a capital letter: a terminal is never replaced.`)
    for (const r of rights.split('|')) {
      const right = r === 'ε' ? '' : r
      if (!/^[A-Za-z0-9()+*#]*$/.test(left + right)) throw new Error('Use letters, digits, ( ) + * and #.')
      if (left.length > 5 || right.length > 8) throw new Error('Keep each side short: at most 5 symbols on the left and 8 on the right.')
      out.push({ left, right })
    }
  }
  if (!out.length) throw new Error('Write at least one rule.')
  if (out.length > 7) throw new Error('At most 7 rules.')
  return out
}

/** The letters that may stay: every symbol of the rules that is not a variable. */
export const terminals = (rules: GRule[]) => [...new Set(rules.flatMap((r) => [...r.left, ...r.right]))].filter((c) => !isVar(c)).sort()

/** right: at most one variable, at the end. left: at most one, at the front. */
function linear(right: string): 'both' | 'right' | 'left' | 'no' {
  const vars = [...right].filter(isVar).length
  if (!vars) return 'both'
  if (vars > 1) return 'no'
  const [first, last] = [isVar(right[0]), isVar(right[right.length - 1])]
  return first && last ? 'both' : last ? 'right' : first ? 'left' : 'no'
}

/** Checks every rule against the four gates, and the grammar as a whole. */
export function classify(rules: GRule[]): { checks: RuleCheck[]; type: GType; why: string } {
  const start = rules[0].left
  const startOnRight = rules.some((r) => r.right.includes(start))
  const checks = rules.map((rule): RuleCheck => {
    const single = rule.left.length === 1
    const lin = linear(rule.right)
    const emptyStart = rule.right === '' && rule.left === start && !startOnRight
    const gates: RuleCheck['gates'] = [
      { type: 3, ok: single && lin !== 'no', why: !single ? 'the left side is more than one variable' : lin === 'no' ? 'a variable sits in the middle, or there are two' : 'one variable on the left, and at most one on the right, at an end' },
      { type: 2, ok: single, why: single ? 'the left side is one variable' : 'the left side is more than one variable' },
      { type: 1, ok: rule.right.length >= rule.left.length || emptyStart, why: rule.right.length >= rule.left.length ? 'the right side is not shorter than the left' : emptyStart ? 'S → ε is allowed when S is on no right side' : 'the right side is shorter than the left' },
      { type: 0, ok: true, why: 'any rule is allowed' },
    ]
    return { rule, gates, type: gates.find((g) => g.ok)!.type }
  })
  let type = Math.min(...checks.map((c) => c.type)) as GType
  let why = ''
  const sides = new Set(rules.map((r) => linear(r.right)))
  if (type === 3 && sides.has('left') && sides.has('right')) {
    type = 2
    why = 'Some rules keep the variable at the right end and some at the left. Mixed like that, the grammar is only type 2.'
  }
  // A rule with one variable on the left may shrink in type 2, but not beside a rule that needs type 1.
  const shrinks = checks.find((c) => !c.gates[2].ok)
  if (type === 1 && shrinks) {
    type = 0
    why = `${ruleText(shrinks.rule)} makes the string shorter. A context-free grammar may do that, but type 1 may not, so the grammar is type 0.`
  }
  return { checks, type, why }
}
export const TYPE_NAME: Record<GType, string> = { 3: 'Regular', 2: 'Context-free', 1: 'Context-sensitive', 0: 'Unrestricted' }
