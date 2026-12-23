/*
  Nexora Motion, compiler, chapter 7: grammars with semantic rules. Read a
  scheme, build the parse tree of an input, and carry the rules out. Pure: no
  drawing. The lessons' check scripts have an engine of their own in Python
  (content/gate-notes/_checks/cd/_lib07.py); tests/compiler-attributes.test.js
  holds the two together.

    E → E1 + T { E.val = E1.val + T.val }     a rule at the end
    R → + T { print '+' } R1                  an action inside
    L → L1 , id { L1.type = L.type; add(id.name, L.type) }

  Symbols are separated by spaces. A second E in a rule is written E1. The
  tokens num and id carry .val, .name and .entry (the text that was read).
  Expressions: + - * / ^ , || joins text, == != < > , and or, c ? a : b,
  max min type(name). Statements: X.a = …, print …, add(name, type).
*/
import { EPS } from '../grammar.ts'

export type Value = number | string | boolean
export interface Ref {
  who: string
  attr: string
}
export type Expr = { k: 'lit'; v: Value; quoted?: boolean } | { k: 'ref'; ref: Ref } | { k: 'op'; op: string; of: Expr[] } | { k: 'call'; fn: string; of: Expr[] } | { k: 'if'; of: [Expr, Expr, Expr] }
export type Stmt = { text: string } & ({ k: 'set'; to: Ref; expr: Expr } | { k: 'print' | 'add'; of: Expr[] })
export interface Sym {
  /** As written in the rule: E1. */
  name: string
  /** The grammar symbol: E. */
  sym: string
}
export interface Prod {
  /** The line of the scheme it is written on, from 1. */
  line: number
  lhs: string
  rhs: Sym[]
  /** Each statement with the number of symbols before its braces. */
  acts: { at: number; stmt: Stmt }[]
  /** Without its actions: E → E1 + T. */
  text: string
}
export interface Scheme {
  start: string
  vars: string[]
  terminals: string[]
  prods: Prod[]
  lines: string[]
}
export interface Node {
  id: number
  sym: string
  /** The text of a token; ε for an empty right side. */
  text?: string
  prod?: Prod
  kids: Node[]
  up?: Node
  at: Record<string, Value>
}

/* ------------------------------------------------------------- expressions */

const LEVELS = [['or'], ['and'], ['==', '!=', '<', '>'], ['+', '-', '||'], ['*', '/'], ['^']]

class Reader {
  private toks: string[]
  private i = 0
  readonly src: string
  constructor(src: string) {
    this.src = src
    this.toks = src.match(/'[^']*'|\d+(?:\.\d+)?|[A-Za-z_]\w*'*(?:\s*\.\s*[A-Za-z_]\w*)?|\|\||==|!=|\S/g) ?? []
  }
  peek = () => this.toks[this.i]
  next = () => this.toks[this.i++]
  eat(t: string) {
    if (this.peek() !== t) this.bad()
    this.i++
  }
  bad(): never {
    throw new Error(`This rule cannot be read: ${this.src.trim()}`)
  }
  end() {
    if (this.i < this.toks.length) this.bad()
  }
  expr(): Expr {
    const c = this.level(0)
    if (this.peek() !== '?') return c
    this.next()
    const a = this.expr()
    this.eat(':')
    return { k: 'if', of: [c, a, this.expr()] }
  }
  private level(n: number): Expr {
    if (n === LEVELS.length) return this.atom()
    let left = this.level(n + 1)
    while (LEVELS[n].includes(this.peek())) {
      const op = this.next()
      // ^ groups from the right, everything else from the left.
      left = { k: 'op', op, of: [left, op === '^' ? this.level(n) : this.level(n + 1)] }
    }
    return left
  }
  private atom(): Expr {
    const t = this.next()
    if (t === undefined) this.bad()
    if (t === '-') return { k: 'op', op: '-', of: [{ k: 'lit', v: 0 }, this.atom()] }
    if (t === '(') {
      const e = this.expr()
      this.eat(')')
      return e
    }
    if (/^'/.test(t) && t.length > 1) return { k: 'lit', v: t.slice(1, -1), quoted: true }
    if (/^\d/.test(t)) return { k: 'lit', v: Number(t) }
    if (!/^[A-Za-z_]/.test(t)) this.bad()
    const ref = /^(\w+'*)\s*\.\s*(\w+)$/.exec(t)
    if (ref) return { k: 'ref', ref: { who: ref[1], attr: ref[2] } }
    if (this.peek() === '(') return { k: 'call', fn: t, of: this.args() }
    return { k: 'lit', v: t === 'true' ? true : t === 'false' ? false : t }
  }
  args(): Expr[] {
    this.eat('(')
    const out = [this.expr()]
    while (this.peek() === ',') {
      this.next()
      out.push(this.expr())
    }
    this.eat(')')
    return out
  }
}

function readStmt(text: string): Stmt {
  const r = new Reader(text)
  const first = r.peek()
  if (first === 'print') {
    r.next()
    const of = r.peek() === '(' ? r.args() : [r.expr()]
    r.end()
    return { text, k: 'print', of }
  }
  if (first === 'add') {
    r.next()
    const of = r.args()
    r.end()
    if (of.length !== 2) r.bad()
    return { text, k: 'add', of }
  }
  const to = /^(\w+'*)\s*\.\s*(\w+)$/.exec(r.next() ?? '')
  if (!to) r.bad()
  r.eat('=')
  const expr = r.expr()
  r.end()
  return { text, k: 'set', to: { who: to![1], attr: to![2] }, expr }
}

export const refsOf = (e: Expr): Ref[] => (e.k === 'ref' ? [e.ref] : e.k === 'lit' ? [] : e.of.flatMap(refsOf))
export const stmtRefs = (s: Stmt): Ref[] => (s.k === 'set' ? refsOf(s.expr) : s.of.flatMap(refsOf))

/* ------------------------------------------------------------------ schemes */

/** Cut a right side into its choices at the bars outside braces. */
function choices(text: string): string[] {
  const out = ['']
  let deep = 0
  for (const c of text) {
    if (c === '{') deep++
    if (c === '}') deep--
    if (c === '|' && !deep) out.push('')
    else out[out.length - 1] += c
  }
  return out
}

/** `free`: a symbol may have no rules of its own (a definition shown one production at a time). */
export function readScheme(lines: string[], free = false): Scheme {
  const kept = lines.map((l, i) => ({ l: l.replace(/[₁₂₃]/g, (c) => String('₁₂₃'.indexOf(c) + 1)), line: i + 1 })).filter((x) => x.l.trim())
  if (!kept.length) throw new Error('Write at least one rule.')
  const parts = kept.map(({ l, line }) => {
    const m = /^\s*(\S+)\s*(?:→|->)(.*)$/.exec(l)
    if (!m) throw new Error(`Write each line as E → E1 + T { E.val = E1.val + T.val }. This one is different: ${l.trim()}`)
    return { lhs: m[1], rest: m[2], line }
  })
  const vars = [...new Set(parts.map((p) => p.lhs))]
  const base = (s: string) => (vars.includes(s) ? s : vars.includes(s.replace(/\d$/, '')) ? s.replace(/\d$/, '') : s)
  const prods: Prod[] = []
  for (const { lhs, rest, line } of parts)
    for (const alt of choices(rest)) {
      const rhs: Sym[] = []
      const acts: Prod['acts'] = []
      for (const piece of alt.match(/\{[^}]*\}|[^\s{]+/g) ?? []) {
        if (piece[0] === '{') for (const t of piece.slice(1, -1).split(';')) t.trim() && acts.push({ at: rhs.length, stmt: readStmt(t.trim()) })
        else if (piece !== EPS && piece !== 'eps') rhs.push({ name: piece, sym: base(piece) })
      }
      if (rhs.some((s) => /[{}]/.test(s.name))) throw new Error('Every { needs its }.')
      const text = `${lhs} → ${rhs.map((s) => s.name).join(' ') || EPS}`
      for (const { stmt } of acts)
        for (const r of [...stmtRefs(stmt), ...(stmt.k === 'set' ? [stmt.to] : [])]) {
          const n = [lhs, ...rhs.map((s) => s.name)].filter((x) => x === r.who).length
          if (!n) throw new Error(`${r.who}.${r.attr} is used in ${text}, but ${r.who} is not in that rule.`)
          if (n > 1) throw new Error(`Two symbols are called ${r.who} in ${text}. Write the second one as ${r.who}1.`)
        }
      prods.push({ line, lhs, rhs, acts, text })
    }
  if (!free) for (const p of prods) for (const s of p.rhs) if (/^[A-Z]\d?'*$/.test(s.sym) && !vars.includes(s.sym)) throw new Error(`${s.sym} is used but has no rule.`)
  return { start: vars[0], vars, terminals: [...new Set(prods.flatMap((p) => p.rhs.map((s) => s.sym).filter((s) => !vars.includes(s))))], prods, lines: kept.map((x) => x.l) }
}

/* -------------------------------------------------------------------- trees */

export interface Token {
  sym: string
  text: string
}
/** The tokens of an input: the scheme's own terminals first, then numbers (num) and names (id). */
export function tokens(s: Scheme, input: string): Token[] {
  const words = s.terminals.filter((t) => t !== 'num' && t !== 'id').sort((a, b) => b.length - a.length)
  const out: Token[] = []
  for (let r = input.trim(); r; r = r.trim()) {
    const name = s.terminals.includes('id') ? /^[A-Za-z]\w*/.exec(r)?.[0] : undefined
    const num = s.terminals.includes('num') ? /^\d+(\.\d+)?/.exec(r)?.[0] : undefined
    const word = name && !words.includes(name) ? undefined : words.find((w) => r.startsWith(w))
    const text = word ?? name ?? num
    if (!text) throw new Error(`${[...r][0]} is not a token here. Use ${s.terminals.join(' ')}.`)
    out.push({ sym: word ? word : name ? 'id' : 'num', text })
    r = r.slice(text.length)
  }
  return out
}

/** The one parse tree of an input. Throws when there is none, or more than one. */
export function parse(s: Scheme, input: string): Node {
  const toks = tokens(s, input)
  if (toks.length > 24) throw new Error('Use at most 24 tokens.')
  type T = { prod?: Prod; tok?: number; sym: string; kids: T[] }
  const memo = new Map<string, T[]>()
  const open = new Set<string>()
  // Up to two trees of a symbol over a span: two are enough to know that the input is ambiguous.
  const trees = (sym: string, i: number, j: number): T[] => {
    if (!s.vars.includes(sym)) return j === i + 1 && toks[i].sym === sym ? [{ sym, tok: i, kids: [] }] : []
    const key = `${sym} ${i} ${j}`
    if (memo.has(key)) return memo.get(key)!
    if (open.has(key)) return []
    open.add(key)
    const out: T[] = []
    for (const prod of s.prods) if (prod.lhs === sym) for (const kids of rows(prod.rhs.map((x) => x.sym), i, j)) if (out.length < 2) out.push({ prod, sym, kids })
    open.delete(key)
    // Inside a cycle the answer may be incomplete, so keep it only at the outside.
    if (![...open].some((k) => k.endsWith(` ${i} ${j}`))) memo.set(key, out)
    return out
  }
  const least = new Map<string, number>(s.vars.map((v) => [v, Infinity]))
  for (let more = true; more; ) {
    more = false
    for (const p of s.prods) {
      const n = p.rhs.reduce((a, x) => a + (least.get(x.sym) ?? 1), 0)
      if (n < least.get(p.lhs)!) more = !!least.set(p.lhs, n)
    }
  }
  const rows = (syms: string[], i: number, j: number): T[][] => {
    if (!syms.length) return i === j ? [[]] : []
    const [first, ...rest] = syms
    const need = rest.reduce((a, x) => a + (least.get(x) ?? 1), 0)
    const out: T[][] = []
    for (let k = rest.length ? i + (least.get(first) ?? 1) : j; k <= j - need && out.length < 2; k++) {
      const heads = trees(first, i, k)
      if (heads.length) for (const tail of rows(rest, k, j)) for (const h of heads) out.push([h, ...tail])
    }
    return out.slice(0, 2)
  }
  const found = trees(s.start, 0, toks.length)
  if (!found.length) throw new Error(`These rules do not generate ${input.trim() || EPS}.`)
  if (found.length > 1) throw new Error(`${input.trim()} has two parse trees here, so its value is not settled. Add brackets.`)
  let id = 0
  const build = (t: T, up?: Node): Node => {
    const n: Node = { id: id++, sym: t.sym, prod: t.prod, kids: [], up, at: {} }
    if (t.tok !== undefined) {
      const { text } = toks[t.tok]
      n.text = text
      n.at = { val: /^\d/.test(text) ? Number(text) : text, name: text, entry: text }
    } else n.kids = t.kids.map((k) => build(k, n))
    return n
  }
  return build(found[0])
}

/** The node a name of a rule stands for, at one use of that rule. */
export const named = (n: Node, who: string): Node => (who === n.prod!.lhs ? n : n.kids[n.prod!.rhs.findIndex((s) => s.name === who)])
export const every = (n: Node): Node[] => [n, ...n.kids.flatMap(every)]

/* ---------------------------------------------------------------- carry out */

export const show = (v: Value): string => (typeof v === 'number' ? String(Math.round(v * 1e4) / 1e4) : typeof v === 'boolean' ? (v ? 'true' : 'false') : v)

export type Names = Map<string, string>
export function evaluate(e: Expr, get: (r: Ref) => Value, names: Names): Value {
  if (e.k === 'lit') return e.v
  if (e.k === 'ref') return get(e.ref)
  const go = (x: Expr) => evaluate(x, get, names)
  if (e.k === 'if') return go(e.of[0]) ? go(e.of[1]) : go(e.of[2])
  const v = e.of.map(go)
  if (e.k === 'call') {
    if (e.fn === 'type') return names.get(String(v[0])) ?? 'error'
    if (e.fn === 'max') return Math.max(...v.map(Number))
    if (e.fn === 'min') return Math.min(...v.map(Number))
    throw new Error(`${e.fn}( ) is not known here. Use max, min or type.`)
  }
  const [a, b] = v
  switch (e.op) {
    case 'or':
      return Boolean(a) || Boolean(b)
    case 'and':
      return Boolean(a) && Boolean(b)
    case '==':
      return a === b
    case '!=':
      return a !== b
    case '||':
      return [show(a), show(b)].filter(Boolean).join(' ')
  }
  if (typeof a !== 'number' || typeof b !== 'number') throw new Error(`${show(a)} ${e.op} ${show(b)} needs two numbers.`)
  if (e.op === '/' && !b) throw new Error('This input divides by 0.')
  return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '/' ? a / b : e.op === '<' ? a < b : e.op === '>' ? a > b : a ** b
}

/** An expression with every attribute replaced by its value: 2 * 8. */
export function worked(e: Expr, get: (r: Ref) => Value): string {
  const w = (x: Expr) => (x.k === 'op' && x.op !== '^' ? `(${worked(x, get)})` : worked(x, get))
  switch (e.k) {
    case 'lit':
      return show(e.v)
    case 'ref':
      return show(get(e.ref))
    case 'call':
      return `${e.fn}(${e.of.map((x) => worked(x, get)).join(', ')})`
    case 'if':
      return `${worked(e.of[0], get)} ? ${worked(e.of[1], get)} : ${worked(e.of[2], get)}`
    case 'op':
      return e.op === '-' && e.of[0].k === 'lit' && e.of[0].v === 0 ? `-${w(e.of[1])}` : `${w(e.of[0])} ${e.op} ${w(e.of[1])}`
  }
}

export interface Event {
  /** The use of a rule that this belongs to. */
  node: Node
  stmt: Stmt
  /** Symbols of the rule already passed when it runs. */
  at: number
  /** set: the node that gets the value. */
  to?: Node
  reads: { node: Node; attr: string }[]
  value?: Value
  /** print: the text; add: name and type. */
  out?: string
  /** What was worked out, with values. */
  sum: string
}

/** 'visit' marks the moment a node is finished (a bottom-up parser reduces by its rule here). */
export type Doing = { visit: Node } | { event: Event }

/**
 * One walk, children from the first to the last. An action runs where it is
 * written; a rule at the end that sets an attribute of a child runs just
 * before that child is entered, which an L-attributed definition allows.
 */
export function walk(root: Node, names: Names = new Map()): Doing[] {
  const out: Doing[] = []
  const run = (n: Node, stmt: Stmt, at: number) => {
    const get = (r: Ref): Value => {
      const x = named(n, r.who)
      if (!(r.attr in x.at)) throw new Error(`${stmt.text} needs ${r.who}.${r.attr}, which is not known at that moment.`)
      return x.at[r.attr]
    }
    const reads = stmtRefs(stmt).map((r) => ({ node: named(n, r.who), attr: r.attr }))
    if (stmt.k === 'set') {
      const value = evaluate(stmt.expr, get, names)
      const to = named(n, stmt.to.who)
      to.at[stmt.to.attr] = value
      out.push({ event: { node: n, stmt, at, to, reads, value, sum: worked(stmt.expr, get) } })
      return
    }
    const v = stmt.of.map((e) => show(evaluate(e, get, names)))
    if (stmt.k === 'add') for (const x of v[0].split(' ').filter(Boolean)) names.set(x, v[1])
    out.push({ event: { node: n, stmt, at, reads, out: v.join(' '), sum: v.join(', ') } })
  }
  const visit = (n: Node) => {
    const p = n.prod
    if (!p) return
    const end = p.rhs.length
    const early = (k: number) => p.acts.filter((a) => a.at === end && a.stmt.k === 'set' && a.stmt.to.who === p.rhs[k]?.name)
    for (let k = 0; k <= end; k++) {
      if (k < end) for (const a of early(k)) run(n, a.stmt, k)
      for (const a of p.acts) if (a.at === k && !(k === end && a.stmt.k === 'set' && a.stmt.to.who !== p.lhs)) run(n, a.stmt, k)
      if (k < end) visit(n.kids[k])
    }
    out.push({ visit: n })
  }
  visit(root)
  return out
}

/** Only synthesized attributes and only actions at the end: a bottom-up parser can run it as it is. */
export const endsOnly = (s: Scheme) => s.prods.every((p) => p.acts.every((a) => a.at === p.rhs.length && (a.stmt.k !== 'set' || a.stmt.to.who === p.lhs)))

/* ----------------------------------------------------------- S or L or none */

export interface Judged {
  prod: Prod
  stmt: Stmt
  s: boolean
  l: boolean
  /** Which read breaks L, and why. */
  bad?: { ref: Ref; why: string }
}
/** Hold every rule of a definition against the two classes. */
export function classify(s: Scheme): Judged[] {
  const up = new Set(s.prods.flatMap((p) => p.acts.flatMap((a) => (a.stmt.k === 'set' && a.stmt.to.who === p.lhs ? [`${p.lhs}.${a.stmt.to.attr}`] : []))))
  return s.prods.flatMap((prod) =>
    prod.acts.map(({ stmt }): Judged => {
      if (stmt.k !== 'set' || stmt.to.who === prod.lhs) return { prod, stmt, s: true, l: true }
      const place = (who: string) => prod.rhs.findIndex((x) => x.name === who)
      const me = place(stmt.to.who)
      for (const ref of stmtRefs(stmt)) {
        const sym = [{ name: prod.lhs, sym: prod.lhs }, ...prod.rhs].find((x) => x.name === ref.who)!.sym
        const made = up.has(`${sym}.${ref.attr}`)
        if (ref.who === prod.lhs) {
          if (made) return { prod, stmt, s: false, l: false, bad: { ref, why: `${ref.who}.${ref.attr} is made from the children, so it is ready only after them` } }
        } else if (place(ref.who) > me) return { prod, stmt, s: false, l: false, bad: { ref, why: `${ref.who} comes later in the rule than ${stmt.to.who}` } }
        else if (place(ref.who) === me && made) return { prod, stmt, s: false, l: false, bad: { ref, why: `${ref.who}.${ref.attr} is ready only after ${ref.who} is finished` } }
      }
      return { prod, stmt, s: false, l: true }
    }),
  )
}

/* -------------------------------------------------------- dependency graphs */

export interface Inst {
  key: string
  node: Node
  attr: string
  needs: string[]
  /** The rule that sets it, at which use; none for a token's own attribute. */
  by?: { node: Node; stmt: Stmt & { k: 'set' } }
}
export const instKey = (n: Node, attr: string) => `${n.id}.${attr}`
/** Every attribute of one tree with the attributes it waits for. */
export function dependencies(root: Node): Inst[] {
  const out = new Map<string, Inst>()
  const have = (node: Node, attr: string) => {
    const key = instKey(node, attr)
    if (!out.has(key)) out.set(key, { key, node, attr, needs: [] })
    return out.get(key)!
  }
  for (const n of every(root))
    for (const { stmt } of n.prod?.acts ?? []) {
      const reads = stmtRefs(stmt).map((r) => have(named(n, r.who), r.attr).key)
      if (stmt.k !== 'set') continue
      const to = have(named(n, stmt.to.who), stmt.to.attr)
      to.needs = [...new Set(reads)]
      to.by = { node: n, stmt }
    }
  return [...out.values()]
}
/** An order in which every attribute comes after what it needs; what is left over waits in a circle. */
export function order(list: { key: string; needs: string[] }[]): { order: string[]; stuck: string[] } {
  const done: string[] = []
  let left = list
  for (;;) {
    const next = left.find((x) => x.needs.every((k) => done.includes(k)))
    if (!next) return { order: done, stuck: left.map((x) => x.key) }
    done.push(next.key)
    left = left.filter((x) => x !== next)
  }
}
/** How many such orders there are. */
export function countOrders(list: { key: string; needs: string[] }[]): number {
  const at = new Map(list.map((x, i) => [x.key, i]))
  const memo = new Map<number, number>()
  const go = (done: number): number => {
    if (done === (1 << list.length) - 1) return 1
    const hit = memo.get(done)
    if (hit !== undefined) return hit
    let n = 0
    list.forEach((x, i) => {
      if (!(done & (1 << i)) && x.needs.every((k) => done & (1 << at.get(k)!))) n += go(done | (1 << i))
    })
    memo.set(done, n)
    return n
  }
  return go(0)
}
