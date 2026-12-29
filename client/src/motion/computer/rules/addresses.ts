/*
  One statement on five kinds of machine: three, two, one and no address in an
  instruction, and load-store. Writes the program and runs it. No drawing here.
  The second engine is content/gate-notes/_checks/coa/_isa.py.
*/
export type Style = '3' | '2' | '1' | '0' | 'ls'
export type Tree = string | { op: string; a: Tree; b: Tree }

export interface Instr { op: string; args: string[] }
export interface Ran extends Instr {
  text: string
  /** Names in memory it reads, in order, and the one it writes. */
  reads: string[]
  write?: string
  /** Numbers that go into the ALU, and what comes out. */
  alu?: { a: number; b: number; out: number }
  /** The registers, the accumulator (AC) or the stack (S1 is the lowest) after it. */
  inside: Record<string, number>
  mem: Record<string, number>
}

const NAME: Record<string, string> = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '^': 'POW' }
const PRIORITY: Record<string, number> = { '+': 1, '-': 1, '*': 2, '^': 3 }
const swaps = (op: string) => op === '+' || op === '*'

/** `Z = (X + Y) * W`. ^ binds from the right, all others from the left. */
export function parse(src: string): { to: string; tree: Tree } {
  const m = /^\s*([A-Z])\s*=(.+)$/.exec(src)
  if (!m) throw new Error('Write a statement such as: Z = X + Y')
  const ts = m[2].match(/[A-Z]|[-+*^()]|\S/g) ?? []
  let i = 0
  const leaf = (): Tree => {
    const t = ts[i++]
    if (t === '(') {
      const e = from(1)
      if (ts[i++] !== ')') throw new Error('A bracket is not closed.')
      return e
    }
    if (!t || !/^[A-Z]$/.test(t)) throw new Error('Use capital letters as names, with + - * ^ and brackets.')
    return t
  }
  const from = (least: number): Tree => {
    let a = leaf()
    while (PRIORITY[ts[i]] >= least) {
      const op = ts[i++]
      a = { op, a, b: from(op === '^' ? 3 : PRIORITY[op] + 1) }
    }
    return a
  }
  const tree = from(1)
  if (i < ts.length) throw new Error(`“${ts[i]}” is not expected there.`)
  return { to: m[1], tree }
}
export const namesIn = (t: Tree): string[] => (typeof t === 'string' ? [t] : [...new Set([...namesIn(t.a), ...namesIn(t.b)])])

/** The program for one statement. Values that wait are kept in registers, or in memory as T1, T2 where there is no second register. `reuse`: a register that is no longer needed is taken again. */
export function compile(src: string, style: Style, reuse = false): Instr[] {
  const { to, tree } = parse(src)
  const out: Instr[] = []
  const put = (op: string, ...args: string[]) => void out.push({ op, args })
  const busy = new Set<string>()
  let temps = 0
  const reg = () => {
    let n = 1
    while (busy.has(`R${n}`)) n++
    busy.add(`R${n}`)
    return `R${n}`
  }
  const free = (...rs: string[]) => void (reuse && rs.forEach((r) => busy.delete(r)))
  if (style === '0') {
    const go = (t: Tree): void => {
      if (typeof t === 'string') return put('PUSH', t)
      go(t.a)
      go(t.b)
      put(NAME[t.op])
    }
    go(tree)
    put('POP', to)
  } else if (style === '1') {
    const go = (t: Tree): void => {
      if (typeof t === 'string') return put('LOAD', t)
      if (typeof t.b === 'string') {
        go(t.a)
        return put(NAME[t.op], t.b)
      }
      if (typeof t.a === 'string' && swaps(t.op)) {
        go(t.b)
        return put(NAME[t.op], t.a)
      }
      go(t.b)
      const T = `T${++temps}`
      put('STORE', T)
      go(t.a)
      put(NAME[t.op], T)
    }
    go(tree)
    put('STORE', to)
  } else if (style === '2') {
    const go = (t: Tree): string => {
      if (typeof t === 'string') {
        const r = reg()
        put('MOV', r, t)
        return r
      }
      const a = go(t.a)
      const b = typeof t.b === 'string' ? t.b : go(t.b)
      put(NAME[t.op], a, b)
      free(b)
      return a
    }
    put('MOV', to, go(tree))
  } else {
    const load = style === 'ls'
    const go = (t: Tree, top = false): string => {
      if (typeof t === 'string') {
        if (!load) return t
        const r = reg()
        put('LOAD', r, t)
        return r
      }
      const [a, b] = [go(t.a), go(t.b)]
      free(a, b)
      const r = top && !load ? to : reg()
      put(NAME[t.op], r, a, b)
      return r
    }
    const r = go(tree, true)
    if (load) put('STORE', to, r)
    else if (typeof tree === 'string') put('MOV', to, r)
  }
  return out
}

const calc = (op: string, a: number, b: number) => (op === 'ADD' ? a + b : op === 'SUB' ? a - b : op === 'MUL' ? a * b : a ** b)

export function execute(program: Instr[], style: Style, start: Record<string, number>): Ran[] {
  const mem = { ...start }
  const inside: Record<string, number> = {}
  const stack: number[] = []
  return program.map(({ op, args }) => {
    const reads: string[] = []
    let write: string | undefined
    let alu: Ran['alu']
    const get = (n: string) => {
      if (/^R\d/.test(n)) return inside[n]
      reads.push(n)
      return mem[n]
    }
    const set = (n: string, v: number) => {
      if (/^R\d|^AC$/.test(n)) inside[n] = v
      else mem[(write = n)] = v
    }
    const work = (a: number, b: number) => (alu = { a, b, out: calc(op, a, b) }).out
    if (style === '0') {
      if (op === 'PUSH') stack.push(get(args[0]))
      else if (op === 'POP') set(args[0], stack.pop()!)
      else {
        const b = stack.pop()!
        stack.push(work(stack.pop()!, b))
      }
      for (const k of Object.keys(inside)) delete inside[k]
      stack.forEach((v, i) => (inside[`S${i + 1}`] = v))
    } else if (style === '1') {
      if (op === 'LOAD') set('AC', get(args[0]))
      else if (op === 'STORE') set(args[0], inside.AC)
      else set('AC', work(inside.AC, get(args[0])))
    } else if (op === 'MOV' || op === 'LOAD' || op === 'STORE') set(args[0], get(args[1]))
    else if (args.length === 2) set(args[0], work(get(args[0]), get(args[1])))
    else set(args[0], work(get(args[1]), get(args[2])))
    return { op, args, text: `${op} ${args.join(', ')}`.trim(), reads, write, alu, inside: { ...inside }, mem: { ...mem } }
  })
}
/** Crossings of the bus for data; fetching the instructions comes on top. */
export const dataTrips = (rs: Ran[]) => rs.reduce((n, r) => n + r.reads.length + (r.write ? 1 : 0), 0)
