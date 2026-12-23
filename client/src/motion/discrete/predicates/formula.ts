/*
  Nexora Motion, discrete, chapter 2: first-order formulas. Read, run in a
  finite world, written back, and explained in a sentence. No drawing here, no
  eval. The same language as content/gate-notes/_checks/dm/predlib.py (the two
  are compared by tests/discrete-predicates.test.js), with numbers added.

    ∀x φ  forall x φ     ∃x φ  exists x φ     ∃!x φ      a quantifier reaches over the next piece only
    P(x)  R(x, y)  W     x = y  ≠  <  >  ≤  ≥            x | y  is “x divides y”
    ¬ ~   ∧ &   ∨ or     → ->   ↔ <->                    x + 1, y · z in terms
*/
export type Term = { t: 'name'; v: string } | { t: 'num'; n: number } | { t: 'op'; op: '+' | '−' | '·'; a: Term; b: Term }
export type Two = '∧' | '∨' | '→' | '↔'
export type Quant = '∀' | '∃' | '∃!'
export type Formula =
  | { k: 'pred'; name: string; args: Term[] }
  | { k: 'rel'; op: string; a: Term; b: Term }
  | { k: '¬'; a: Formula }
  | { k: Two; a: Formula; b: Formula }
  | { k: Quant; v: string; a: Formula }

export type El = string | number
export interface World {
  dom: El[]
  /** The tuples a predicate holds for, written "a" or "a,b"; for a predicate without arguments, "" when it is true. */
  is: Record<string, Set<string>>
}
export type Env = Record<string, El>
export const isQuant = (f: Formula): f is Extract<Formula, { v: string }> => f.k === '∀' || f.k === '∃' || f.k === '∃!'
export const isTwo = (f: Formula): f is { k: Two; a: Formula; b: Formula } => 'b' in f && f.k !== 'rel'

const LEVEL: Record<Two, number> = { '↔': 1, '→': 2, '∨': 3, '∧': 4 }
const TOKENS: [RegExp, string | null][] = [
  [/^(∀|forall\b|all\b)/i, '∀'],
  [/^(∃!)/, '∃!'],
  [/^(∃|exists\b|some\b)/i, '∃'],
  [/^(<->|<=>|↔|⇔|≡)/, '↔'],
  [/^(->|=>|→|⇒)/, '→'],
  [/^(\|\||∨|or\b|\\\/)/i, '∨'],
  [/^(&&?|∧|and\b|\/\\)/i, '∧'],
  [/^(!=|≠)/, '≠'],
  [/^(<=|≤)/, '≤'],
  [/^(>=|≥)/, '≥'],
  [/^(¬|~|!|not\b)/i, '¬'],
  [/^[*·]/, '·'],
  [/^[-−]/, '−'],
  [/^[<>=|+(),[\]]/, null],
  [/^\d+/, null],
  [/^[A-Z][A-Za-z]*/, null],
  [/^[a-z]\d?/, null],
]
function tokens(text: string): string[] {
  const out: string[] = []
  let s = text.trimStart()
  while (s) {
    const hit = TOKENS.map(([re, as]) => ({ m: re.exec(s)?.[0], as })).find((x) => x.m)
    if (!hit) throw new Error(`“${s[0]}” is not part of a formula. Use letters such as P(x), and ∀ ∃ ¬ ∧ ∨ →.`)
    out.push(hit.as ?? hit.m!.replace('[', '(').replace(']', ')'))
    s = s.slice(hit.m!.length).trimStart()
  }
  return out
}
const RELS = ['=', '≠', '<', '>', '≤', '≥', '|']

export function readFormula(text: string): Formula {
  const ts = tokens(text)
  if (!ts.length) throw new Error('Write a formula, such as ∀x (P(x) → Q(x)).')
  let i = 0
  const need = (t: string) => {
    if (ts[i] !== t) throw new Error(ts[i] === undefined ? `A “${t}” is missing at the end.` : `“${t}” was expected before “${ts[i]}”.`)
    i++
  }
  const isTerm = (t: string | undefined) => !!t && /^(\d+|[a-z]\d?)$/.test(t)
  function unit(): Term {
    const t = ts[i]
    if (!isTerm(t)) throw new Error(t === undefined ? 'The formula stops too early.' : `“${t}” stands where a variable or a number is needed.`)
    i++
    return /^\d/.test(t) ? { t: 'num', n: Number(t) } : { t: 'name', v: t }
  }
  function product(): Term {
    let a = unit()
    while (ts[i] === '·') {
      i++
      a = { t: 'op', op: '·', a, b: unit() }
    }
    return a
  }
  function term(): Term {
    let a = product()
    while (ts[i] === '+' || ts[i] === '−') {
      const op = ts[i++] as '+' | '−'
      a = { t: 'op', op, a, b: product() }
    }
    return a
  }
  function piece(): Formula {
    const t = ts[i]
    if (t === '(' && ['∀', '∃', '∃!'].includes(ts[i + 1]) && isTerm(ts[i + 2]) && ts[i + 3] === ')') {
      i += 4
      return { k: ts[i - 3] as Quant, v: ts[i - 2], a: piece() }
    }
    if (t === '∀' || t === '∃' || t === '∃!') {
      const v = ts[++i]
      if (!v || !/^[a-z]/.test(v)) throw new Error(`A variable must follow ${t}, as in ${t}x.`)
      i++
      return { k: t, v, a: piece() }
    }
    if (t === '¬') {
      i++
      return { k: '¬', a: piece() }
    }
    if (t === '(') {
      i++
      const f = whole(1)
      need(')')
      return f
    }
    if (t && /^[A-Z]/.test(t)) {
      i++
      const args: Term[] = []
      if (ts[i] === '(') {
        do {
          i++
          args.push(term())
        } while (ts[i] === ',')
        need(')')
      }
      return { k: 'pred', name: t, args }
    }
    const a = term()
    const op = ts[i]
    if (!RELS.includes(op)) throw new Error(op === undefined ? 'The formula stops too early.' : `“${op}” cannot follow a variable. Write P(x), or x = y.`)
    i++
    return { k: 'rel', op, a, b: term() }
  }
  function whole(level: number): Formula {
    let a = piece()
    for (;;) {
      const op = ts[i] as Two
      const l = LEVEL[op]
      if (!l || l < level) return a
      i++
      a = { k: op, a, b: whole(op === '→' ? l : l + 1) }
    }
  }
  const f = whole(1)
  if (i < ts.length) throw new Error(`“${ts[i]}” is one too many.`)
  return f
}

/* ------------------------------------------------------------------- write */

export const termText = (t: Term): string => (t.t === 'name' ? t.v : t.t === 'num' ? String(t.n) : `${termText(t.a)} ${t.op} ${termText(t.b)}`)
export function text(f: Formula): string {
  if (f.k === 'pred') return f.args.length ? `${f.name}(${f.args.map(termText).join(',')})` : f.name
  if (f.k === 'rel') return f.op === '|' ? `${termText(f.a)}|${termText(f.b)}` : `${termText(f.a)} ${f.op} ${termText(f.b)}`
  if (f.k === '¬') return `¬${tight(f.a)}`
  if (isQuant(f)) return `${f.k}${f.v} ${tight(f.a)}`
  return `${side(f, f.a, true)} ${f.k} ${side(f, f.b, false)}`
}
/** Written as the one piece a ¬ or a quantifier reaches over. */
const tight = (f: Formula) => (isTwo(f) || f.k === 'rel' ? `(${text(f)})` : text(f))
/** One side of a connective, with brackets unless the same ∧ or ∨ goes on. */
export const needsBrackets = (up: Formula, f: Formula, left: boolean) => isTwo(f) && !(f.k === up.k && (f.k === '∧' || f.k === '∨') && left)
const side = (up: Formula, f: Formula, left: boolean) => (needsBrackets(up, f, left) ? `(${text(f)})` : text(f))

/** The predicates of a formula and how many arguments each takes. */
export function predicates(f: Formula, out: Record<string, number> = {}): Record<string, number> {
  if (f.k === 'pred') {
    if (out[f.name] !== undefined && out[f.name] !== f.args.length) throw new Error(`${f.name} must take the same number of arguments everywhere.`)
    out[f.name] = f.args.length
  } else if (f.k !== 'rel') {
    predicates(f.a, out)
    if (isTwo(f)) predicates(f.b, out)
  }
  return out
}
const termNames = (t: Term): string[] => (t.t === 'name' ? [t.v] : t.t === 'num' ? [] : [...termNames(t.a), ...termNames(t.b)])
/** The names no quantifier has taken: free variables, and constants. */
export function free(f: Formula, bound: string[] = []): string[] {
  const names = f.k === 'pred' ? f.args.flatMap(termNames) : f.k === 'rel' ? [...termNames(f.a), ...termNames(f.b)] : isQuant(f) ? free(f.a, [...bound, f.v]) : [...free(f.a, bound), ...(isTwo(f) ? free(f.b, bound) : [])]
  return [...new Set(names.filter((n) => !bound.includes(n)))]
}
export const quantifiers = (f: Formula): number => (f.k === 'pred' || f.k === 'rel' ? 0 : (isQuant(f) ? 1 : 0) + quantifiers(f.a) + (isTwo(f) ? quantifiers(f.b) : 0))
export const usesRelations = (f: Formula): boolean => f.k === 'rel' || (f.k !== 'pred' && (usesRelations(f.a) || (isTwo(f) && usesRelations(f.b))))

/* --------------------------------------------------------------------- run */

function value(t: Term, e: Env): El {
  if (t.t === 'num') return t.n
  if (t.t === 'name') return e[t.v] ?? t.v
  const [a, b] = [Number(value(t.a, e)), Number(value(t.b, e))]
  return t.op === '+' ? a + b : t.op === '−' ? a - b : a * b
}
export function holds(f: Formula, w: World, e: Env = {}): boolean {
  switch (f.k) {
    case 'pred':
      return w.is[f.name]?.has(f.args.map((t) => value(t, e)).join(',')) ?? false
    case 'rel': {
      const [a, b] = [value(f.a, e), value(f.b, e)]
      if (f.op === '=') return a === b
      if (f.op === '≠') return a !== b
      const [x, y] = [Number(a), Number(b)]
      return f.op === '<' ? x < y : f.op === '>' ? x > y : f.op === '≤' ? x <= y : f.op === '≥' ? x >= y : x === 0 ? y === 0 : y % x === 0
    }
    case '¬':
      return !holds(f.a, w, e)
    case '∀':
      return w.dom.every((d) => holds(f.a, w, { ...e, [f.v]: d }))
    case '∃':
      return w.dom.some((d) => holds(f.a, w, { ...e, [f.v]: d }))
    case '∃!':
      return w.dom.filter((d) => holds(f.a, w, { ...e, [f.v]: d })).length === 1
    case '∧':
      return holds(f.a, w, e) && holds(f.b, w, e)
    case '∨':
      return holds(f.a, w, e) || holds(f.b, w, e)
    case '→':
      return !holds(f.a, w, e) || holds(f.b, w, e)
    case '↔':
      return holds(f.a, w, e) === holds(f.b, w, e)
  }
}

const putTerm = (t: Term, e: Env): Term => {
  if (t.t === 'num') return t
  if (t.t === 'op') return { ...t, a: putTerm(t.a, e), b: putTerm(t.b, e) }
  const v = e[t.v]
  return v === undefined ? t : typeof v === 'number' ? { t: 'num', n: v } : { t: 'name', v }
}
/** The formula with the values of its free variables written in. */
export function put(f: Formula, e: Env): Formula {
  if (f.k === 'pred') return { ...f, args: f.args.map((t) => putTerm(t, e)) }
  if (f.k === 'rel') return { ...f, a: putTerm(f.a, e), b: putTerm(f.b, e) }
  if (isQuant(f)) return { ...f, a: put(f.a, Object.fromEntries(Object.entries(e).filter(([k]) => k !== f.v))) }
  return isTwo(f) ? { ...f, a: put(f.a, e), b: put(f.b, e) } : { ...f, a: put(f.a, e) }
}

const lower = (s: string) => (/^(No|Every|Neither|Both) /.test(s) ? s[0].toLowerCase() + s.slice(1) : s)
/** Why a formula has its value, in one or two short sentences: the witness, the failure, or the side that decides. */
export function why(f: Formula, w: World, e: Env = {}): string {
  const ok = holds(f, w, e)
  const say = (g: Formula) => text(put(g, e))
  if (isQuant(f)) {
    const good = w.dom.filter((d) => holds(f.a, w, { ...e, [f.v]: d }))
    if (f.k === '∃!') return `${good.length ? `${f.v} = ${good.slice(0, 3).join(', ')} ${good.length === 1 ? 'works' : 'work'}` : `No ${f.v} works`}: ${good.length} in all.`
    if (f.k === '∃') return ok ? `${f.v} = ${good[0]} does it.` : `No ${f.v} works.`
    if (ok) return `Every ${f.v} passes.`
    // A run of ∀s fails at one choice of all its variables.
    const at: [string, El][] = []
    let g: Formula = f
    let to = e
    while (g.k === '∀') {
      const { v, a }: { v: string; a: Formula } = g
      const bad = w.dom.find((d) => !holds(a, w, { ...to, [v]: d }))!
      at.push([v, bad])
      to = { ...to, [v]: bad }
      g = a
    }
    return `${at.map(([v, d]) => `${v} = ${d}`).join(', ')} ${at.length > 1 ? 'fail' : 'fails'}: ${lower(why(g, w, to))}`
  }
  if (f.k === '→') {
    if (!holds(f.a, w, e)) return `${say(f.a)} is false, so nothing is asked.`
    return isQuant(f.b) ? why(f.b, w, e) : `${say(f.a)} is true and ${say(f.b)} is ${ok ? 'true too' : 'false'}.`
  }
  if (f.k === '∧' && !ok) {
    const bad = holds(f.a, w, e) ? f.b : f.a
    return isQuant(bad) ? why(bad, w, e) : `${say(bad)} is false.`
  }
  if (f.k === '∨' && !ok && (isQuant(f.a) || isQuant(f.b))) return `Neither side holds. ${why(f.a, w, e)} ${why(f.b, w, e)}`
  if (f.k === '∧' && ok) return isTwo(f.a) || isTwo(f.b) || quantifiers(f) ? 'Both sides hold.' : `${say(f.a)} and ${say(f.b)} are true.`
  if (f.k === '∨' && ok) return `${say(holds(f.a, w, e) ? f.a : f.b)} is true.`
  if (f.k === '¬' && isQuant(f.a)) return why(f.a, w, e)
  return `${say(f)} is ${ok ? 'true' : 'false'}.`
}
