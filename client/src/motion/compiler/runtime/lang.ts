/*
  Nexora Motion, compiler: the small language of chapters 9 and 10. It is C with
  procedures inside procedures, so one language shows C and Pascal questions:

    int x = 2;
    void show() { print(x); }
    void main() { show(); }

  Declarations (int, array, static), = += -= ++ --, if, while, return, print and
  calls; new(5), *p and &x for the heap and pointers. `&x` in a parameter list is
  always by reference. This file only reads
  the text; run.ts runs it. No React and no drawing here.
*/

export type Expr =
  | { k: 'num'; v: number }
  | { k: 'name'; name: string }
  | { k: 'at'; name: string; index: Expr }
  | { k: 'call'; name: string; args: Expr[] }
  /** new(5): a cell on the heap that holds 5; the value is where it is. */
  | { k: 'new'; e: Expr }
  /** *p: the cell that p leads to. */
  | { k: 'deref'; e: Expr }
  /** &x: where x is. */
  | { k: 'addr'; e: Expr }
  | { k: 'neg'; e: Expr }
  | { k: 'not'; e: Expr }
  | { k: 'bin'; op: string; a: Expr; b: Expr }

export interface Param {
  name: string
  /** Written with &: by reference whatever the figure's rule is. */
  ref: boolean
}
export interface Fn {
  name: string
  params: Param[]
  body: Stmt[]
  line: number
  /** Nesting depth: 1 for a procedure of the outermost level. */
  depth: number
  /** The procedure whose text holds this one ('' at the outermost level). */
  inside: string
}
export type Stmt = { line: number } & (
  | { k: 'let'; name: string; size?: Expr; init?: Expr; list?: Expr[]; fixed?: boolean }
  | { k: 'set'; to: Expr & { k: 'name' | 'at' | 'deref' }; e: Expr }
  | { k: 'call'; e: Expr & { k: 'call' } }
  | { k: 'print'; args: Expr[] }
  | { k: 'if'; c: Expr; then: Stmt[]; other: Stmt[] }
  | { k: 'while'; c: Expr; body: Stmt[] }
  | { k: 'return'; e?: Expr }
  | { k: 'block'; body: Stmt[] }
  | { k: 'fn'; fn: Fn }
)
export interface Program {
  lines: string[]
  body: Stmt[]
  /** Every procedure, in the order of the text. */
  fns: Fn[]
}

const TYPES = new Set(['int', 'void', 'real', 'float', 'fn'])
const WORDS = new Set([...TYPES, 'static', 'if', 'else', 'while', 'return', 'print', 'new'])
const TOKEN = /\s*(?:(\d+)|([A-Za-z_]\w*)|(\+\+|--|\+=|-=|<=|>=|==|!=|&&|\|\||[-+*/%<>=!(){}[\],;&]))/y

interface Tok {
  t: string
  kind: 'num' | 'word' | 'op' | 'end'
  line: number
}

function tokens(lines: string[]): Tok[] {
  const out: Tok[] = []
  lines.forEach((raw, i) => {
    const s = raw.replace(/\/\/.*$/, '').trimEnd()
    TOKEN.lastIndex = 0
    while (TOKEN.lastIndex < s.length) {
      const from = TOKEN.lastIndex
      const m = TOKEN.exec(s)
      if (!m) throw new Error(`Line ${i + 1}: ${s.slice(from).trim()[0]} is not part of this small language.`)
      out.push({ t: m[1] ?? m[2] ?? m[3], kind: m[1] ? 'num' : m[2] ? 'word' : 'op', line: i + 1 })
    }
  })
  out.push({ t: 'the end', kind: 'end', line: lines.length })
  return out
}

const LEVELS = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']]

/** Reads a program. A mistake throws a plain sentence that names the line. */
export function readProgram(lines: string[]): Program {
  const toks = tokens(lines)
  const fns: Fn[] = []
  let at = 0
  const peek = (k = 0) => toks[Math.min(at + k, toks.length - 1)]
  const is = (t: string, k = 0) => peek(k).t === t && peek(k).kind !== 'end'
  const eat = (t: string) => {
    if (!is(t)) throw new Error(`Line ${peek().line}: expected ${t} but found ${peek().t}.`)
    return toks[at++]
  }
  const name = () => {
    const t = peek()
    if (t.kind !== 'word' || WORDS.has(t.t)) throw new Error(`Line ${t.line}: expected a name but found ${t.t}.`)
    at++
    return t.t
  }
  const typed = (k = 0) => peek(k).kind === 'word' && TYPES.has(peek(k).t)

  const list = (close: string): Expr[] => {
    const out: Expr[] = []
    while (!is(close)) {
      if (out.length) eat(',')
      out.push(expr())
    }
    eat(close)
    return out
  }
  const atom = (): Expr => {
    const t = peek()
    if (t.kind === 'num') {
      at++
      return { k: 'num', v: Number(t.t) }
    }
    if (is('(')) {
      at++
      const e = expr()
      eat(')')
      return e
    }
    if (is('-') || is('!')) {
      at++
      return { k: t.t === '-' ? 'neg' : 'not', e: atom() }
    }
    if (is('*') || is('&')) {
      at++
      return { k: t.t === '*' ? 'deref' : 'addr', e: atom() }
    }
    if (is('new')) {
      at++
      eat('(')
      const e = expr()
      eat(')')
      return { k: 'new', e }
    }
    const n = name()
    if (is('(')) {
      at++
      return { k: 'call', name: n, args: list(')') }
    }
    if (is('[')) {
      at++
      const index = expr()
      eat(']')
      return { k: 'at', name: n, index }
    }
    return { k: 'name', name: n }
  }
  const expr = (level = 0): Expr => {
    if (level === LEVELS.length) return atom()
    let a = expr(level + 1)
    while (peek().kind === 'op' && LEVELS[level].includes(peek().t)) {
      const op = toks[at++].t
      a = { k: 'bin', op, a, b: expr(level + 1) }
    }
    return a
  }

  const block = (inside: string, depth: number): Stmt[] => {
    eat('{')
    const out: Stmt[] = []
    while (!is('}')) {
      if (peek().kind === 'end') throw new Error('A { has no matching }.')
      out.push(...stmt(inside, depth))
    }
    eat('}')
    return out
  }
  const body = (inside: string, depth: number) => (is('{') ? block(inside, depth) : stmt(inside, depth))

  function stmt(inside: string, depth: number): Stmt[] {
    const { line } = peek()
    if (is(';')) {
      at++
      return []
    }
    if (is('{')) return [{ k: 'block', body: block(inside, depth), line }]
    const fixed = is('static')
    if (fixed) at++
    if (typed()) {
      const star = is('*', 1) ? 1 : 0
      if (!fixed && peek(1 + star).kind === 'word' && is('(', 2 + star)) return [{ k: 'fn', fn: fn(inside, depth), line }]
      at++
      const out: Stmt[] = []
      do {
        // int *p: a pointer. The star is for the reader; any variable can hold an address.
        if (is('*')) at++
        const n = name()
        let size: Expr | undefined, init: Expr | undefined, items: Expr[] | undefined
        if (is('[')) {
          at++
          size = expr()
          eat(']')
        }
        if (is('=')) {
          at++
          if (is('{')) {
            at++
            items = list('}')
          } else init = expr()
        }
        out.push({ k: 'let', name: n, size, init, list: items, fixed, line })
      } while (is(',') && ++at)
      eat(';')
      return out
    }
    if (is('if')) {
      at++
      eat('(')
      const c = expr()
      eat(')')
      const then = body(inside, depth)
      let other: Stmt[] = []
      if (is('else')) {
        at++
        other = body(inside, depth)
      }
      return [{ k: 'if', c, then, other, line }]
    }
    if (is('while')) {
      at++
      eat('(')
      const c = expr()
      eat(')')
      return [{ k: 'while', c, body: body(inside, depth), line }]
    }
    if (is('return')) {
      at++
      const e = is(';') ? undefined : expr()
      eat(';')
      return [{ k: 'return', e, line }]
    }
    if (is('print')) {
      at++
      eat('(')
      const args = list(')')
      eat(';')
      return [{ k: 'print', args, line }]
    }
    const e = atom()
    if (e.k === 'call') {
      eat(';')
      return [{ k: 'call', e, line }]
    }
    if (e.k !== 'name' && e.k !== 'at' && e.k !== 'deref') throw new Error(`Line ${line}: this is not a statement.`)
    let value: Expr
    if (is('=')) {
      at++
      value = expr()
    } else if (is('+=') || is('-=')) {
      const op = toks[at++].t[0]
      value = { k: 'bin', op, a: e, b: expr() }
    } else if (is('++') || is('--')) {
      value = { k: 'bin', op: toks[at++].t[0], a: e, b: { k: 'num', v: 1 } }
    } else throw new Error(`Line ${line}: expected = after ${show(e)}.`)
    eat(';')
    return [{ k: 'set', to: e, e: value, line }]
  }

  function fn(inside: string, depth: number): Fn {
    const { line } = peek()
    at++
    if (is('*')) at++
    const n = name()
    if (fns.some((f) => f.name === n && f.inside === inside)) throw new Error(`Line ${line}: ${n} is written twice.`)
    const f: Fn = { name: n, params: [], body: [], line, depth, inside }
    fns.push(f)
    eat('(')
    while (!is(')')) {
      if (f.params.length) eat(',')
      if (typed()) at++
      if (is('*')) at++
      const ref = is('&')
      if (ref) at++
      f.params.push({ name: name(), ref })
    }
    eat(')')
    f.body = block(n, depth + 1)
    return f
  }

  const out: Stmt[] = []
  while (peek().kind !== 'end') out.push(...stmt('', 1))
  const main = fns.find((f) => f.name === 'main' && !f.inside)
  if (!main) throw new Error('The program needs a main().')
  if (main.params.length) throw new Error('main() takes no parameters here.')
  return { lines, body: out, fns }
}

const RANK: Record<string, number> = Object.fromEntries(LEVELS.flatMap((ops, i) => ops.map((o) => [o, i])))
/** An expression as a person writes it: a + b, A[i]. */
export function show(e: Expr, level = -1): string {
  if (e.k === 'num') return String(e.v)
  if (e.k === 'name') return e.name
  if (e.k === 'at') return `${e.name}[${show(e.index)}]`
  if (e.k === 'call') return `${e.name}(${e.args.map((a) => show(a)).join(', ')})`
  if (e.k === 'new') return `new(${show(e.e)})`
  if (e.k === 'deref') return `*${show(e.e, 9)}`
  if (e.k === 'addr') return `&${show(e.e, 9)}`
  if (e.k === 'neg') return `-${show(e.e, 9)}`
  if (e.k === 'not') return `!${show(e.e, 9)}`
  const r = RANK[e.op]
  const s = `${show(e.a, r - 1)} ${e.op} ${show(e.b, r)}`
  return r <= level ? `(${s})` : s
}
