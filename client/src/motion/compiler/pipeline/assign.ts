/*
  Nexora Motion, compiler, chapter 1: one assignment through every phase. The names hold real numbers, as in the
  textbooks' `position = initial + rate * 60`. Checked against _checks/cd/_lib01.py.
*/
import { scan, type Piece } from '../lexer/scan.ts'

export interface Node {
  op?: string
  /** A leaf: a name or a constant. */
  leaf?: string
  type: 'int' | 'real'
  kids: Node[]
}
export interface Phases {
  tokens: Piece[]
  /** The symbol table: names in the order the scanner meets them. */
  names: string[]
  target: string
  tree: Node
  checked: Node
  code: string[]
  better: string[]
  machine: string[]
}

export function readAssignment(line: string): Pick<Phases, 'tokens' | 'names' | 'target' | 'tree'> {
  const { tokens: all, stuck } = scan(line, 'c')
  if (stuck) throw new Error(stuck.why)
  const tokens = all[all.length - 1]?.text === ';' ? all.slice(0, -1) : all
  if (tokens[0]?.kind !== 'name' || tokens[1]?.text !== '=') throw new Error('Write an assignment: a name, then =, then an expression.')
  let i = 2
  const names: string[] = []
  if (tokens.some((t) => /^(t|R)\d+$/.test(t.text))) throw new Error('Names such as t1 and R1 are kept for the compiler. Choose another one.')
  const known = (t: string) => {
    if (!names.includes(t)) names.push(t)
  }
  known(tokens[0].text)
  const atom = (): Node => {
    const t = tokens[i++]
    if (!t) throw new Error('An operand is missing at the end.')
    if (t.text === '(') {
      const x = sum()
      if (tokens[i++]?.text !== ')') throw new Error('One bracket is never closed.')
      return x
    }
    if (t.kind === 'name') {
      known(t.text)
      return { leaf: t.text, type: 'real', kids: [] }
    }
    if (t.kind === 'number' && !/[xXeE]/.test(t.text)) return { leaf: t.text, type: t.text.includes('.') ? 'real' : 'int', kids: [] }
    throw new Error(`An operand is expected where ${t.text} stands.`)
  }
  const level = (ops: string[], next: () => Node) => (): Node => {
    let l = next()
    while (ops.includes(tokens[i]?.text ?? '')) {
      const op = tokens[i++].text
      const r = next()
      l = { op, type: l.type === 'int' && r.type === 'int' ? 'int' : 'real', kids: [l, r] }
    }
    return l
  }
  const sum: () => Node = level(['+', '-'], level(['*', '/'], atom))
  const tree = sum()
  if (tokens[i]) throw new Error(`Only +, -, *, / and brackets are used here, not ${tokens[i].text}.`)
  return { tokens, names, target: tokens[0].text, tree }
}

const toFloat = (n: Node): Node => (n.type === 'real' ? n : { op: 'real', type: 'real', kids: [n] })
/** The type checker's tree: a whole number that meets a real one is converted. */
function convert(n: Node): Node {
  if (n.leaf !== undefined) return n
  const kids = n.kids.map(convert)
  return { ...n, kids: n.type === 'real' ? kids.map(toFloat) : kids }
}

type Line = { to: string; op: string; a: string; b?: string }
const print = (l: Line) => (l.op === '=' ? `${l.to} = ${l.a}` : l.op === 'real' ? `${l.to} = real(${l.a})` : `${l.to} = ${l.a} ${l.op} ${l.b}`)
const real = (t: string) => (t.includes('.') ? t : `${t}.0`)
const constant = (t: string) => /^\d/.test(t)

export function throughPhases(line: string): Phases {
  const { tokens, names, target, tree } = readAssignment(line)
  const checked = toFloat(convert(tree))
  const lines: Line[] = []
  let n = 0
  const emit = (x: Node): string => {
    if (x.leaf !== undefined) return x.leaf
    const args = x.kids.map(emit)
    const to = `t${++n}`
    lines.push({ to, op: x.op!, a: args[0], b: args[1] })
    return to
  }
  const last = emit(checked)
  lines.push({ to: target, op: '=', a: last })

  // Better code: conversions of constants are done now, constants are folded, and the last copy goes.
  const value = new Map<string, string>()
  const kept: Line[] = []
  for (const l of lines) {
    const a = value.get(l.a) ?? l.a
    const b = l.b === undefined ? undefined : (value.get(l.b) ?? l.b)
    if (l.op === 'real' && constant(a)) value.set(l.to, real(a))
    else if (b !== undefined && constant(a) && constant(b) && !(l.op === '/' && Number(b) === 0 && b.includes('.'))) {
      const whole = !a.includes('.') && !b.includes('.')
      const [x, y] = [Number(a), Number(b)]
      if (whole && l.op === '/' && y === 0) throw new Error('A division by 0 has no value.')
      const v = l.op === '+' ? x + y : l.op === '-' ? x - y : l.op === '*' ? x * y : whole ? Math.trunc(x / y) : x / y
      if (whole && (v < 0 || String(v).length > 7)) throw new Error('Use smaller constants, and none that give a negative number.')
      if (v < 0 || String(v).length > 7) kept.push({ ...l, a, b })
      else value.set(l.to, whole ? String(v) : real(String(v)))
    } else kept.push({ ...l, a, b })
  }
  const tail = kept[kept.length - 1]
  const before = kept[kept.length - 2]
  if (before && tail.op === '=' && tail.a === before.to) {
    kept.pop()
    before.to = target
  }
  // The temporaries are numbered again from 1.
  const again = new Map<string, string>()
  const temp = (t: string) => (/^t\d+$/.test(t) && !names.includes(t) ? (again.get(t) ?? (again.set(t, `t${again.size + 1}`), again.get(t)!)) : t)
  for (const l of kept) {
    l.a = temp(l.a)
    if (l.b !== undefined) l.b = temp(l.b)
    l.to = temp(l.to)
  }

  const machine: string[] = []
  const reg = new Map<string, string>()
  let r = 0
  const load = (t: string) => {
    if (reg.has(t)) return reg.get(t)!
    const to = `R${++r}`
    machine.push(`LDF ${to}, ${constant(t) ? `#${real(t)}` : t}`)
    return to
  }
  const operand = (t: string) => (constant(t) ? `#${real(t)}` : load(t))
  const OPS: Record<string, string> = { '+': 'ADDF', '-': 'SUBF', '*': 'MULF', '/': 'DIVF' }
  for (const l of kept) {
    const a = load(l.a)
    if (l.op !== '=') {
      const b = operand(l.b!)
      machine.push(`${OPS[l.op]} ${a}, ${a}, ${b}`)
    }
    reg.set(l.to, a)
  }
  machine.push(`STF ${target}, ${reg.get(target)}`)
  return { tokens, names, target, tree, checked, code: lines.map(print), better: kept.map(print), machine }
}
