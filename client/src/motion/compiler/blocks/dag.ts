/* Chapter 11, lesson 2: the DAG of a basic block, and the block written back from it. */
import { motion, type Motion, type FlowApi } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import type { Input, Task } from '../view.ts'
import { access, COMMUTES, isNumber, readBlock, type Line } from './program.ts'

export interface Node {
  id: number
  /** The operator, or '' for a leaf. */
  op: string
  /** A leaf's words: a number, or a name with the value it had at the start of the block. */
  leaf?: string
  kids: number[]
  /** The names that hold this value now. */
  names: string[]
  /** An array element read before a store to the same array: never found again. */
  dead?: boolean
}

export interface DagStep {
  line: Line
  /** The node the line ends at; `made`: nodes that are new with it, in order. */
  node: number
  made: number[]
  found: boolean
  /** Found only by putting in what the operands stand for. */
  algebra: boolean
  /** The node that lost a name to this one. */
  from?: number
  /** Array reads that a store has just made useless. */
  killed: number[]
}

export interface Dag {
  nodes: Node[]
  steps: DagStep[]
  edges: [number, number][]
}

/* Values as polynomials over the start values: { "b*c": 2, "": 1 } is 2bc + 1. */
type Poly = Record<string, number>
const clean = (p: Poly): Poly => Object.fromEntries(Object.entries(p).filter(([, v]) => v).sort(([a], [b]) => (a < b ? -1 : 1)))
const key = (p: Poly) => JSON.stringify(clean(p))
const plus = (a: Poly, b: Poly, k = 1) => {
  const o = { ...a }
  for (const [m, v] of Object.entries(b)) o[m] = (o[m] ?? 0) + k * v
  return clean(o)
}
const times = (a: Poly, b: Poly) => {
  const o: Poly = {}
  for (const [m, v] of Object.entries(a)) for (const [n, w] of Object.entries(b)) {
    const t = [...m.split('·'), ...n.split('·')].filter(Boolean).sort().join('·')
    o[t] = (o[t] ?? 0) + v * w
  }
  return clean(o)
}
const DECIMAL = /\./

/** The DAG of a block. With `algebra`, a value that equals an earlier one after substitution is that node, which gives the fewest nodes. */
export function buildDag(lines: Line[], algebra = false): Dag {
  const nodes: Node[] = []
  const now = new Map<string, number>()
  const worth = new Map<number, Poly>()
  const steps: DagStep[] = []
  let made: number[] = []
  const add = (n: Omit<Node, 'id' | 'names'>, value: Poly) => {
    const id = nodes.length
    nodes.push({ ...n, id, names: [] })
    worth.set(id, value)
    made.push(id)
    return id
  }
  const leafValue = (x: string): Poly => (isNumber(x) && !DECIMAL.test(x) ? clean({ '': Number(x) }) : { [`${x}₀`]: 1 })
  const valueOf = (x: string): Poly => (now.has(x) ? worth.get(now.get(x)!)! : leafValue(x))
  const nodeOf = (x: string): number => now.get(x) ?? nodes.find((n) => n.leaf === x)?.id ?? add({ op: '', leaf: x, kids: [] }, leafValue(x))
  for (const line of lines) {
    made = []
    const killed: number[] = []
    const { dst, op = '', args } = line
    const store = access(dst!)
    const load = access(args[0])
    let node: number
    let found = false
    let byAlgebra = false
    if (store) {
      const kids = [nodeOf(store[0]), nodeOf(store[1]), nodeOf(args[0])]
      node = add({ op: '[ ]=', kids }, { [`s${line.n}`]: 1 })
      for (const n of nodes) if (n.op === '=[ ]' && n.kids[0] === kids[0] && !n.dead) {
        n.dead = true
        killed.push(n.id)
      }
    } else if (!op && !load) {
      const had = now.has(args[0]) || nodes.some((n) => n.leaf === args[0])
      node = nodeOf(args[0])
      found = had
    } else {
      const parts = load ?? args
      const o = load ? '=[ ]' : op
      const values = parts.map(valueOf)
      const value: Poly = o === '+' ? plus(values[0], values[1]) : o === '-' ? plus(values[0], values[1], -1) : o === '*' ? times(values[0], values[1]) : { [`(${values.map(key).join(o)})`]: 1 }
      const same = algebra && !load ? nodes.find((n) => !n.dead && key(worth.get(n.id)!) === key(value)) : undefined
      const kids0 = same ? [] : parts.map(nodeOf)
      const twin = nodes.find((n) => !n.dead && n.op === o && !n.leaf && (n.kids.join() === kids0.join() || (COMMUTES.has(o) && [...n.kids].reverse().join() === kids0.join())))
      const hit = twin ?? same
      if (hit) {
        node = hit.id
        found = true
        // Would the plain rule have found it too?
        const direct = parts.map((x) => now.get(x) ?? nodes.find((n) => n.leaf === x)?.id ?? -1)
        byAlgebra = !(hit.op === o && (hit.kids.join() === direct.join() || (COMMUTES.has(o) && [...hit.kids].reverse().join() === direct.join())))
      } else node = add({ op: o, kids: kids0 }, value)
    }
    let from: number | undefined
    if (!store) {
      const old = now.get(dst!)
      if (old !== undefined && old !== node) {
        nodes[old].names = nodes[old].names.filter((x) => x !== dst)
        from = old
      }
      now.set(dst!, node)
      if (!nodes[node].names.includes(dst!)) nodes[node].names.push(dst!)
    }
    steps.push({ line, node, made, found, algebra: byAlgebra, from, killed })
  }
  return { nodes, steps, edges: nodes.flatMap((n) => n.kids.map((k): [number, number] => [n.id, k])) }
}

/* ---------------------------------------------------------------- drawing */

const SIGN: Record<string, string> = { '-': '−', '*': '×', '/': '÷', minus: '−' }
const nameOf = (n: Node) => n.op ? (SIGN[n.op] ?? n.op) : n.leaf!
const box = (i: number) => `n${i}`

/** Leaves on the lowest row, every operator above its operands, each centred over them. */
function places(d: Dag): [number, number][] {
  const h: number[] = []
  for (const n of d.nodes) h[n.id] = n.kids.length ? 1 + Math.max(...n.kids.map((k) => h[k])) : 0
  const top = Math.max(...h)
  const x: number[] = []
  d.nodes.filter((n) => !n.kids.length).forEach((n, i) => (x[n.id] = i))
  for (let r = 1; r <= top; r++) {
    const row = d.nodes.filter((n) => h[n.id] === r)
    const want = (n: Node) => n.kids.reduce((s, k) => s + x[k], 0) / n.kids.length
    row.sort((a, b) => want(a) - want(b) || a.id - b.id)
    row.forEach((n, i) => (x[n.id] = i ? Math.max(want(n), x[row[i - 1].id] + 1) : want(n)))
    // A crowded row spreads to both sides, not only to one.
    const drift = row.reduce((s, n) => s + x[n.id] - want(n), 0) / row.length
    row.forEach((n) => (x[n.id] -= drift))
  }
  return d.nodes.map((n) => [x[n.id], top - h[n.id]])
}

class Picture {
  readonly m: Motion
  readonly d: Dag
  readonly g: FlowApi
  readonly at: [number, number][]
  names: Record<number, string[]> = {}
  constructor(m: Motion, d: Dag, title?: string) {
    this.m = m
    this.d = d
    this.g = m.flow('dag', d.edges.map(([a, b]) => [box(a), box(b)]), { title })
    this.at = places(d)
    d.nodes.forEach((n) => this.g.reserve(box(n.id), this.at[n.id]))
  }
  node(i: number) {
    const n = this.d.nodes[i]
    this.g.block(box(i), [], this.at[i])
    this.m.block(this.g.id(box(i))).fields[0].value = nameOf(n)
    const ordered = n.kids.length > 1 && !COMMUTES.has(n.op) && n.op.length === 1
    n.kids.forEach((k, j) => this.g.edge(box(i), box(k), { second: n.kids.indexOf(k) < j, label: ordered ? String(j + 1) : undefined }))
  }
  /** The names under a node. */
  label(i: number, names: string[]) {
    this.names[i] = names
    const b = this.m.block(this.g.id(box(i)))
    b.fields = b.fields.filter((f) => !f.key.startsWith('f:'))
    if (names.length) b.fields.push({ key: 'f:0', value: names.join(', ') })
  }
  mark(i: number, tone: 'active' | 'named' | 'muted' | 'done') {
    this.m.mark(this.g.id(box(i)), tone)
  }
}

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/** One line at a time: look for the same operator over the same children; only a value that is not there makes a node. */
export function growDag(src: string, algebra: boolean): Lesson {
  const lines = readBlock(src, 8)
  const d = buildDag(lines, algebra)
  if (d.nodes.filter((n) => !n.kids.length).length > 5) throw new Error('Use at most 5 different start values, so that the picture fits.')
  const m = motion({ id: 'blocks-dag', eyebrow: 'DAG', title: 'The DAG grows line by line' })
  const L = m.listing('code', lines.map((l) => l.text))
  const P = new Picture(m, d)
  let edges = 0
  for (const [k, s] of d.steps.entries()) {
    m.calm(false)
    m.mark(L.at(k), 'group1')
    s.made.forEach((i) => {
      P.node(i)
      edges += d.nodes[i].kids.length
    })
    for (const i of s.killed) P.mark(i, 'muted')
    if (s.from !== undefined) P.label(s.from, P.names[s.from].filter((x) => x !== s.line.dst))
    const store = d.nodes[s.node].op === '[ ]='
    if (!store) P.label(s.node, [...new Set([...(P.names[s.node] ?? []), s.line.dst!])])
    P.mark(s.node, s.found ? 'named' : 'active')
    m.set({ nodes: d.steps.slice(0, k + 1).reduce((n, x) => n + x.made.length, 0), edges })
    const n = d.nodes[s.node]
    const leaves = s.made.filter((i) => !d.nodes[i].kids.length).map((i) => d.nodes[i].leaf!)
    const moved = s.from !== undefined ? ` The name ${s.line.dst} leaves its old node.` : ''
    const [title, why] = store
      ? ['A store is a node of its own', s.killed.length ? 'It may change the element read before, so that read is never reused.' : 'After it, no earlier read of this array may be reused.']
      : s.algebra
        ? [`${s.line.dst} is an old value in disguise`, `Put in what the operands stand for: ${s.line.text.split(' = ')[1]} is the value already ${n.leaf ? `in the leaf ${n.leaf}` : `held by ${list(P.names[s.node].filter((x) => x !== s.line.dst)) || 'this node'}`}. Only the name is new.${moved}`]
        : s.found
          ? [n.op ? `Found: only the name ${s.line.dst} is added` : `A copy: only the name ${s.line.dst}`, n.op ? `A ${nameOf(n)} over the same children is there. The value is not computed again.${moved}` : `No operator, so no new node.${moved}`]
          : [`A new ${n.op ? `${nameOf(n)} node` : 'leaf'}, named ${s.line.dst}`, `${n.op ? (d.nodes.some((o) => o.dead && o.id < n.id && o.op === n.op && o.kids.join() === n.kids.join()) ? 'The same read is there, but a store came after it and may have changed the element.' : d.nodes.some((o) => o.id < n.id && o.op === n.op && o.kids.length > 1 && [...o.kids].reverse().join() === n.kids.join()) ? `The ${nameOf(n)} that is there has its children the other way round, and that is another value.` : `No ${nameOf(n)} over these children exists yet.`) : 'A value the block has not met yet.'}${leaves.length ? ` New ${leaves.length > 1 ? 'leaves' : 'leaf'} for ${list(leaves)}.` : ''}${moved}`]
    m.step(title, why, { line: undefined, ...(k === lines.length - 1 ? { result: `${d.nodes.length} nodes, ${d.edges.length} edges` } : {}) })
  }
  return m.done()
}

export interface Emitted {
  text: string
  /** The node it computes; -1 for a copy at the end. */
  node: number
}

/** The shortest block the DAG gives: children first, one line for each operator node that is still needed. */
export function writeBack(d: Dag, needed: string[]): { lines: Emitted[]; keep: Set<number> } {
  const home = (x: string) => d.nodes.find((n) => n.names.includes(x))
  const keep = new Set<number>()
  const visit = (i: number) => {
    if (keep.has(i)) return
    keep.add(i)
    d.nodes[i].kids.forEach(visit)
  }
  for (const n of d.nodes) if (n.op === '[ ]=') visit(n.id)
  needed.forEach((x) => home(x) && visit(home(x)!.id))
  const order = d.nodes.filter((n) => keep.has(n.id) && n.op)
  const called = new Map<number, string>()
  for (const n of d.nodes) if (n.leaf) called.set(n.id, n.leaf)
  const out: Emitted[] = []
  /** Copies at the end: a name, and where its value stands. */
  let late: [to: string, from: string][] = []
  let fresh = 0
  const taken = new Set([...d.nodes.flatMap((n) => [n.leaf ?? '', ...n.names]), ...needed])
  const temp = () => {
    let t = `t${++fresh}`
    while (taken.has(t)) t = `t${++fresh}`
    return t
  }
  const left = [...order]
  while (left.length) {
    // Ready: its children are written, and so is every earlier read or store of the same array.
    const ready = left.filter((n) => !left.some((o) => n.kids.includes(o.id) || (o.id < n.id && o.op.includes('[') && n.op.includes('[') && o.kids[0] === n.kids[0])))
    // A name may be written only when nobody still reads the start value it holds. A line that can take its name goes first.
    const inUse = (n: Node) => (x: string) => left.some((o) => o !== n && o.kids.some((i) => d.nodes[i].leaf === x)) || needed.some((y) => home(y)?.leaf === x && y !== x)
    const n = ready.find((c) => !c.names.some((x) => needed.includes(x)) || c.names.some((x) => needed.includes(x) && !inUse(c)(x))) ?? ready[0]
    left.splice(left.indexOf(n), 1)
    const busy = inUse(n)
    const [a, b, c] = n.kids.map((i) => called.get(i)!)
    if (n.op === '[ ]=') {
      out.push({ text: `${a}[${b}] = ${c}`, node: n.id })
      continue
    }
    const wanted = n.names.filter((x) => needed.includes(x))
    const name = wanted.find((x) => !busy(x)) ?? n.names.find((x) => !needed.includes(x) && !busy(x)) ?? temp()
    called.set(n.id, name)
    out.push({ text: n.op === '=[ ]' ? `${name} = ${a}[${b}]` : n.op === 'minus' ? `${name} = -${a}` : n.op === 'not' ? `${name} = !${a}` : `${name} = ${a} ${n.op} ${b}`, node: n.id })
    for (const x of wanted) if (x !== name) late.push([x, name])
  }
  for (const n of d.nodes) if (n.leaf && keep.has(n.id)) for (const x of n.names) if (needed.includes(x) && x !== n.leaf) late.push([x, n.leaf])
  // A copy waits until no other copy still reads the name it writes; a circle is opened with a temporary.
  const copy = (to: string, from: string) => out.push({ text: `${to} = ${from}`, node: -1 })
  while (late.length) {
    const k = late.findIndex(([to]) => !late.some(([, from]) => from === to))
    if (k >= 0) copy(...late.splice(k, 1)[0])
    else {
      const t = temp()
      const held = late[0][1]
      copy(t, held)
      late = late.map(([to, from]) => [to, from === held ? t : from])
    }
  }
  return { lines: out, keep }
}

/** Nodes are listed children first; what nobody needs is dropped. */
export function rebuild(src: string, need: string): Lesson {
  const lines = readBlock(src, 8)
  const d = buildDag(lines)
  const all = [...new Set(lines.filter((l) => !access(l.dst!)).map((l) => l.dst!))]
  const needed = need.split(/[\s,]+/).filter(Boolean)
  const odd = needed.find((x) => !all.includes(x))
  if (odd) throw new Error(`${odd} is not written in this block. Choose from ${all.join(', ')}.`)
  if (!needed.length) throw new Error('Name at least one variable that is needed after the block.')
  const { lines: out, keep } = writeBack(d, needed)
  const m = motion({ id: 'blocks-rebuild', eyebrow: 'DAG', title: 'Write the block back' })
  const P = new Picture(m, d)
  for (const n of d.nodes) {
    P.node(n.id)
    if (n.names.length) P.label(n.id, n.names)
  }
  m.step('The finished DAG', `The block had ${lines.length} lines. Needed after it: ${list(needed)}.`)
  const useless = d.nodes.filter((n) => !keep.has(n.id))
  if (useless.length) {
    useless.forEach((n) => P.mark(n.id, 'muted'))
    m.step(`Drop ${useless.length === 1 ? 'one node' : `${useless.length} nodes`}`, `Nothing that is needed uses ${useless.length === 1 ? 'it' : 'them'}, so no code is written for ${useless.length === 1 ? 'it' : 'them'}.`)
  }
  const L = m.listing('new', [], { title: 'New block' })
  out.forEach((e, k) => {
    m.calm(false)
    useless.forEach((n) => P.mark(n.id, 'muted'))
    m.mark(L.add(e.text), 'group1')
    const n = e.node >= 0 ? d.nodes[e.node] : null
    if (n) P.mark(n.id, 'active')
    const [name] = e.text.split(' = ')
    m.step(e.text, !n ? 'A name that is needed later and has no line of its own gets a copy.' : n.op === '[ ]=' ? 'A store always stays, and it keeps its place among the reads of the array.' : needed.includes(name) ? `Its children are ready. Of its names, ${name} is needed later, so ${name} gets the value.` : n.names.includes(name) ? `Its children are ready. No name of it is needed later, but the value is: ${name} carries it.` : `The name it should have is still in use, so ${name} carries the value for now.`, k === out.length - 1 ? { result: `${lines.length} lines became ${out.length}` } : {})
  })
  return m.done()
}

/** How many nodes and edges? A wrong count is shown the DAG growing. */
export function countTask(lines: string[], algebra: boolean): Task {
  const src = lines.join('\n')
  const d = buildDag(readBlock(src, 8), algebra)
  const plain = readBlock(src, 8)
  return {
    ask: `${algebra ? 'The smallest DAG' : 'The DAG'} of the ${plain.length} lines above: how many nodes and edges?`,
    clue: 'Before you draw a node, look for the same operator over the same two children. A name that was written again is a new value.',
    gaps: [{ key: 'nodes', label: 'Nodes', max: 3 }, { key: 'edges', label: 'Edges', max: 3 }],
    answer: { nodes: String(d.nodes.length), edges: String(d.edges.length) },
    check: ({ nodes, edges }: Input) => {
      if (Number(nodes) === d.nodes.length && Number(edges) === d.edges.length) return { ok: true, say: 'Right.' }
      const leaves = d.nodes.filter((n) => n.leaf).map((n) => n.leaf!)
      return { ok: false, say: `${leaves.length} leaves (${leaves.join(', ')}) and ${d.nodes.length - leaves.length} operator nodes. Watch it grow.`, show: growDag(src, algebra) }
    },
  }
}
