/*
  Live chips: from a formula or a truth table to gates, and from a gate to what
  it is made of. No drawing and no time here; the notes build loads it in Node.

    F = AB + C'        and, or, not         A ^ B      exclusive or
    F = nand(A, B)     any gate by name     G = A+B; F = GC   one gate after another
*/
import { PARTS, type Board } from './parts.ts'

export type Bit = 0 | 1
export type Op = 'not' | 'buf' | 'and' | 'or' | 'nand' | 'nor' | 'xor' | 'xnor'
/** A gate, or a block of gates (parts.ts). */
export type Kind = Op | (string & {})
/** Goes in: an input of the circuit, another gate, or the constant "0" or "1". A gate's result has the gate's id; a block names each of its results in `out`. */
export interface Gate { id: string; op: Kind; in: string[]; out?: string[] }
/** `board`: where everything stands, when it is not worked out by place.ts. */
export interface Circuit { ins: string[]; gates: Gate[]; outs: { name: string; from: string }[]; board?: Board; /** The names that a formula gave to its gates. */ names?: Record<string, string>; /** Which group of a Karnaugh map a gate stands for. */ marks?: Record<string, number>; /** It has loops, so it remembers. What these nets hold at first; a flip-flop is told by its Q alone. */ loop?: Record<string, Bit> }
export type Form = 'plain' | 'nand' | 'nor'

export const NAME: Record<Op, string> = { not: 'NOT', buf: 'Buffer', and: 'AND', or: 'OR', nand: 'NAND', nor: 'NOR', xor: 'XOR', xnor: 'XNOR' }
/** The most inputs a gate of this course has, and the most a formula may have. */
export const FAN = 8
export const MOST_INS = 5
export const MOST_GATES = 28

export function gate(op: Kind, v: Bit[]): Bit {
  const all = v.every(Boolean), some = v.some(Boolean), odd = v.filter(Boolean).length % 2 === 1
  const r = { not: !v[0], buf: !!v[0], and: all, nand: !all, or: some, nor: !some, xor: odd, xnor: !odd }[op as Op]
  return r ? 1 : 0
}

/* ------------------------------------------------------------------ formulas */

type Tree = string | { op: Op; of: Tree[] }
const NOT = (t: Tree): Tree => (typeof t === 'object' && t.op === 'not' ? t.of[0] : { op: 'not', of: [t] })

function tokens(text: string, known: Set<string>): string[] {
  const out: string[] = []
  let s = text.replace(/[·.*&]/g, '*').replace(/[|∨]/g, '+').replace(/⊕/g, '^').replace(/⊙/g, '~').replace(/[’′]/g, "'")
  while ((s = s.trimStart())) {
    const word = /^[a-z]+(?=\s*\()/.exec(s)?.[0] ?? [...known].sort((a, b) => b.length - a.length).find((k) => s.startsWith(k)) ?? /^[A-Za-z01+*^~'(),]/.exec(s)?.[0]
    if (!word) throw new Error(`“${s[0]}” does not belong in a formula. Use letters, + for OR, ' for NOT, ^ for XOR.`)
    out.push(word)
    s = s.slice(word.length)
  }
  return out
}

function parse(text: string, known: Set<string>): Tree {
  const t = tokens(text, known)
  let i = 0
  const many = (op: Op, next: () => Tree, more: () => boolean): Tree => {
    const of = [next()]
    while (more()) of.push(next())
    if (of.length === 1) return of[0]
    // A OR (B OR C) is one gate; exclusive ors stay gates with two inputs.
    if (op === 'xor' || op === 'xnor') return of.reduce((a, b) => ({ op, of: [a, b] }))
    if (of.length > FAN) throw new Error(`At most ${FAN} inputs go into one gate here.`)
    return { op, of }
  }
  const take = (c: string) => (t[i] === c ? (i++, true) : false)
  const or = (): Tree => many('or', xor, () => take('+'))
  const xor = (): Tree => many('xor', same, () => take('^'))
  const same = (): Tree => many('xnor', and, () => take('~'))
  const and = (): Tree => many('and', one, () => take('*') || (i < t.length && !"+^~),'".includes(t[i])))
  const one = (): Tree => {
    const w = t[i++]
    if (w === undefined) throw new Error('The formula stops too early.')
    let r: Tree
    if (w === '(') {
      r = or()
      if (!take(')')) throw new Error('A bracket is not closed.')
    } else if (/^[a-z]{2,}$/.test(w) && !known.has(w)) {
      if (!Object.hasOwn(NAME, w)) throw new Error(`There is no gate “${w}”.`)
      i++
      const of = [or()]
      while (take(',')) of.push(or())
      if (!take(')')) throw new Error('A bracket is not closed.')
      const op = w as Op
      if ((op === 'not' || op === 'buf') !== (of.length === 1)) throw new Error(`${NAME[op]} has ${of.length === 1 ? 'at least two inputs' : 'one input'}.`)
      if (of.length > ((op === 'xor' || op === 'xnor') ? 2 : FAN)) throw new Error(`That is too many inputs for one ${NAME[op]} here.`)
      r = { op, of }
    } else if (/^[A-Za-z01]/.test(w)) r = known.has(w) || w === '0' || w === '1' ? w : w.toUpperCase()
    else throw new Error(`“${w}” stands where a letter should be.`)
    while (take("'")) r = NOT(r)
    return r
  }
  if (!t.length) throw new Error('Write a formula, such as AB + C’.')
  const r = or()
  if (i < t.length) throw new Error(`“${t[i]}” stands where it cannot.`)
  return r
}

const nots = (op: 'nand' | 'nor', t: Tree): Tree => (typeof t === 'object' && t.op === op && t.of.length === 2 && t.of[0] === t.of[1] ? t.of[0] : { op, of: [t, t] })
/** The same function from one kind of gate. Two NOTs in a row are left out. */
function only(op: 'nand' | 'nor', t: Tree): Tree {
  if (typeof t === 'string') return t
  const of = t.of.map((x) => only(op, x))
  const no = (x: Tree) => nots(op, x)
  const [own, other]: Op[] = op === 'nand' ? ['and', 'or'] : ['or', 'and']
  const four = (): Tree => {
    const m: Tree = { op, of }
    return { op, of: [{ op, of: [of[0], m] }, { op, of: [of[1], m] }] }
  }
  switch (t.op) {
    case 'buf': return of[0]
    case 'not': return no(of[0])
    case own: return no({ op, of })
    case other: return { op, of: of.map(no) }
    case 'nand': case 'nor': return t.op === op ? { op, of } : no({ op, of: of.map(no) })
    // Four gates make XOR from NAND, and XNOR from NOR.
    default: return (t.op === 'xor') === (op === 'nand') ? four() : no(four())
  }
}

/** Formulas, separated by ";", to gates. A letter that is not defined is an input. The same gate is never built twice. */
export function read(text: string, form: Form = 'plain', apart = false, most = MOST_INS, names: string[] = []): Circuit {
  const gates: Gate[] = []
  const known = new Map<string, string>()
  const seen = new Map<string, string>()
  const ins = new Set<string>()
  const outs: Circuit['outs'] = []
  const used = new Set<string>()
  let part = 0
  const build = (t: Tree): string => {
    if (typeof t === 'string') {
      const n = known.get(t)
      if (n) return used.add(t), n
      if (t !== '0' && t !== '1') ins.add(t)
      return t
    }
    const from = t.of.map(build)
    const key = `${apart ? part : ''}${t.op}(${[...from].sort()})`
    if (!seen.has(key)) {
      const id = `g${gates.length + 1}`
      gates.push({ id, op: t.op, in: from })
      seen.set(key, id)
    }
    return seen.get(key)!
  }
  for (const line of text.split(';').map((l) => l.trim()).filter(Boolean)) {
    const [, name, body] = /^([A-Za-z]\w*)\s*=(.*)$/s.exec(line) ?? [null, 'F', line]
    if (known.has(name)) throw new Error(`${name} is defined twice.`)
    const tree = parse(body, new Set([...known.keys(), ...names]))
    const id = build(form === 'plain' ? tree : only(form, tree))
    if (ins.has(name)) throw new Error(`${name} cannot be made from itself here.`)
    known.set(name, id)
    outs.push({ name, from: id })
    part++
  }
  if (!outs.length) throw new Error('Write a formula, such as AB + C’.')
  if (ins.size > most) throw new Error(`At most ${most} different letters, please.`)
  if (gates.length > MOST_GATES) throw new Error(`That needs ${gates.length} gates; at most ${MOST_GATES} fit here.`)
  return { ins: [...ins].sort(), gates, outs: outs.filter((o) => !used.has(o.name)), names: Object.fromEntries(outs.map((o) => [o.from, o.name])) }
}

/** A truth table to its formula: a product for every 1, or a sum for every 0. */
export function canonical(vars: string[], ones: number[], form: 'sop' | 'pos'): string {
  const rows = Array.from({ length: 2 ** vars.length }, (_, r) => r).filter((r) => ones.includes(r) === (form === 'sop'))
  if (!rows.length) return form === 'sop' ? '0' : '1'
  const bit = (r: number, i: number) => (r >> (vars.length - 1 - i)) & 1
  if (form === 'sop') return rows.map((r) => vars.map((v, i) => (bit(r, i) ? v : `${v}'`)).join('')).join(' + ')
  return rows.map((r) => `(${vars.map((v, i) => (bit(r, i) ? `${v}'` : v)).join(' + ')})`).join('')
}

/* ------------------------------------------------------------ what it does */

/** All nets, once everything has settled. */
export function settle(c: Circuit, at: Record<string, Bit>): Map<string, Bit> {
  const v = new Map<string, Bit>([['0', 0], ['1', 1], ...c.ins.map((i): [string, Bit] => [i, at[i] ?? 0])])
  if (loops(c)) return rest(c, at, begin(c, at)).nets
  if (!c.gates.some((g) => g.out)) {
    for (const g of c.gates) v.set(g.id, gate(g.op, g.in.map((n) => v.get(n)!)))
    return v
  }
  // Two blocks may wait for each other although none of their gates do: so gate by gate.
  const { gates, names } = flat(c)
  for (const g of gates) v.set(g.id, gate(g.op, g.in.map((n) => v.get(n)!)))
  return new Map([...v].filter(([n]) => n === '0' || n === '1' || c.ins.includes(n)).concat([...names].map(([n, id]) => [n, v.get(id)!])))
}
/** Is there a way from a gate back to itself? */
export const loops = (c: Circuit): boolean => !!c.loop || c.gates.some((g) => g.out && loops(inside(g.op, g.in.length)!))
/** The starting values of a circuit with loops, by the names that `flat` gives. */
export function begin(c: Circuit, at: Record<string, Bit>, held: Record<string, Bit> = c.loop!): Map<string, Bit> {
  const { gates, names } = flat(c)
  const v = new Map<string, Bit>([['0', 0], ['1', 1], ...gates.map((g): [string, Bit] => [g.id, 0])])
  const told = new Set<string>()
  const tell = (id: string, bit: Bit) => { v.set(id, bit); told.add(id) }
  for (const [net, bit] of Object.entries(held)) {
    const id = names.get(net)!
    const block = id.includes('/') ? id.slice(0, id.indexOf('/') + 1) : ''
    tell(id, bit)
    // Both latches of a flip-flop hold the same bit.
    if (block) for (const g of gates) if (g.id.startsWith(block)) { if (g.id.endsWith('/q')) tell(g.id, bit); else if (g.id.endsWith('/qn')) tell(g.id, bit ? 0 : 1) }
  }
  for (const n of c.ins) v.set(n, at[n] ?? 0)
  // First all other gates answer to what is held; only then may the latches move.
  for (let n = 0, calm = false; n < 60 && !calm; n++) {
    calm = true
    for (const g of gates) if (!told.has(g.id)) { const b = gate(g.op, g.in.map((x) => v.get(x)!)); if (b !== v.get(g.id)) { v.set(g.id, b); calm = false } }
  }
  return v
}
/** Gate after gate until nothing changes any more. `calm` is false when that never happens. */
export function rest(c: Circuit, at: Record<string, Bit>, was: Map<string, Bit>): { all: Map<string, Bit>; nets: Map<string, Bit>; calm: boolean } {
  const { gates, names } = flat(c)
  const all = new Map(was)
  all.set('0', 0).set('1', 1)
  for (const n of c.ins) all.set(n, at[n] ?? 0)
  let calm = false
  for (let n = 0; n < 90 && !calm; n++) {
    // All gates at the same moment, as in clock.ts: a counter whose flip-flops wake each other needs the order.
    const news = gates.map((g): [string, Bit] => [g.id, gate(g.op, g.in.map((x) => all.get(x)!))]).filter(([id, b]) => b !== all.get(id))
    for (const [id, b] of news) all.set(id, b)
    calm = !news.length
  }
  return { all, calm, nets: new Map([...['0', '1', ...c.ins].map((n): [string, Bit] => [n, all.get(n)!]), ...[...names].map(([n, id]): [string, Bit] => [n, all.get(id)!])]) }
}
const flats = new WeakMap<Circuit, { gates: Gate[]; names: Map<string, string> }>()
/** The same circuit from gates only, each after all that it waits for; and which gate makes each net of `c`. */
export function flat(c: Circuit): { gates: Gate[]; names: Map<string, string> } {
  const old = flats.get(c)
  if (old) return old
  const all: Gate[] = []
  const lay = (c: Circuit, path: string, given: Map<string, string>): Map<string, string> => {
    const names = new Map([['0', '0'], ['1', '1'], ...given])
    for (const g of c.gates) if (g.out) inside(g.op, g.in.length)!.outs.forEach((o, i) => names.set(g.out![i], maker(g, `${path}${g.id}/`, o.from)))
    else names.set(g.id, path + g.id)
    for (const g of c.gates) {
      const from = g.in.map((n) => names.get(n)!)
      if (!g.out) all.push({ id: path + g.id, op: g.op, in: from })
      else { const deep = inside(g.op, g.in.length)!; lay(deep, `${path}${g.id}/`, new Map(deep.ins.map((n, i) => [n, from[i]]))) }
    }
    return names
  }
  const names = lay(c, '', new Map(c.ins.map((n) => [n, n])))
  const by = new Map(all.map((g) => [g.id, g]))
  const done = new Set<string>()
  const gates: Gate[] = []
  const round = loops(c)
  const visit = (g: Gate, trail: Set<string>) => {
    if (done.has(g.id)) return
    if (trail.has(g.id) && round) return
    if (trail.has(g.id)) throw new Error(`${g.id} waits for itself.`)
    trail.add(g.id)
    for (const n of g.in) if (by.has(n)) visit(by.get(n)!, trail)
    done.add(g.id)
    gates.push(g)
  }
  for (const g of all) visit(g, new Set())
  const own = new Map([...names].filter(([n]) => n !== '0' && n !== '1' && !c.ins.includes(n)))
  flats.set(c, { gates, names: own })
  return { gates, names: own }
}
/** The gate deep inside a block that makes this net of it. */
export function maker(g: Gate, path: string, net: string): string {
  const c = inside(g.op, g.in.length)!
  const by = c.gates.find((x) => x.out?.includes(net))
  if (!by) return path + net
  const deep = inside(by.op, by.in.length)!
  return maker(by, `${path}${by.id}/`, deep.outs[by.out!.indexOf(net)].from)
}
export const row = (ins: string[], r: number): Record<string, Bit> => Object.fromEntries(ins.map((n, i) => [n, ((r >> (ins.length - 1 - i)) & 1) as Bit]))
/** table[row][output] */
export function table(c: Circuit): Bit[][] {
  return Array.from({ length: 2 ** c.ins.length }, (_, r) => {
    const v = settle(c, row(c.ins, r))
    return c.outs.map((o) => v.get(o.from)!)
  })
}
/** Gates on the longest way from an input to an output. */
export function depth(c: Circuit): number {
  const d = new Map<string, number>()
  const { gates, names } = flat(c)
  for (const g of gates) d.set(g.id, 1 + Math.max(...g.in.map((n) => d.get(n) ?? 0)))
  return Math.max(0, ...c.outs.map((o) => d.get(names.get(o.from)!) ?? 0))
}

/* ------------------------------------------------------------ what is inside */

const made = new Map<string, Circuit | null>()
/** A gate opened: the smaller gates in it, or null when it is made of transistors directly. */
export function inside(op: Kind, n: number): Circuit | null {
  if (Object.hasOwn(PARTS, op)) return PARTS[op].circuit
  const key = `${op}${n}`
  if (!made.has(key)) made.set(key, open(op as Op, n))
  return made.get(key)!
}
function open(op: Op, n: number): Circuit | null {
  if (op === 'not' || ((op === 'nand' || op === 'nor') && n <= 4)) return null
  const v = [...'ABCDEGHJ'].slice(0, n) // F is what comes out
  const half = Math.ceil(n / 2)
  const [a, b] = [v.slice(0, half).join(','), v.slice(half).join(',')]
  const text = op === 'buf' ? "F = not(not(A))"
    : op === 'xor' ? 'M = nand(A,B); F = nand(nand(A,M),nand(B,M))'
    : op === 'xnor' ? 'M = nor(A,B); F = nor(nor(A,M),nor(B,M))'
    : n <= 4 ? `F = not(${op === 'and' ? 'nand' : 'nor'}(${v}))`
    : { and: `F = nor(nand(${a}),nand(${b}))`, or: `F = nand(nor(${a}),nor(${b}))`, nand: `F = not(nor(nand(${a}),nand(${b})))`, nor: `F = not(nand(nor(${a}),nor(${b})))` }[op as 'and']
  return read(text, 'plain', false, FAN)
}
/** Single gates, those inside blocks too. */
export const count = (c: Circuit) => flat(c).gates.length
/** Two transistors for every input of a NOT, NAND or NOR. */
export function transistors(c: Circuit): number {
  return c.gates.reduce((sum, g) => {
    const deep = inside(g.op, g.in.length)
    return sum + (deep ? transistors(deep) : 2 * g.in.length)
  }, 0)
}
