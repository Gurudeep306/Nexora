/*
  Nexora Motion, compiler: registers for one expression. The label of a tree
  (Sethi and Ullman), and the code written from it. Checked against
  content/gate-notes/_checks/cd/_lib13.py by tests/compiler-flow.test.js; there
  the labels are checked again by trying every order of loads and operations.
*/
export interface Node {
  id: number
  /** An operator, a variable or a number. */
  sym: string
  kids: [Node, Node] | null
}
/**
 * Which operands an operation takes.
 * load: both in registers, or a number. right: the second may stay in memory (OP R, m).
 * left: the first may stay in memory (OP m, R).
 */
export type Machine = 'load' | 'right' | 'left'
export type Order = 'best' | 'left' | 'right'

const RANK: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 }

export function readExpr(text: string, most = 6): Node {
  const toks = text.replace(/\*\*/g, '^').match(/[A-Za-z]\w*|\d+|[-+*/^()]|\S/g) ?? []
  let at = 0
  let id = 0
  const atom = (): Node => {
    const t = toks[at++]
    if (t === '(') {
      const n = level(1)
      if (toks[at++] !== ')') throw new Error('A bracket is not closed.')
      return n
    }
    if (t === undefined) throw new Error('The expression stops too early.')
    if (!/^\w+$/.test(t)) throw new Error(`${t} is not expected here. Use names, numbers, + - * / ^ and brackets.`)
    return { id: id++, sym: t, kids: null }
  }
  const level = (min: number): Node => {
    let l = atom()
    while (RANK[toks[at]] >= min) {
      const op = toks[at++]
      const r = level(op === '^' ? RANK[op] : RANK[op] + 1)
      l = { id: id++, sym: op, kids: [l, r] }
    }
    return l
  }
  const root = level(1)
  if (at < toks.length) throw new Error(`${toks[at]} is not expected here.`)
  if (!root.kids) throw new Error('Write at least one operation.')
  if (leaves(root).length > most) throw new Error(`Use at most ${most} operands.`)
  return root
}
export const leaves = (n: Node): Node[] => (n.kids ? n.kids.flatMap(leaves) : [n])
/** The operations, each after its operands. */
export const inner = (n: Node): Node[] => (n.kids ? [...n.kids.flatMap(inner), n] : [])
export const isNumber = (n: Node) => !n.kids && /^\d/.test(n.sym)
export const say = (n: Node, top = true): string => (n.kids ? (top ? '' : '(') + `${say(n.kids[0], false)} ${n.sym} ${say(n.kids[1], false)}` + (top ? '' : ')') : n.sym)

/** Can this operand be used where it is, without a register? */
export function direct(n: Node, side: 0 | 1, m: Machine): boolean {
  if (n.kids) return false
  if (m === 'load') return isNumber(n)
  return m === 'right' ? side === 1 : side === 0
}
/** Are both operands direct? Then one of them is loaded all the same. */
const both = (n: Node, m: Machine) => direct(n.kids![0], 0, m) && direct(n.kids![1], 1, m)

/** What a child asks for as an operand: 0 when it is used where it is. */
export const asks = (p: Node, side: 0 | 1, m: Machine, o: Order = 'best'): number => (direct(p.kids![side], side, m) && !(side === 0 && both(p, m)) ? 0 : need(p.kids![side], m, o))

/** The fewest registers for the tree, without storing anything on the way. */
export function need(n: Node, m: Machine, o: Order = 'best'): number {
  if (!n.kids) return 1
  const l = asks(n, 0, m, o)
  const r = asks(n, 1, m, o)
  if (!l || !r) return Math.max(l, r)
  if (o === 'left') return Math.max(l, r + 1)
  if (o === 'right') return Math.max(r, l + 1)
  return l === r ? l + 1 : Math.max(l, r)
}

export interface Op {
  text: string
  kind: 'load' | 'store' | 'op'
  /** The tree node this line finishes (for a load, the leaf; for a store, the value put away). */
  node: Node
  /** Which node each register holds after the line. */
  regs: (Node | null)[]
  /** The values in memory temporaries after the line. */
  temps: Record<string, Node>
}
const NAMES: Record<string, string> = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV', '^': 'POW' }

/** Code for the tree with k registers. When they run out, a value is stored in T1, T2, … and read back. */
export function emit(root: Node, m: Machine, k: number, o: Order = 'best', save?: string): Op[] {
  const out: Op[] = []
  const regs: (Node | null)[] = Array.from({ length: k }, () => null)
  const temps: Record<string, Node> = {}
  let t = 0
  const line = (text: string, kind: Op['kind'], node: Node) => out.push({ text, kind, node, regs: [...regs], temps: { ...temps } })
  const free = () => regs.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0)
  const load = (from: string, node: Node) => {
    const r = free()[0]
    if (r === undefined) throw new Error('This machine needs more registers for that.')
    regs[r] = node
    line(`LOAD R${r + 1}, ${from}`, 'load', node)
    return r
  }
  const store = (r: number) => {
    const name = `T${++t}`
    const node = regs[r]!
    temps[name] = node
    regs[r] = null
    line(`STORE ${name}, R${r + 1}`, 'store', node)
    return name
  }
  /** Leaves the value of n in a register and says which. */
  const value = (n: Node): number => {
    if (!n.kids) return load(isNumber(n) ? `#${n.sym}` : n.sym, n)
    const [a, b] = n.kids
    const word = (x: Node) => (isNumber(x) ? `#${x.sym}` : x.sym)
    const la = asks(n, 0, m, o)
    const lb = asks(n, 1, m, o)
    let x: string
    let y: string
    let held: number[]
    if (!la || !lb) {
      const r = value(la ? a : b)
      held = [r]
      x = la ? `R${r + 1}` : word(a)
      y = la ? word(b) : `R${r + 1}`
    } else {
      const first: 0 | 1 = o === 'left' ? 0 : o === 'right' ? 1 : lb > la ? 1 : 0
      const [p, q] = first ? [b, a] : [a, b]
      const rp = value(p)
      // The first value waits in its register if the second side still has enough of them.
      const put = free().length < Math.min(first ? la : lb, k) ? store(rp) : null
      let rq = value(q)
      // The operand that may stay in memory on this machine: the second for OP R, m, the first for OP m, R.
      const mem = m === 'right' ? 1 : m === 'left' ? 0 : -1
      let P = `R${rp + 1}`
      held = put ? [rq] : [rp, rq]
      let Q = `R${rq + 1}`
      if (put && mem === first) P = put
      else if (put) {
        if (!free().length) {
          if (mem < 0) throw new Error('A load-store machine needs at least 2 registers.')
          Q = store(rq)
          held = []
        }
        rq = load(put, p)
        P = `R${rq + 1}`
        held.push(rq)
      }
      ;[x, y] = first ? [Q, P] : [P, Q]
    }
    // The result takes the first operand's register, or the only one there is.
    const to = held.find((r) => `R${r + 1}` === (m === 'left' ? y : x)) ?? held[0]
    for (const r of held) regs[r] = null
    regs[to] = n
    const op = NAMES[n.sym]
    line(m === 'load' ? `${op} R${to + 1}, ${x}, ${y}` : `${op} ${x}, ${y}`, 'op', n)
    return to
  }
  const r = value(root)
  if (save) {
    line(`STORE ${save}, R${r + 1}`, 'store', root)
  }
  return out
}
