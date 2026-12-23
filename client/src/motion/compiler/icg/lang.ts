/*
  Nexora Motion, compiler, chapter 8: the small language of the figures and what a
  compiler makes of it. Pure functions, no drawing. The lessons' checks have the
  same tools in Python, written another way (content/gate-notes/_checks/cd/_lib08.py), and
  tests/compiler-code.test.js compares the two on many inputs.
*/

/** A syntax tree. A leaf has a name and no children; `[]` has the array first, then its index; `call` keeps the function's name. */
export interface Node {
  op: string
  name?: string
  kids: Node[]
}
const leaf = (name: string): Node => ({ op: '', name, kids: [] })
const node = (op: string, ...kids: Node[]): Node => ({ op, kids })
export const isLeaf = (n: Node) => n.op === ''

export const RELS = ['<', '>', '<=', '>=', '==', '!=']
const FLIP: Record<string, string> = { '<': '>=', '>=': '<', '>': '<=', '<=': '>', '==': '!=', '!=': '==' }
export const flip = (op: string) => FLIP[op]

/** Strength (higher binds tighter) and side of every operator with two operands. */
export type Strength = Record<string, [level: number, side: 'L' | 'R']>
export const USUAL: Strength = {
  or: [1, 'L'],
  and: [2, 'L'],
  ...Object.fromEntries(RELS.map((r) => [r, [4, 'L']])),
  '+': [5, 'L'],
  '-': [5, 'L'],
  '*': [6, 'L'],
  '/': [6, 'L'],
  '^': [8, 'R'],
}
const NOT = 3
const MINUS = 7

const SAME: Record<string, string> = { '&&': 'and', '||': 'or', '!': 'not', '−': '-', '×': '*', '≤': '<=', '≥': '>=', '≠': '!=' }
/** The tokens of an expression or a statement. */
export function tokens(text: string): string[] {
  const out: string[] = []
  let rest = text.trim()
  while (rest) {
    const m = /^([A-Za-z][A-Za-z0-9]*|\d+|<=|>=|==|!=|&&|\|\||[-+*/^<>=!()[\]{};,−×≤≥≠])/.exec(rest)
    if (!m) throw new Error(`“${rest[0]}” is not used here.`)
    out.push(SAME[m[0]] ?? m[0])
    rest = rest.slice(m[0].length).trim()
  }
  return out
}
const isName = (t: string | undefined) => !!t && /^[A-Za-z0-9]+$/.test(t) && !['and', 'or', 'not', 'if', 'else', 'while', 'do', 'repeat', 'until'].includes(t)

class Reader {
  readonly t: string[]
  readonly s: Strength
  i = 0
  constructor(t: string[], s: Strength) {
    this.t = t
    this.s = s
  }
  get next() {
    return this.t[this.i] as string | undefined
  }
  take(want?: string) {
    const t = this.next
    if (want && t !== want) throw new Error(t ? `Here “${want}” should stand, not “${t}”.` : `The end came too early: “${want}” is missing.`)
    this.i++
    return t!
  }
  /** Precedence climbing: an operator is taken while it is at least as strong as `min`. */
  expr(min = 0): Node {
    let left = this.first()
    for (;;) {
      const op = this.next
      const s = op ? this.s[op] : undefined
      if (!s || s[0] < min) return left
      this.take()
      left = node(op!, left, this.expr(s[1] === 'L' ? s[0] + 1 : s[0]))
    }
  }
  first(): Node {
    const t = this.next
    if (t === undefined) throw new Error('An operand is missing at the end.')
    if (t === '-') {
      this.take()
      return node('uminus', this.expr(MINUS))
    }
    if (t === 'not') {
      this.take()
      return node('not', this.expr(NOT))
    }
    if (t === '(') {
      this.take()
      const e = this.expr()
      this.take(')')
      return e
    }
    if (!isName(t)) throw new Error(`An operand should stand where “${t}” is.`)
    this.take()
    if (this.next === '[') {
      let at = leaf(t)
      while (this.next === '[') {
        this.take()
        at = node('[]', ...(at.op === '[]' ? at.kids : [at]), this.expr())
        this.take(']')
      }
      return at
    }
    if (this.next === '(') {
      this.take()
      const args: Node[] = []
      const more = (t: string) => this.next === t
      while (!more(')')) {
        args.push(this.expr())
        if (!more(')')) this.take(',')
      }
      this.take(')')
      return { op: 'call', name: t, kids: args }
    }
    return leaf(t)
  }
  done() {
    if (this.next !== undefined) throw new Error(`“${this.next}” cannot stand here.`)
  }
}

/** One expression, or an assignment such as x = a + b (op '='). */
export function parse(text: string, strength: Strength = USUAL): Node {
  const r = new Reader(tokens(text), strength)
  if (!r.t.length) throw new Error('Write an expression first.')
  const e = r.expr()
  if (r.next === '=') {
    if (!(isLeaf(e) && /^[A-Za-z]/.test(e.name!)) && e.op !== '[]') throw new Error('Only a variable can stand before =.')
    r.take()
    const right = r.expr()
    r.done()
    return node('=', e, right)
  }
  r.done()
  return e
}

/** The operators of a tree, without the assignment. */
export const operators = (n: Node): number => (isLeaf(n) || n.op === '=' ? 0 : 1) + n.kids.reduce((s, k) => s + operators(k), 0)
export const leaves = (n: Node): string[] => (isLeaf(n) ? [n.name!] : n.kids.flatMap(leaves))

/** Infix again, with only the brackets it needs. */
export function infix(n: Node, s: Strength = USUAL): string {
  if (isLeaf(n)) return n.name!
  if (n.op === '[]') return infix(n.kids[0]) + n.kids.slice(1).map((k) => `[${infix(k, s)}]`).join('')
  if (n.op === 'call') return `${n.name}(${n.kids.map((k) => infix(k, s)).join(', ')})`
  if (n.op === '=') return `${infix(n.kids[0], s)} = ${infix(n.kids[1], s)}`
  const level = (k: Node) => (isLeaf(k) || k.op === '[]' || k.op === 'call' ? 99 : k.op === 'uminus' ? MINUS : k.op === 'not' ? NOT : s[k.op][0])
  const put = (k: Node, low: boolean) => (low ? `(${infix(k, s)})` : infix(k, s))
  if (n.op === 'uminus') return `-${put(n.kids[0], level(n.kids[0]) < MINUS)}`
  if (n.op === 'not') return `not ${put(n.kids[0], level(n.kids[0]) < NOT)}`
  const [mine, side] = s[n.op]
  const [a, b] = n.kids
  return `${put(a, level(a) < mine || (level(a) === mine && side === 'R'))} ${n.op} ${put(b, level(b) < mine || (level(b) === mine && side === 'L'))}`
}
export const postfix = (n: Node): string[] => [...n.kids.flatMap(postfix), n.name ?? n.op]
export const prefix = (n: Node): string[] => [n.name ?? n.op, ...n.kids.flatMap(prefix)]

/** The tree of a postfix form: an operator takes the last trees made. Throws where it cannot. */
export function fromPostfix(tokens: string[], unary: string[] = ['uminus', 'not']): Node {
  const stack: Node[] = []
  for (const t of tokens) {
    if (isName(t) && !unary.includes(t)) {
      stack.push(leaf(t))
      continue
    }
    const n = unary.includes(t) ? 1 : 2
    if (stack.length < n) throw new Error(`${t} needs ${n} operand${n > 1 ? 's' : ''}, and only ${stack.length} ${stack.length === 1 ? 'is' : 'are'} there.`)
    stack.push(node(t, ...stack.splice(-n)))
  }
  if (stack.length !== 1) throw new Error(stack.length ? `${stack.length} operands are left over: an operator is missing.` : 'Write a postfix form first.')
  return stack[0]
}

/* ------------------------------------------------------------ infix to postfix with one stack */

export interface Shunt {
  token: string
  /** Operators that leave the stack before the token is handled. */
  popped: string[]
  did: 'out' | 'wait' | 'open' | 'close' | 'end'
  stack: string[]
  out: string[]
}
/** Every step of the conversion with one operator stack. A unary minus is written uminus. */
export function shunt(text: string, s: Strength = USUAL): Shunt[] {
  const level = (o: string) => (o === 'uminus' ? MINUS : o === 'not' ? NOT : s[o][0])
  const rows: Shunt[] = []
  const stack: string[] = [], out: string[] = []
  let operand = true
  const add = (token: string, popped: string[], did: Shunt['did']) => rows.push({ token, popped, did, stack: [...stack], out: [...out] })
  for (const t of tokens(text)) {
    const popped: string[] = []
    if (isName(t)) {
      out.push(t)
      operand = false
      add(t, popped, 'out')
    } else if (t === '(') {
      stack.push(t)
      operand = true
      add(t, popped, 'open')
    } else if (t === ')') {
      while (stack.length && stack.at(-1) !== '(') popped.push(stack.pop()!)
      if (!stack.length) throw new Error('A bracket is closed that was never opened.')
      stack.pop()
      out.push(...popped)
      operand = false
      add(t, popped, 'close')
    } else {
      const unary = operand && (t === '-' || t === 'not')
      const o = unary && t === '-' ? 'uminus' : t
      if (!unary) while (stack.length && stack.at(-1) !== '(' && (level(stack.at(-1)!) > level(o) || (level(stack.at(-1)!) === level(o) && s[o][1] === 'L'))) popped.push(stack.pop()!)
      out.push(...popped)
      stack.push(o)
      operand = true
      add(o, popped, 'wait')
    }
  }
  const popped = stack.splice(0).reverse()
  out.push(...popped)
  add('end', popped, 'end')
  return rows
}

/* ------------------------------------------------------------ three-address code */

/** One line. `to` is '' for a line that names nothing (a store into an array, a param). */
export interface Line {
  op: string
  a: string
  b: string
  to: string
  text: string
  /** The tree node this line computes. */
  from: Node
}
export interface TacOptions {
  /** Give a temporary back as soon as it was read. */
  reuse?: boolean
}
/** The lines for an expression or an assignment, left operand first, and where the value is at the end. */
export function tac(root: Node, o: TacOptions = {}): { lines: Line[]; place: string; temps: number } {
  const lines: Line[] = []
  const free: number[] = []
  let made = 0
  const temp = () => `t${o.reuse && free.length ? free.sort((x, y) => x - y).shift()! : ++made}`
  const drop = (p: string) => {
    if (o.reuse && /^t\d+$/.test(p)) free.push(Number(p.slice(1)))
  }
  const emit = (op: string, a: string, b: string, to: string, text: string, from: Node) => lines.push({ op, a, b, to, text, from })
  const go = (n: Node): string => {
    if (isLeaf(n)) return n.name!
    if (n.op === '=') {
      const [to, right] = n.kids
      const v = go(right)
      if (to.op === '[]') {
        if (to.kids.length > 2) throw new Error('Use one index here.')
        const i = go(to.kids[1])
        emit('[]=', i, v, '', `${to.kids[0].name}[${i}] = ${v}`, n)
      } else emit('=', v, '', to.name!, `${to.name} = ${v}`, n)
      return to.name ?? ''
    }
    if (n.op === 'call') {
      const args = n.kids.map(go)
      for (const [i, a] of args.entries()) emit('param', a, '', '', `param ${a}`, n.kids[i])
      args.forEach(drop)
      const t = temp()
      emit('call', n.name!, String(args.length), t, `${t} = call ${n.name}, ${args.length}`, n)
      return t
    }
    if (n.op === '[]') {
      if (n.kids.length > 2) throw new Error('Use one index here.')
      const i = go(n.kids[1])
      drop(i)
      const t = temp()
      emit('=[]', n.kids[0].name!, i, t, `${t} = ${n.kids[0].name}[${i}]`, n)
      return t
    }
    const at = n.kids.map(go)
    at.forEach(drop)
    const t = temp()
    if (at.length === 1) emit(n.op, at[0], '', t, `${t} = ${n.op === 'uminus' ? '-' : 'not '}${at[0]}`, n)
    else emit(n.op, at[0], at[1], t, `${t} = ${at[0]} ${n.op} ${at[1]}`, n)
    return t
  }
  const place = go(root)
  return { lines, place, temps: made }
}

/** A triple: its arguments are names, or the number of an earlier triple written (n). */
export type Triple = [op: string, a: string, b: string]
export function triples(root: Node): Triple[] {
  const out: Triple[] = []
  const add = (...t: Triple) => `(${out.push(t) - 1})`
  const go = (n: Node): string => {
    if (isLeaf(n)) return n.name!
    if (n.op === '=') {
      const [to, right] = n.kids
      const v = go(right)
      if (to.op !== '[]') return add('=', to.name!, v)
      const i = go(to.kids[1])
      return add('=', add('[]=', to.kids[0].name!, i), v)
    }
    if (n.op === '[]') return add('=[]', n.kids[0].name!, go(n.kids[1]))
    if (n.op === 'call') throw new Error('Leave calls out here.')
    const at = n.kids.map(go)
    return add(n.op, at[0], at[1] ?? '')
  }
  go(root)
  return out
}

/** The DAG of an expression: nodes in the order they are made, equal ones once. */
export function dag(root: Node): { nodes: { label: string; kids: number[] }[]; root: number } {
  const nodes: { label: string; kids: number[] }[] = []
  const go = (n: Node): number => {
    const kids = n.kids.map(go)
    const label = n.name ?? n.op
    const at = nodes.findIndex((x) => x.label === label && x.kids.join() === kids.join())
    return at >= 0 ? at : nodes.push({ label, kids }) - 1
  }
  return { root: go(root), nodes }
}

/* ------------------------------------------------------------ Boolean expressions as jumps, patched later */

export interface Patch {
  title: string
  text: string
  /** The code after this step: a target of null is still blank. */
  code: { text: string; target: number | null }[]
  /** The lists that wait, by the part they belong to. */
  lists: { of: string; t: number[]; f: number[] }[]
  /** Lines written, and lines filled in, at this step. */
  wrote: number[]
  filled: number[]
}
/** Backpatching for a Boolean expression; the code starts at line `first`. */
export function backpatch(root: Node, first = 100): Patch[] {
  const code: { text: string; target: number | null }[] = []
  const steps: Patch[] = []
  let lists: Patch['lists'] = []
  const next = () => first + code.length
  const say = (title: string, text: string, wrote: number[] = [], filled: number[] = []) => steps.push({ title, text, code: code.map((c) => ({ ...c })), lists: lists.map((l) => ({ of: l.of, t: [...l.t], f: [...l.f] })), wrote, filled })
  const fill = (at: number[], target: number) => at.forEach((n) => (code[n - first].target = target))
  const list = (x: number[]) => (x.length ? `{${x.join(', ')}}` : '{ }')
  const go = (n: Node): Patch['lists'][number] => {
    if (n.op === 'not') {
      const k = go(n.kids[0])
      lists = lists.filter((l) => l !== k)
      const me = { of: infix(n), t: k.f, f: k.t }
      lists.push(me)
      say('not swaps the two lists', `What is true for ${k.of} is false for its not. No line is written.`)
      return me
    }
    if (n.op === 'and' || n.op === 'or') {
      const a = go(n.kids[0])
      const m = next()
      const b = go(n.kids[1])
      const and = n.op === 'and'
      const done = and ? a.t : a.f
      fill(done, m)
      lists = lists.filter((l) => l !== a && l !== b)
      const me = { of: infix(n), t: and ? b.t : [...a.t, ...b.t], f: and ? [...a.f, ...b.f] : b.f }
      lists.push(me)
      say(`${n.op}: fill ${done.join(', ')} with ${m}`, `${infix(n.kids[0])} being ${and ? 'true' : 'false'} decides nothing for ${n.op}, so look at the second part, which starts at ${m}. The ${and ? 'false' : 'true'} lists are joined: ${list(and ? me.f : me.t)}.`, [], done)
      return me
    }
    if (!RELS.includes(n.op) || !n.kids.every(isLeaf)) throw new Error('Join comparisons such as a < b with and, or, not.')
    const at = next()
    code.push({ text: `if ${infix(n)}`, target: null }, { text: '', target: null })
    const me = { of: infix(n), t: [at], f: [at + 1] }
    lists.push(me)
    say(`Write ${infix(n)}`, `Two jumps with blank targets. Line ${at} is taken when it is true, line ${at + 1} when it is false. Nobody knows yet where to.`, [at, at + 1])
    return me
  }
  go(root)
  return steps
}

/* ------------------------------------------------------------ statements */

export type Stmt =
  | { kind: 'set'; e: Node }
  | { kind: 'if'; test: Node; then: Stmt[]; else?: Stmt[] }
  | { kind: 'while'; test: Node; body: Stmt[] }
  /** The body first. `until` stops when the test is true, `do … while` goes on when it is true. */
  | { kind: 'repeat'; test: Node; until: boolean; body: Stmt[] }

/** Reads a small program: assignments, if else, while, do while, repeat until, for. */
export function program(text: string): Stmt[] {
  const r = new Reader(tokens(text), USUAL)
  const set = (): Stmt => {
    const to = r.first()
    r.take('=')
    return { kind: 'set', e: node('=', to, r.expr()) }
  }
  const test = () => {
    r.take('(')
    const e = r.expr()
    r.take(')')
    return e
  }
  const one = (): Stmt[] => {
    const t = r.next
    if (t === '{') {
      r.take()
      const out: Stmt[] = []
      while (r.next !== '}') {
        if (r.next === undefined) throw new Error('A } is missing.')
        out.push(...one())
      }
      r.take()
      return out
    }
    if (t === 'if') {
      r.take()
      const c = test()
      const then = one()
      if (r.next !== 'else') return [{ kind: 'if', test: c, then }]
      r.take()
      return [{ kind: 'if', test: c, then, else: one() }]
    }
    if (t === 'while') {
      r.take()
      const c = test()
      return [{ kind: 'while', test: c, body: one() }]
    }
    if (t === 'for') {
      r.take()
      r.take('(')
      const a = set()
      r.take(';')
      const c = r.expr()
      r.take(';')
      const b = set()
      r.take(')')
      return [a, { kind: 'while', test: c, body: [...one(), b] }]
    }
    if (t === 'do' || t === 'repeat') {
      r.take()
      const body: Stmt[] = []
      const end = t === 'do' ? 'while' : 'until'
      if (t === 'do') body.push(...one())
      else while (r.next !== end) body.push(...one())
      r.take(end)
      const c = test()
      if (r.next === ';') r.take()
      return [{ kind: 'repeat', test: c, until: t === 'repeat', body }]
    }
    const s = set()
    r.take(';')
    return [s]
  }
  const out: Stmt[] = []
  while (r.next !== undefined) out.push(...one())
  if (!out.length) throw new Error('Write a statement first.')
  return out
}

export interface Instr {
  labels: string[]
  text: string
  /** What the machine does. */
  do: { kind: 'set'; line: Line } | { kind: 'if'; a: string; op: string; b: string; to: string } | { kind: 'goto'; to: string } | { kind: 'end' }
  why: string
}
/** Labelled three-address code, with short circuit. The last line is where the program goes on. */
export function statements(prog: Stmt[]): Instr[] {
  const out: Instr[] = []
  let temps = 0, names = 0
  let waiting: string[] = []
  const label = () => `@${++names}`
  const put = (l: string) => waiting.push(l)
  const add = (text: string, act: Instr['do'], why: string) => {
    out.push({ labels: waiting, text, do: act, why })
    waiting = []
  }
  const value = (n: Node): string => {
    if (isLeaf(n)) return n.name!
    if (RELS.includes(n.op) || ['and', 'or', 'not'].includes(n.op)) throw new Error('Use comparisons only as tests here.')
    const { lines, place, temps: k } = tac(n)
    const before = temps
    const name = (p: string) => (/^t\d+$/.test(p) ? `t${before + Number(p.slice(1))}` : p)
    for (const l of lines) {
      const line = { ...l, a: name(l.a), b: name(l.b), to: name(l.to), text: l.text.replace(/\bt(\d+)\b/g, (x) => name(x)) }
      add(line.text, { kind: 'set', line }, `${infix(l.from)} is worked out first and gets a name.`)
    }
    temps += k
    return name(place)
  }
  const rel = (n: Node, op: string, to: string, why: string) => {
    if (!RELS.includes(n.op)) throw new Error('A test compares two values, such as i < n.')
    const a = value(n.kids[0]), b = value(n.kids[1])
    add(`if ${a} ${op} ${b} goto ${to}`, { kind: 'if', a, op, b, to }, why)
  }
  /** Jump to `to` when the test has the value `when`; otherwise go on with the next line. */
  const jump = (n: Node, when: boolean, to: string, why: string): void => {
    if (n.op === 'not') return jump(n.kids[0], !when, to, why)
    if (n.op === 'and' || n.op === 'or') {
      if ((n.op === 'or') === when) {
        jump(n.kids[0], when, to, `${infix(n.kids[0])} being ${when} decides the whole test: leave at once.`)
        jump(n.kids[1], when, to, `The first part decided nothing, so the second part decides.`)
      } else {
        const over = label()
        jump(n.kids[0], !when, over, `${infix(n.kids[0])} being ${!when} decides the whole test, so the second part is skipped.`)
        jump(n.kids[1], when, to, `The first part decided nothing, so the second part decides.`)
        put(over)
      }
      return
    }
    rel(n, when ? n.op : flip(n.op), to, why)
  }
  const all = (list: Stmt[]) => list.forEach(one)
  const one = (s: Stmt) => {
    if (s.kind === 'set') {
      const [to, right] = s.e.kids
      if (to.op === '[]') {
        const v = value(right)
        const i = value(to.kids[1])
        const line: Line = { op: '[]=', a: i, b: v, to: '', text: `${to.kids[0].name}[${i}] = ${v}`, from: s.e }
        add(line.text, { kind: 'set', line }, 'The value is stored in the array.')
        return
      }
      // x = a + b needs no temporary: the last line writes x itself.
      const v = value(right)
      const last = out.at(-1)
      if (!isLeaf(right) && last?.do.kind === 'set' && last.do.line.to === v && !waiting.length) {
        const line = { ...last.do.line, to: to.name!, text: last.text.replace(/^t\d+/, to.name!) }
        out[out.length - 1] = { ...last, text: line.text, do: { kind: 'set', line }, why: `The value goes straight into ${to.name}.` }
        temps--
      } else {
        const line: Line = { op: '=', a: v, b: '', to: to.name!, text: `${to.name} = ${v}`, from: s.e }
        add(line.text, { kind: 'set', line }, `${to.name} gets its value.`)
      }
    } else if (s.kind === 'if') {
      const off = label()
      jump(s.test, false, off, `The test is turned round: when ${infix(s.test)} is false, jump over the body.`)
      all(s.then)
      if (!s.else) return put(off)
      const end = label()
      add(`goto ${end}`, { kind: 'goto', to: end }, 'The first branch must not run into the else part.')
      put(off)
      all(s.else)
      put(end)
    } else if (s.kind === 'while') {
      const top = label(), end = label()
      put(top)
      jump(s.test, false, end, `The test comes before the body. When ${infix(s.test)} is false, the loop is left.`)
      all(s.body)
      add(`goto ${top}`, { kind: 'goto', to: top }, 'After the body the test must be made again.')
      put(end)
    } else {
      const top = label()
      put(top)
      all(s.body)
      jump(s.test, !s.until, top, s.until ? `Until: go back while ${infix(s.test)} is false.` : `Go back to the body while ${infix(s.test)} is true.`)
    }
  }
  all(prog)
  add('next', { kind: 'end' }, 'Whatever follows the statement starts here.')
  // Labels on one line are one label; they are numbered from the first line on.
  const name: Record<string, string> = {}
  let n = 0
  const used = new Set(out.flatMap((i) => (i.do.kind === 'if' || i.do.kind === 'goto' ? [i.do.to] : [])))
  for (const i of out) {
    const here = i.labels.filter((l) => used.has(l))
    if (here.length) {
      const l = `L${++n}`
      for (const x of here) name[x] = l
      i.labels = [l]
    } else i.labels = []
  }
  for (const i of out)
    if (i.do.kind === 'if' || i.do.kind === 'goto') {
      i.text = i.text.replace(i.do.to, name[i.do.to])
      i.do.to = name[i.do.to]
    }
  return out
}

const calc = (a: number, op: string, b: number): number => {
  switch (op) {
    case '+': return a + b
    case '-': return a - b
    case '*': return a * b
    case '/': return b === 0 ? NaN : Math.trunc(a / b)
    case '^': return a ** b
    case '<': return +(a < b)
    case '>': return +(a > b)
    case '<=': return +(a <= b)
    case '>=': return +(a >= b)
    case '==': return +(a === b)
    case '!=': return +(a !== b)
    case 'and': return a && b ? 1 : 0
    case 'or': return a || b ? 1 : 0
  }
  throw new Error(`${op} cannot be calculated here.`)
}
export type Values = Record<string, number>
const look = (env: Values, x: string) => {
  if (/^\d+$/.test(x)) return Number(x)
  if (!(x in env)) throw new Error(`Give ${x} a value first.`)
  return env[x]
}
/** Does one line that sets a name, and gives the value. */
export function doLine(l: Line, env: Values): number {
  const v = l.op === '=' ? look(env, l.a) : l.op === 'uminus' ? -look(env, l.a) : l.op === 'not' ? +!look(env, l.a) : calc(look(env, l.a), l.op, look(env, l.b))
  if (!Number.isFinite(v)) throw new Error('A division by 0 happens.')
  env[l.to] = v
  return v
}
/** Runs labelled code: the lines in the order they run, with the values after each. */
export function runCode(code: Instr[], start: Values = {}, most = 200): { at: number; env: Values; jumped: boolean }[] {
  const env = { ...start }
  const at = (l: string) => code.findIndex((i) => i.labels.includes(l))
  const rows: { at: number; env: Values; jumped: boolean }[] = []
  let pc = 0
  while (rows.length < most) {
    const { do: d } = code[pc]
    const was = pc
    let jumped = false
    if (d.kind === 'end') {
      rows.push({ at: pc, env: { ...env }, jumped })
      return rows
    }
    if (d.kind === 'set') {
      doLine(d.line, env)
      pc++
    } else {
      jumped = d.kind === 'goto' || !!calc(look(env, d.a), d.op, look(env, d.b))
      pc = jumped ? at(d.to) : pc + 1
    }
    rows.push({ at: was, env: { ...env }, jumped })
  }
  throw new Error(`It is still running after ${most} lines.`)
}

/* ------------------------------------------------------------ static single assignment */

/** One statement of a block without jumps: x = y, x = y op z, x = op y. */
export interface Assign {
  to: string
  op: string
  args: string[]
}
export function assigns(text: string): Assign[] {
  return text
    .split(/[\n;]/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const n = parse(l)
      if (n.op !== '=' || !isLeaf(n.kids[0])) throw new Error(`“${l}” is not of the form x = y + z.`)
      const r = n.kids[1]
      if (!isLeaf(r) && !r.kids.every(isLeaf)) throw new Error(`“${l}” has more than one operator.`)
      return { to: n.kids[0].name!, op: r.op, args: isLeaf(r) ? [r.name!] : r.kids.map((k) => k.name!) }
    })
}
const line = (to: string, op: string, args: string[]) => `${to} = ${op === '' ? args[0] : args.length === 1 ? `${op === 'uminus' ? '-' : 'not '}${args[0]}` : args.join(` ${op} `)}`
export const assignText = (a: Assign) => line(a.to, a.op, a.args)
/** Each line in SSA form. A variable that is read before it is written, and written later, comes in as version 0; one that is never written keeps its name. */
export function ssa(code: Assign[]): { text: string; to: string; args: string[] }[] {
  const written = new Set(code.map((a) => a.to))
  const at: Record<string, number> = {}
  const name = (x: string) => (/^\d/.test(x) || !written.has(x) ? x : `${x}${at[x] ?? 0}`)
  return code.map((a) => {
    const args = a.args.map(name)
    at[a.to] = (at[a.to] ?? 0) + 1
    const to = `${a.to}${at[a.to]}`
    return { text: line(to, a.op, args), to, args }
  })
}
/** The names an SSA form uses: one for each assignment, and one for each value that comes in. */
export function names(code: Assign[]): { made: string[]; came: string[] } {
  const rows = ssa(code)
  const made = rows.map((r) => r.to)
  return { made, came: [...new Set(rows.flatMap((r) => r.args))].filter((x) => !/^\d/.test(x) && !made.includes(x)) }
}

/** SSA of a program with branches and loops: the lines, a φ where two versions of a variable meet. */
export interface Phi {
  text: string
  indent: number
  phi?: boolean
  why: string
}
export function ssaProgram(prog: Stmt[]): Phi[] {
  const out: Phi[] = []
  const last: Record<string, number> = {}
  const fresh = (x: string) => `${x}${(last[x] = (last[x] ?? 0) + 1)}`
  type Now = Record<string, string>
  const read = (n: Node, now: Now): Node => (isLeaf(n) ? { ...n, name: now[n.name!] ?? n.name } : { ...n, kids: n.kids.map((k) => read(k, now)) })
  const writes = (l: Stmt[]): string[] => [...new Set(l.flatMap((s) => (s.kind === 'set' ? [s.e.kids[0].name!] : s.kind === 'if' ? [...writes(s.then), ...writes(s.else ?? [])] : writes(s.body))))]
  const all = (l: Stmt[], now: Now, d: number): Now => l.reduce((n, s) => one(s, n, d), now)
  const loop = (body: Stmt[], now: Now, d: number, rest: (n: Now) => Now) => {
    const at = out.length
    const turn = writes(body).filter((x) => x in now)
    const inside = { ...now }
    for (const x of turn) inside[x] = fresh(x)
    const heads = turn.map((x) => ({ x, name: inside[x], before: now[x] }))
    const end = rest(inside)
    out.splice(at, 0, ...heads.map((h): Phi => ({ text: `${h.name} = φ(${h.before}, ${end[h.x]})`, indent: d, phi: true, why: `${h.x} comes from before the loop the first time, and from its last write in the body after that.` })))
    return { inside, end }
  }
  const one = (s: Stmt, now: Now, d: number): Now => {
    if (s.kind === 'set') {
      const right = infix(read(s.e.kids[1], now))
      const to = s.e.kids[0].name!
      const mine = fresh(to)
      out.push({ text: `${mine} = ${right}`, indent: d, why: `Every write makes a new name, here ${mine}.` })
      return { ...now, [to]: mine }
    }
    if (s.kind === 'if') {
      out.push({ text: `if (${infix(read(s.test, now))})`, indent: d, why: 'The test reads the versions of this moment.' })
      const a = all(s.then, now, d + 1)
      if (s.else) out.push({ text: 'else', indent: d, why: 'The other path starts from the versions before the if.' })
      const b = s.else ? all(s.else, now, d + 1) : now
      const both = { ...now }
      for (const x of writes([s])) {
        if (a[x] === b[x] || !(x in a) || !(x in b)) continue
        both[x] = fresh(x)
        out.push({ text: `${both[x]} = φ(${a[x]}, ${b[x]})`, indent: d, phi: true, why: `Two versions of ${x} meet here. φ takes the one of the path that was used.` })
      }
      return both
    }
    if (s.kind === 'while') {
      return loop(s.body, now, d, (inside) => {
        out.push({ text: `while (${infix(read(s.test, inside))})`, indent: d, why: 'The test runs on every turn, so it reads the φ names.' })
        return all(s.body, inside, d + 1)
      }).inside
    }
    return loop(s.body, now, d, (inside) => {
      const end = all(s.body, inside, d)
      out.push({ text: `${s.until ? 'until' : 'again while'} (${infix(read(s.test, end))})`, indent: d, why: 'The test comes after the body and reads its newest versions.' })
      return end
    }).end
  }
  all(prog, {}, 0)
  return out
}

/* ------------------------------------------------------------ arrays */

/** How many bytes one step of each index moves, first index first. */
export function strides(sizes: number[], bytes: number, byRow = true): number[] {
  return sizes.map((_, i) => bytes * (byRow ? sizes.slice(i + 1) : sizes.slice(0, i)).reduce((p, s) => p * s, 1))
}
/** The code that finds an element of an array stored row by row, with the multipliers worked out by the compiler. */
export function arrayCode(name: string, sizes: number[], bytes: number, index: string[]): string[] {
  const s = strides(sizes, bytes)
  const out = index.map((x, i) => `t${i + 1} = ${x} * ${s[i]}`)
  let at = 't1'
  for (let i = 1; i < index.length; i++) {
    const t = `t${out.length + 1}`
    out.push(`${t} = ${at} + t${i + 1}`)
    at = t
  }
  out.push(`t${out.length + 1} = ${name}[${at}]`)
  return out
}
/** What the pictures call an operator (the tokens keep uminus). */
export const NAMEOF = (o: string) => (o === 'uminus' ? 'minus' : o)
