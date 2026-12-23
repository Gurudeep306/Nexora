/*
  Nexora Motion, discrete: a small language for “x R y when …”, so that the
  reader's own rule fills the matrix. Read here, never run as code.

    x + y is even            x divides y              |x - y| <= 2
    x != y and gcd(x, y) > 1        x * y is a square        x - y is a multiple of 3
    a <= c or b <= d         (for ordered pairs: x is (a, b) and y is (c, d))
    not share(x, y)          len(x) = len(y)          (for words)
*/
type Val = number | string | boolean
type Env = Record<string, Val>
type Expr = (e: Env) => Val

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const mod = (a: number, b: number) => ((a % b) + Math.abs(b)) % Math.abs(b)
const TOKEN = /\s*(\d+|[a-z]+|<=|>=|!=|==|[≤≥≠∧∨¬·×−]|[-+*%<>=|(),])/iy
const SAME: Record<string, string> = { '≤': '<=', '≥': '>=', '≠': '!=', '==': '=', '∧': 'and', '∨': 'or', '¬': 'not', '·': '*', '×': '*', '−': '-', mod: '%' }
const HELP = 'Write a rule such as x + y is even, or x divides y.'

function tokens(text: string): string[] {
  const out: string[] = []
  TOKEN.lastIndex = 0
  const t = text.trim()
  while (TOKEN.lastIndex < t.length) {
    const from = TOKEN.lastIndex
    const m = TOKEN.exec(t)
    if (!m) throw new Error(`“${t.slice(from).trim()[0]}” is not understood here. ${HELP}`)
    out.push(SAME[m[1].toLowerCase()] ?? m[1].toLowerCase())
  }
  return out
}

/** Reads a rule over the given variables; the answer tells for one pair whether it is related. */
export function readRule(text: string, vars: string[]): (e: Env) => boolean {
  const t = tokens(text)
  let i = 0
  const eat = (s: string) => (t[i] === s ? (i++, true) : false)
  const need = (s: string) => {
    if (!eat(s)) throw new Error(`“${s}” is missing${t[i] ? ` before “${t[i]}”` : ' at the end'}. ${HELP}`)
  }
  const n = (f: Expr): ((e: Env) => number) => (e) => {
    const v = f(e)
    if (typeof v !== 'number') throw new Error(`Only numbers can be added, multiplied or divided. ${HELP}`)
    return v
  }
  const truth = (f: Expr): ((e: Env) => boolean) => (e) => {
    const v = f(e)
    if (typeof v !== 'boolean') throw new Error(`The rule must say something that is true or false. ${HELP}`)
    return v
  }
  const any = (): Expr => {
    let a = both()
    while (eat('or')) {
      const [p, q] = [truth(a), truth(both())]
      a = (e) => p(e) || q(e)
    }
    return a
  }
  const both = (): Expr => {
    let a = not()
    while (eat('and')) {
      const [p, q] = [truth(a), truth(not())]
      a = (e) => p(e) && q(e)
    }
    return a
  }
  const not = (): Expr => {
    if (!eat('not')) return compare()
    const p = truth(not())
    return (e) => !p(e)
  }
  const compare = (): Expr => {
    const a = sum()
    if (eat('divides')) {
      const [p, q] = [n(a), n(sum())]
      return (e) => (p(e) === 0 ? q(e) === 0 : mod(q(e), p(e)) === 0)
    }
    if (eat('is')) {
      const no = eat('not')
      const p = n(a)
      let f: (e: Env) => boolean
      if (eat('even')) f = (e) => mod(p(e), 2) === 0
      else if (eat('odd')) f = (e) => mod(p(e), 2) === 1
      else {
        eat('a')
        if (eat('square')) f = (e) => Number.isInteger(Math.sqrt(p(e)))
        else {
          need('multiple')
          need('of')
          const q = n(sum())
          f = (e) => (q(e) === 0 ? p(e) === 0 : mod(p(e), q(e)) === 0)
        }
      }
      return no ? (e) => !f(e) : f
    }
    const op = t[i]
    if (op === '=' || op === '!=') {
      i++
      const b = sum()
      return op === '=' ? (e) => a(e) === b(e) : (e) => a(e) !== b(e)
    }
    if (op && ['<', '>', '<=', '>='].includes(op)) {
      i++
      const [p, q] = [n(a), n(sum())]
      return op === '<' ? (e) => p(e) < q(e) : op === '>' ? (e) => p(e) > q(e) : op === '<=' ? (e) => p(e) <= q(e) : (e) => p(e) >= q(e)
    }
    return a
  }
  const sum = (): Expr => {
    let a = product()
    while (t[i] === '+' || t[i] === '-') {
      const plus = t[i++] === '+'
      const [p, q] = [n(a), n(product())]
      a = plus ? (e) => p(e) + q(e) : (e) => p(e) - q(e)
    }
    return a
  }
  const product = (): Expr => {
    let a = atom()
    while (t[i] === '*' || t[i] === '%') {
      const times = t[i++] === '*'
      const [p, q] = [n(a), n(atom())]
      a = times ? (e) => p(e) * q(e) : (e) => (q(e) ? mod(p(e), q(e)) : NaN)
    }
    return a
  }
  const word = (v: Val) => (v === '∅' ? '' : String(v))
  const atom = (): Expr => {
    const w = t[i++]
    if (w === undefined) throw new Error(`The rule stops too early. ${HELP}`)
    if (/^\d+$/.test(w)) return () => Number(w)
    if (w === '-') {
      const p = n(atom())
      return (e) => -p(e)
    }
    if (w === '|') {
      const p = n(sum())
      need('|')
      return (e) => Math.abs(p(e))
    }
    if (w === '(') {
      const a = any()
      need(')')
      return a
    }
    if (vars.includes(w)) return (e) => e[w]
    if (w === 'gcd' || w === 'share' || w === 'inside') {
      need('(')
      const a = sum()
      need(',')
      const b = sum()
      need(')')
      if (w === 'gcd') {
        const [p, q] = [n(a), n(b)]
        return (e) => gcd(p(e), q(e))
      }
      return w === 'share' ? (e) => [...word(a(e))].some((c) => word(b(e)).includes(c)) : (e) => [...word(a(e))].every((c) => word(b(e)).includes(c))
    }
    if (w === 'len') {
      need('(')
      const a = sum()
      need(')')
      return (e) => word(a(e)).length
    }
    throw new Error(`“${w}” is not understood here. ${HELP}`)
  }
  if (!t.length) throw new Error(HELP)
  const f = truth(any())
  if (i < t.length) throw new Error(`“${t[i]}” is not understood here. ${HELP}`)
  return f
}

/** The elements a reader types: numbers, two-digit pairs, or words. */
export function readSet(text: string, most = 6): string[] {
  const s = [...new Set(text.split(/[\s,]+/).filter(Boolean).map((x) => x.replace('−', '-')))]
  if (s.length < 2 || s.length > most) throw new Error(`Write 2 to ${most} different elements.`)
  const bad = s.find((x) => !/^(-?\d|\d\d|[a-z]{1,2}|∅)$/i.test(x))
  if (bad) throw new Error(`“${bad}” is too long for this figure. Use at most two characters.`)
  return s
}
export type Domain = 'numbers' | 'pairs' | 'words'
/** The rule as a test on two elements of the set. */
export function ruleOn(rule: string, set: string[], domain: Domain = 'numbers'): (a: string, b: string) => boolean {
  if (domain === 'pairs') {
    if (set.some((x) => !/^\d\d$/.test(x))) throw new Error('Write each pair as two digits: 32 for (3, 2).')
    const f = readRule(rule, ['a', 'b', 'c', 'd'])
    return (x, y) => f({ a: +x[0], b: +x[1], c: +y[0], d: +y[1] })
  }
  if (domain === 'numbers' && set.some((x) => !/^-?\d+$/.test(x))) throw new Error('Write whole numbers, such as 1 2 3 4.')
  const f = readRule(rule, ['x', 'y'])
  return domain === 'numbers' ? (x, y) => f({ x: +x, y: +y }) : (x, y) => f({ x, y })
}
export const tidy = (rule: string) => rule.trim().replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/!=/g, '≠').replace(/\s+/g, ' ')
