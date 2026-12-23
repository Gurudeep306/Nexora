/*
  Nexora Motion, compiler, chapter 1: a small C front end that answers one question: which phase stops this line, and
  why? It follows the textbook phases: a declaration with an unknown type name is well formed, so the type checker
  reports it, and a call of an unknown function is accepted as in C89, so the linker does.
  The same rules are in _checks/cd/_lib01.py; tests/compiler-scanner.test.js compares the two.
*/
import { scan, type Piece } from '../lexer/scan.ts'

export const STAGES = ['Scanner', 'Parser', 'Type checker', 'Linker'] as const
export type Stage = (typeof STAGES)[number]
export interface Verdict {
  /** The first phase that refuses the line, or null when none does. */
  stage: Stage | null
  why: string
  /** The piece it stops at. */
  at?: number
  tokens: Piece[]
}

interface Type {
  base: string
  /** Pointer depth; an array counts as one. */
  ptr: number
  /** Arrays and functions cannot be assigned to. */
  fixed?: 'array' | 'function'
  args?: number
  /** The constant 0 may become any pointer. */
  zero?: boolean
}
type Expr =
  | { k: 'num' | 'str' | 'chr' | 'name'; t: Piece }
  | { k: 'un' | 'post'; op: Piece; x: Expr }
  | { k: 'bin' | 'set'; op: Piece; l: Expr; r: Expr }
  | { k: 'call'; f: Expr; args: Expr[]; t: Piece }
  | { k: 'at'; x: Expr; i: Expr; t: Piece }
type Stmt =
  | { k: 'decl'; type: Piece; vars: { name: Piece; ptr: number; array: boolean; init?: Expr }[] }
  | { k: 'expr'; x: Expr }
  | { k: 'loop'; init?: Expr[]; body: Stmt[] }
  | { k: 'if'; x: Expr; body: Stmt[] }
  | { k: 'block'; body: Stmt[] }
  | { k: 'break'; t: Piece }
  | { k: 'none' }

const TYPES = ['int', 'char', 'float', 'double', 'void']
/** Known to the compiler from the headers, with the number of arguments (-1: any). */
const LIBRARY: Record<string, { type: string; args: number }> = { printf: { type: 'int', args: -1 }, scanf: { type: 'int', args: -1 }, abs: { type: 'int', args: 1 }, sqrt: { type: 'double', args: 1 } }
const LEVELS = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']]
const SETS = ['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']

class Refused extends Error {
  stage: Stage
  at?: number
  constructor(stage: Stage, why: string, at?: number) {
    super(why)
    this.stage = stage
    this.at = at
  }
}

function parse(tokens: Piece[]): Stmt[] {
  let i = 0
  const peek = (k = 0) => tokens[i + k]?.text
  const no = (what: string): never => {
    const t = tokens[i]
    throw new Refused('Parser', t ? `${what} is expected here, but the next token is ${t.text}.` : `The line ends, but ${what} is still expected.`, t?.at ?? tokens[tokens.length - 1]?.at)
  }
  const eat = (text: string) => (peek() === text ? tokens[i++] : no(text))
  const isName = (k = 0) => tokens[i + k]?.kind === 'name'

  const primary = (): Expr => {
    const t = tokens[i]
    if (!t) return no('an operand')
    if (t.text === '(') {
      i++
      const x = expr()
      eat(')')
      return x
    }
    const k = ({ number: 'num', string: 'str', character: 'chr', name: 'name' } as const)[t.kind as 'number']
    if (!k) return no('an operand')
    i++
    return { k, t }
  }
  const postfix = (): Expr => {
    let x = primary()
    for (;;) {
      const t = tokens[i]
      if (t?.text === '(') {
        i++
        const args: Expr[] = []
        if (peek() !== ')') {
          args.push(assign())
          while (peek() === ',') {
            i++
            args.push(assign())
          }
        }
        eat(')')
        x = { k: 'call', f: x, args, t }
      } else if (t?.text === '[') {
        i++
        const at = expr()
        eat(']')
        x = { k: 'at', x, i: at, t }
      } else if (t?.text === '++' || t?.text === '--') {
        i++
        x = { k: 'post', op: t, x }
      } else return x
    }
  }
  const unary = (): Expr => {
    const t = tokens[i]
    if (t && ['+', '-', '!', '~', '*', '&', '++', '--'].includes(t.text)) {
      i++
      return { k: 'un', op: t, x: unary() }
    }
    return postfix()
  }
  const binary = (level: number): Expr => {
    if (level === LEVELS.length) return unary()
    let l = binary(level + 1)
    while (LEVELS[level].includes(peek() ?? '')) {
      const op = tokens[i++]
      l = { k: 'bin', op, l, r: binary(level + 1) }
    }
    return l
  }
  const assign = (): Expr => {
    const l = binary(0)
    if (!SETS.includes(peek() ?? '')) return l
    const op = tokens[i++]
    return { k: 'set', op, l, r: assign() }
  }
  const expr = (): Expr => {
    let l = assign()
    while (peek() === ',') {
      const op = tokens[i++]
      l = { k: 'bin', op, l, r: assign() }
    }
    return l
  }
  const decl = (): Stmt => {
    const type = tokens[i++]
    const vars: Extract<Stmt, { k: 'decl' }>['vars'] = []
    do {
      if (vars.length) i++
      let ptr = 0
      while (peek() === '*') {
        ptr++
        i++
      }
      if (!isName()) no('a name')
      const name = tokens[i++]
      let array = false
      if (peek() === '[') {
        i++
        if (peek() !== ']') expr()
        eat(']')
        array = true
      }
      let init: Expr | undefined
      if (peek() === '=') {
        i++
        init = assign()
      }
      vars.push({ name, ptr, array, init })
    } while (peek() === ',')
    eat(';')
    return { k: 'decl', type, vars }
  }
  const statement = (): Stmt => {
    const t = peek()
    if (t === ';') {
      i++
      return { k: 'none' }
    }
    if (t === '{') {
      i++
      const body: Stmt[] = []
      while (peek() !== '}') {
        if (i >= tokens.length) no('}')
        body.push(item())
      }
      i++
      return { k: 'block', body }
    }
    if (t === 'if' || t === 'while') {
      i++
      eat('(')
      const x = expr()
      eat(')')
      const body = [statement()]
      if (t === 'if' && peek() === 'else') {
        i++
        body.push(statement())
      }
      return t === 'if' ? { k: 'if', x, body } : { k: 'loop', init: [x], body }
    }
    if (t === 'for') {
      i++
      eat('(')
      const init: Expr[] = []
      if (peek() !== ';') init.push(expr())
      eat(';')
      if (peek() !== ';') init.push(expr())
      eat(';')
      if (peek() !== ')') init.push(expr())
      eat(')')
      return { k: 'loop', init, body: [statement()] }
    }
    if (t === 'break') {
      const b = tokens[i++]
      eat(';')
      return { k: 'break', t: b }
    }
    if (t === 'return') {
      i++
      const x = peek() === ';' ? null : expr()
      eat(';')
      return x ? { k: 'expr', x } : { k: 'none' }
    }
    const x = expr()
    eat(';')
    return { k: 'expr', x }
  }
  const item = (): Stmt => (TYPES.includes(peek() ?? '') || (isName() && isName(1)) ? decl() : statement())
  const out: Stmt[] = []
  while (i < tokens.length) out.push(item())
  return out
}

const say = (t: Type) => (t.base === 'char' && t.ptr === 1 ? 'a string (char *)' : `${t.base}${t.ptr ? ` ${'*'.repeat(t.ptr)}` : ''}`)

function checkTypes(program: Stmt[]): Piece[] {
  /** Calls of functions nobody declared: the linker looks for them. */
  const open: Piece[] = []
  const scopes: Map<string, Type>[] = [new Map()]
  const stop = (why: string, at?: number): never => {
    throw new Refused('Type checker', why, at)
  }
  const find = (t: Piece): Type => {
    for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(t.text)) return scopes[i].get(t.text)!
    const lib = LIBRARY[t.text]
    if (lib) return { base: lib.type, ptr: 0, fixed: 'function', args: lib.args }
    return stop(`The name ${t.text} is used, but the symbol table has no declaration of it.`, t.at)
  }
  const number = (t: Type) => !t.ptr && !t.fixed
  const lvalue = (x: Expr) => x.k === 'name' || x.k === 'at' || (x.k === 'un' && x.op.text === '*')
  const fits = (to: Type, from: Type, at?: number) => {
    if (number(to) && number(from)) return
    if (to.ptr && from.zero) return
    if (to.ptr && from.ptr === to.ptr && from.base === to.base) return
    stop(`The types do not fit: ${say(from)} cannot be stored in ${say(to)}.`, at)
  }
  const type = (x: Expr): Type => {
    switch (x.k) {
      case 'num':
        return { base: /^0[xX]|^\d+$/.test(x.t.text) ? 'int' : 'double', ptr: 0, zero: x.t.text === '0' }
      case 'chr':
        return { base: 'char', ptr: 0 }
      case 'str':
        return { base: 'char', ptr: 1 }
      case 'name':
        return find(x.t)
      case 'post':
      case 'un': {
        const t = type(x.x)
        const op = x.op.text
        if (op === '&') return lvalue(x.x) ? { base: t.base, ptr: t.ptr + 1 } : stop('& needs a place in memory, not a value.', x.op.at)
        if (op === '*') return t.ptr ? { base: t.base, ptr: t.ptr - 1 } : stop(`* follows a pointer, and this is ${say(t)}.`, x.op.at)
        if (op === '++' || op === '--') {
          if (!lvalue(x.x) || t.fixed) stop(`${op} changes a variable, and this is a value.`, x.op.at)
          return { base: t.base, ptr: t.ptr }
        }
        if (op === '!') return { base: 'int', ptr: 0 }
        if (!number(t) || (op === '~' && /float|double/.test(t.base))) stop(`${op} has no meaning for ${say(t)}.`, x.op.at)
        return { base: t.base, ptr: 0 }
      }
      case 'at': {
        const t = type(x.x)
        if (!t.ptr) stop(`Only an array or a pointer can be indexed, and this is ${say(t)}.`, x.t.at)
        if (!number(type(x.i))) stop('An index must be a whole number.', x.t.at)
        return { base: t.base, ptr: t.ptr - 1 }
      }
      case 'call': {
        if (x.f.k !== 'name') return stop('Only a function can be called.', x.t.at)
        const name = x.f.t
        const known = scopes.some((s) => s.has(name.text)) || Object.hasOwn(LIBRARY, name.text)
        if (!known) {
          x.args.forEach(type)
          open.push(name)
          return { base: 'int', ptr: 0 }
        }
        const f = find(name)
        if (f.fixed !== 'function') stop(`The name ${name.text} is ${say(f)}, not a function.`, name.at)
        x.args.forEach(type)
        if (f.args! >= 0 && f.args !== x.args.length) stop(`The function ${name.text} takes ${f.args} argument${f.args === 1 ? '' : 's'}, and ${x.args.length} are given.`, name.at)
        return { base: f.base, ptr: 0 }
      }
      case 'set': {
        const l = type(x.l)
        const r = type(x.r)
        if (!lvalue(x.l) || l.fixed) stop(`The left side of ${x.op.text} must be a variable.`, x.op.at)
        if (x.op.text === '=') fits(l, r, x.op.at)
        else if (!number(l) || !number(r)) stop(`${x.op.text} has no meaning for ${say(number(l) ? r : l)}.`, x.op.at)
        return { base: l.base, ptr: l.ptr }
      }
      case 'bin': {
        const l = type(x.l)
        const r = type(x.r)
        const op = x.op.text
        if (op === ',') return r
        if (['||', '&&'].includes(op)) return { base: 'int', ptr: 0 }
        if (['==', '!=', '<', '>', '<=', '>='].includes(op)) {
          if (!(number(l) && number(r)) && !((l.ptr && (r.zero || (r.ptr === l.ptr && r.base === l.base))) || (r.ptr && l.zero))) stop(`${say(l)} and ${say(r)} cannot be compared.`, x.op.at)
          return { base: 'int', ptr: 0 }
        }
        if ((op === '+' || op === '-') && l.ptr && number(r) && !/float|double/.test(r.base)) return { base: l.base, ptr: l.ptr }
        if (op === '+' && r.ptr && number(l) && !/float|double/.test(l.base)) return { base: r.base, ptr: r.ptr }
        if (op === '-' && l.ptr && l.ptr === r.ptr && l.base === r.base) return { base: 'int', ptr: 0 }
        if (!number(l) || !number(r)) stop(`${op} has no meaning for ${say(l)} and ${say(r)}.`, x.op.at)
        const real = /float|double/.test(l.base + r.base)
        if (real && ['%', '&', '|', '^', '<<', '>>'].includes(op)) stop(`${op} works on whole numbers, and one side is ${say(/float|double/.test(l.base) ? l : r)}.`, x.op.at)
        return { base: real ? 'double' : 'int', ptr: 0 }
      }
    }
  }
  const run = (body: Stmt[], loop: boolean) => {
    for (const s of body) {
      if (s.k === 'decl') {
        if (!TYPES.includes(s.type.text)) stop(`The line ${s.type.text} ${s.vars[0].name.text}; is a well formed declaration, but the symbol table knows no type ${s.type.text}.`, s.type.at)
        for (const v of s.vars) {
          if (scopes[scopes.length - 1].has(v.name.text)) stop(`The name ${v.name.text} is declared twice in the same block.`, v.name.at)
          const t: Type = { base: s.type.text, ptr: v.ptr + (v.array ? 1 : 0), ...(v.array ? { fixed: 'array' as const } : {}) }
          if (t.base === 'void' && !t.ptr) stop(`A variable cannot have the type void.`, v.name.at)
          scopes[scopes.length - 1].set(v.name.text, t)
          if (v.init) fits(t, type(v.init), v.name.at)
        }
      } else if (s.k === 'expr') type(s.x)
      else if (s.k === 'break') {
        if (!loop) stop('break stands outside every loop.', s.t.at)
      } else if (s.k === 'if' || s.k === 'loop' || s.k === 'block') {
        if (s.k === 'if') type(s.x)
        if (s.k === 'loop') s.init?.forEach(type)
        scopes.push(new Map())
        run(s.body, loop || s.k === 'loop')
        scopes.pop()
      }
    }
  }
  run(program, false)
  return open
}

/** Carries a line of C from phase to phase until one refuses it. */
export function checkC(text: string): Verdict {
  const { tokens, stuck } = scan(text, 'c')
  if (stuck) return { stage: 'Scanner', why: stuck.why, at: stuck.at, tokens }
  try {
    const open = checkTypes(parse(tokens))
    if (open.length) return { stage: 'Linker', why: `The call is well formed, and in old C the compiler accepts it. But no file defines ${open[0].text}, so the linker cannot fill in its address.`, at: open[0].at, tokens }
  } catch (e) {
    if (e instanceof Refused) return { stage: e.stage, why: e.message, at: e.at, tokens }
    throw e
  }
  return { stage: null, why: '', tokens }
}
