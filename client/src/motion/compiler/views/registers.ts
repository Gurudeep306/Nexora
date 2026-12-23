/*
  Nexora Motion, compiler: the pictures of chapter 13 (Part J). The work is in
  ../registers/. How to write one: docs/ui/compiler-figures.md.
*/
import { motion, type Motion } from '../../record.ts'
import type { Lesson, Tone } from '../../model.ts'
import { parseTree } from '../draw.ts'
import { readProgram, type Line } from '../flow/program.ts'
import { asks, emit, inner, leaves, need, readExpr, say, type Machine, type Node, type Op, type Order } from '../registers/expr.ts'
import { colouring, fewest, held, interference, pack, ranges, whyNot, type Edge } from '../registers/ranges.ts'
import { view, type Control, type Input, type Views } from '../view.ts'

const MACHINE: Record<Machine, string> = { load: 'Load-store', right: 'OP R, m', left: 'OP m, R' }
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const machineControl = (ms?: Machine[]): Control[] => (ms && ms.length > 1 ? [{ kind: 'choice', key: 'machine', label: 'Machine', options: ms.map((x) => [x, MACHINE[x]]) }] : [])
const exprControl = (tries: string[]): Control => ({ kind: 'text', key: 'expr', label: 'Your own expression', tries, max: 32 })

/** The expression as a tree; the block of a node is `n<id>`. */
function drawTree(m: Motion, root: Node, title: string) {
  const t = parseTree(m, 'tree', title)
  const make = (n: Node): string => {
    const b = t.node(n.sym, `n${n.id}`)
    n.kids?.forEach((k, i) => t.attach(b, make(k), i))
    return b
  }
  t.setRoot(make(root))
  return (n: Node) => m.block(`n${n.id}`)
}

/* ----------------------------------------------------- one expression */

interface Trees {
  tries: string[]
  machines?: Machine[]
}

function label(root: Node, mc: Machine): Lesson {
  const m = motion({ id: 'reg-label', eyebrow: 'Registers', title: 'Label the tree' })
  const at = drawTree(m, root, 'Registers each part needs')
  const parents = new Map(inner(root).flatMap((p) => p.kids!.map((k, i) => [k, asks(p, i as 0 | 1, mc)] as const)))
  const zero = leaves(root).filter((n) => parents.get(n) === 0)
  for (const n of leaves(root)) at(n).under = String(parents.get(n))
  const where = mc === 'load' ? 'A variable must be loaded, so it needs 1.' : `This machine reads its ${mc === 'right' ? 'second' : 'first'} operand from memory, so a leaf on that side needs 0.`
  m.step('Label the leaves', `${where}${mc === 'load' && zero.length ? ' A number sits inside the instruction and needs 0.' : ''}`)
  for (const n of inner(root)) {
    const [l, r] = [asks(n, 0, mc), asks(n, 1, mc)]
    const v = need(n, mc)
    for (const k of inner(root)) at(k).tone = at(k).under ? 'done' : 'base'
    for (const k of leaves(root)) at(k).tone = 'base'
    n.kids!.forEach((k) => (at(k).tone = 'focus'))
    at(n).tone = 'active'
    at(n).under = String(v)
    const why = !l || !r ? `${l} and ${r}: the operand with 0 takes no register, so the need stays ${v}.` : l === r ? `${l} and ${r} are equal. While one result waits in a register, the other side still needs ${l}: ${l} + 1 = ${v}.` : `${l} and ${r} differ. Do the side with ${Math.max(l, r)} first; its result waits in one register and the other side fits in the rest.`
    m.step(`${n === root ? 'The root' : say(n)} needs ${v}`.length > 60 ? `This ${n.sym} needs ${v}` : `${n === root ? 'The root' : say(n)} needs ${v}`, why, n === root ? { result: `${count(v, 'register')}` } : {})
  }
  return m.done()
}

/** The code, line by line, and what each register holds on the tree. */
function code(root: Node, mc: Machine, k: number, o: Order, save?: string): Lesson {
  const ops = emit(root, mc, k, o, save)
  const m = motion({ id: 'reg-code', eyebrow: 'Registers', title: 'Write the code', code: { lang: 'Code', lines: ops.map((x) => x.text) } })
  const at = drawTree(m, root, 'Which register holds what')
  const regs = m.array('regs', Array.from({ length: k }, () => '–'), { title: 'Registers', index: Array.from({ length: k }, (_, i) => `R${i + 1}`) })
  const first = root.kids!
  const w = [asks(root, 0, mc), asks(root, 1, mc)]
  const start = !w[0] || !w[1] ? 'One operand is read where it is, so only the other needs code first.' : o === 'left' ? 'This order always does the first operand first, whatever it needs.' : o === 'right' ? 'This order always does the second operand first, whatever it needs.' : w[0] === w[1] ? `Both sides need ${w[0]}, so either may go first.` : `${say(first[w[1] > w[0] ? 1 : 0])} needs more registers, so it goes first.`
  m.step('Before the first line', `Every operand is in memory. ${start}`)
  ops.forEach((x, i) => {
    for (const n of [...leaves(root), ...inner(root)]) {
      const r = x.regs.indexOf(n)
      const t = Object.entries(x.temps).find(([, y]) => y === n)?.[0]
      at(n).under = r >= 0 ? `R${r + 1}` : t
      at(n).tone = n === x.node ? 'active' : r >= 0 ? 'focus' : t ? 'warn' : at(n).tone === 'base' ? 'base' : 'done'
    }
    x.regs.forEach((n, j) => regs.set(j, n ? n.sym : '–'))
    const busy = x.regs.filter(Boolean).length
    const out = (y: Op) => `R${y.regs.indexOf(y.node) + 1}`
    const why = x.kind === 'load' ? (x.node.kids ? 'The stored value is needed again, so it is read back.' : `${x.node.sym} has to be in a register before the next operation.`) : x.kind === 'store' ? (x.node === root ? 'The answer is wanted in memory.' : 'No register is free for the rest, so this value is put away in memory.') : `${out(x)} now holds ${say(x.node)}. The values it was made from are not needed any more.`
    const spills = ops.filter((y) => y.kind === 'store' && y.node !== root).length
    m.step(x.text, `${why} Registers in use: ${busy}.`, { line: i + 1, ...(i === ops.length - 1 ? { result: `${count(ops.length, 'line')}, ${spills ? count(spills, 'spill') : 'no spill'}` } : {}) })
  })
  return m.done()
}

interface Codes extends Trees {
  k?: number
  most?: number
  orders?: Order[]
  /** Store the answer under this name at the end. */
  save?: string
}
const ORDER: Record<Order, string> = { best: 'Needier side first', left: 'First operand first', right: 'Second operand first' }

/** With one register there is nothing to name. */
const alone = (line: string) => line.replace(/R1, |, R1/, '')

/** Two orders of the same expression, line against line. */
function race(root: Node, mc: Machine, k: number): Lesson {
  const m = motion({ id: 'reg-race', eyebrow: 'Registers', title: 'Which side first?' })
  const [a, b] = [emit(root, mc, k, 'left'), emit(root, mc, k, 'right')]
  const n = Math.max(a.length, b.length)
  const t = m.grid('t', Array.from({ length: n }, () => ['', '']), { title: `E1 ${root.sym} E2 with ${count(k, 'register')}`, colHeads: ['E1 first', 'E2 first'] })
  const spill = (x?: Op) => !!x && (x.kind === 'store' || (x.kind === 'load' && !!x.node.kids))
  const [e1, e2] = root.kids!
  m.step('Two orders, one answer', `E1 is ${say(e1)} and E2 is ${say(e2)}. The two columns do them in a different order. Watch the value that has to wait.`)
  const tell = (x: Op | undefined, who: string) => (!x ? `${who} has finished.` : x.kind === 'store' ? `${who} puts a value away in memory.` : x.kind === 'load' && x.node.kids ? `${who} has to read ${say(x.node)} back.` : x.kind === 'load' ? `${who} loads ${x.node.sym}.` : `${who} works out ${say(x.node)}.`)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) [a[j], b[j]].forEach((x, c) => t.mark(j, c, spill(x) ? 'warn' : null))
    ;[a[i], b[i]].forEach((x, c) => x && t.set(i, c, k === 1 ? alone(x.text) : x.text).mark(i, c, spill(x) ? 'warn' : 'active'))
    m.step(`Line ${i + 1}`, `${tell(a[i], 'E1 first')} ${tell(b[i], 'E2 first')}`, i === n - 1 ? { result: a.length === b.length ? `both take ${count(a.length, 'line')}` : `${a.length} lines against ${b.length}` } : {})
  }
  return m.done()
}

/* --------------------------------------------------- a block of code */

interface Blocks {
  programs: { name: string; lines: string[] }[]
}
const programControl = (d: Blocks): Control => ({ kind: 'lines', key: 'program', label: 'Your own lines', tries: d.programs, max: 160 })
const TONES: Tone[] = ['cat1', 'cat2', 'cat3']

/** Live ranges as bars, drawn from the last line to the first, then packed into registers. */
function bars(p: Line[]): Lesson {
  const rs = ranges(p)
  const n = p.length
  const names = [...new Set(rs.map((r) => r.name))]
  if (names.length > 7) throw new Error('Use at most 7 variables.')
  const m = motion({ id: 'reg-bars', eyebrow: 'Registers', title: 'Live ranges', code: { lang: 'Code', lines: p.map((x) => x.text) } })
  const t = m.timeline('live', { title: 'Who is held after each line', lanes: names })
  const ids = new Map<number, string>()
  const h = held(rs, n)
  const draw = (from: number) => {
    rs.forEach((r, i) => {
      const a = Math.max(r.from, from)
      if (r.to <= a) return
      if (!ids.has(i)) ids.set(i, t.bar(r.name, a, r.to, { lane: names.indexOf(r.name) }))
      else t.s.spans![ids.get(i)!].start = a
      m.mark(ids.get(i)!, r.from === from || r.to === from + 1 ? 'active' : 'base')
    })
  }
  m.step('Read the code from its last line', 'A value is held from the line that writes it to the last line that reads it. From below, the first read you meet is the last one.')
  for (let i = n; i >= 1; i--) {
    draw(i)
    const x = p[i - 1]
    const born = rs.filter((r) => r.from === i).map((r) => r.name)
    const ends = rs.filter((r) => r.to === i && r.from < i).map((r) => r.name)
    // The values this line reads last are held just before it: show them reaching up to the line.
    draw(i - 1)
    const now = rs.filter((r) => r.from <= i - 1 && i - 1 < r.to).map((r) => r.name)
    m.step(x.text, `${ends.length ? `${and(ends)} ${ends.length > 1 ? 'are' : 'is'} read here for the last time, so ${ends.length > 1 ? 'their bars end' : 'its bar ends'} here. ` : ''}${born.length ? `${born[0]} starts here. ` : ''}Before this line: ${now.length ? `${now.join(', ')} (${now.length})` : 'nothing'}.`, { line: i })
  }
  const top = Math.max(...h)
  const where = h.indexOf(top)
  rs.forEach((r, i) => m.mark(ids.get(i)!, r.from <= where && where < r.to ? 'focus' : 'base'))
  m.step(`The most at one moment: ${top}`, `${where ? `After line ${where}` : 'Before line 1'} the values ${and(rs.filter((r) => r.from <= where && where < r.to).map((r) => r.name))} are all held. Each needs its own register, so fewer than ${top} cannot work.`, where ? { line: where } : {})
  const regs = pack(rs)
  rs.forEach((_, i) => {
    m.mark(ids.get(i)!, TONES[regs[i] % 3])
    m.block(ids.get(i)!).fields[0].value = `R${regs[i] + 1}`
  })
  m.step(`${count(top, 'register')} ${top === 1 ? 'is' : 'are'} enough`, 'Hand out registers from the first line on. A register is free again where its bar ends, and the result of that very line may take it.', { result: count(top, 'register') })
  return m.done()
}

/** Lines that move past each other, with the number of values held after each. */
function motionOf(p: Line[], from: number, to: number, k: number): Lesson {
  if (!(from >= 1 && from <= p.length && to >= 1 && to <= p.length && from !== to)) throw new Error(`Name two different lines from 1 to ${p.length}, such as 1 to 3.`)
  const m = motion({ id: 'reg-move', eyebrow: 'Registers', title: 'Move a line' })
  const t = m.array('t', p.map((x) => x.text), { title: 'Held after each line', vertical: true, index: p.map(() => '') })
  t.s.tight = true
  const show = (q: Line[]) => {
    const rs = ranges(q)
    const h = held(rs, q.length)
    q.forEach((_, i) => {
      const id = t.at(i)
      m.block(id).under = String(h[i + 1])
      m.mark(id, h[i + 1] > k ? 'warn' : 'base')
    })
    const top = Math.max(...h)
    const at = h.indexOf(top)
    return { top, at, who: and(rs.filter((x) => x.from <= at && at < x.to).map((x) => x.name)) }
  }
  const h0 = show(p)
  const me = p[from - 1]
  m.step('The order as written', h0.top > k ? `After line ${h0.at} the values ${h0.who} are held, and there are only ${count(k, 'register')}. One value must go to memory.` : `At most ${h0.top} values are held at once, so ${count(k, 'register')} are enough already.`)
  t.mark(from - 1, 'active')
  const no = whyNot(p, from, to)
  if (no) {
    m.step('This line cannot go there', `${no[0].toUpperCase()}${no.slice(1)}. Moving it past would change what the program computes.`, { result: 'not allowed' })
    return m.done()
  }
  m.step(`Take ${me.text}`, `No line on the way ${me.def ? `reads ${me.def} or ` : ''}writes what this line reads, so the program still means the same.`)
  const q = [...p]
  q.splice(to - 1, 0, ...q.splice(from - 1, 1))
  t.move(from - 1, to - 1)
  const h1 = show(q)
  t.mark(to - 1, 'active')
  m.step('After the move', `Now at most ${h1.top} values are held at once. ${h1.top < h0.top ? 'A value is held for a shorter time, so it no longer stands beside the others.' : h1.top > h0.top ? 'This move makes it worse.' : 'The most did not change, so this move does not help.'}`, { result: h1.top > k ? `still over ${k}` : `fits in ${count(k, 'register')}` })
  return m.done()
}

const RING: Record<number, [number, number][]> = {
  2: [[0, 0], [1.4, 0]],
  3: [[0.7, 0], [1.4, 1.1], [0, 1.1]],
  4: [[0, 0], [1.4, 0], [1.4, 1.2], [0, 1.2]],
  5: [[0.8, 0], [1.6, 0.75], [1.3, 1.75], [0.3, 1.75], [0, 0.75]],
  6: [[0.45, 0], [1.25, 0], [1.7, 0.95], [1.25, 1.9], [0.45, 1.9], [0, 0.95]],
}
const placed = (names: string[]) => {
  if (names.length < 2 || names.length > 6) throw new Error('Use 2 to 6 variables.')
  return Object.fromEntries(names.map((n, i) => [n, RING[names.length][i]])) as Record<string, [number, number]>
}
const readEdges = (text: string): Edge[] => {
  const out = text.split(/[\s,]+/).filter(Boolean).map((e) => {
    const x = /^([A-Za-z]\w?)-([A-Za-z]\w?)$/.exec(e)
    if (!x || x[1] === x[2]) throw new Error(`Write each edge as a-b. This is not one: ${e}`)
    return [x[1], x[2]].sort() as Edge
  })
  if (!out.length) throw new Error('Write at least one edge, such as a-b.')
  return [...new Map(out.map((e) => [e.join('-'), e])).values()]
}

/** From lines of code to the interference graph. */
function graphOf(p: Line[]): Lesson {
  const rs = ranges(p)
  const names = [...new Set(rs.map((r) => r.name))].sort()
  const m = motion({ id: 'reg-graph', eyebrow: 'Registers', title: 'Who may not share?', code: { lang: 'Code', lines: p.map((x) => x.text) } })
  const g = m.graph('g', placed(names), [], { title: 'Interference graph' })
  const have = new Set<string>()
  m.step('One node for each variable', 'Two variables are joined when one is written while the other is still needed. Joined variables cannot share a register.')
  for (let i = 0; i <= p.length; i++) {
    const now = [...new Set(rs.filter((r) => r.from <= i && i < r.to).map((r) => r.name))]
    if (!now.length) continue
    m.calm(false)
    const fresh: string[] = []
    now.forEach((a, x) => now.slice(x + 1).forEach((b) => {
      const [u, v] = [a, b].sort()
      if (have.has(u + v)) return
      have.add(u + v)
      g.edge(u, v)
      fresh.push(`${u}–${v}`)
    }))
    for (const a of now) m.mark(a, 'focus')
    if (!fresh.length && i) continue
    m.step(i ? `After line ${i}: ${now.join(', ')}` : `Before line 1: ${now.join(', ')}`, fresh.length ? `These are held at the same moment. New: ${fresh.join(', ')}.` : 'Only one value is held, so nothing is joined.', i ? { line: i } : {})
  }
  m.calm(false)
  const k = fewest(names, interference(p))
  m.step(`${count(have.size, 'edge')} in all`, `Colour the nodes so that joined nodes differ. Here ${count(k, 'colour')} ${k === 1 ? 'is' : 'are'} enough, one register for each colour.`, { result: count(k, 'register') })
  return m.done()
}

/** Take nodes off, then colour them on the way back. */
function colour(edges: Edge[], k: number): Lesson {
  const names = [...new Set(edges.flat())].sort()
  const m = motion({ id: 'reg-colour', eyebrow: 'Registers', title: 'Colour the graph' })
  const g = m.graph('g', placed(names), edges, { title: `${count(k, 'register')} to give` })
  const s = m.stack('s', [], { title: 'Taken off' })
  const { off, colour: c } = colouring(names, edges, k)
  const gone = new Set<string>()
  m.step('Look for a node with few neighbours', `With ${count(k, 'register')}, a node with fewer than ${k} neighbours is no problem: whatever they get, one register is left for it. Take it off and look at the rest.`)
  const wires = () => edges.forEach(([a, b]) => g.markEdge(a, b, gone.has(a) || gone.has(b) ? 'muted' : null))
  for (const { node, degree, forced } of off) {
    gone.add(node)
    for (const x of names) m.mark(x, x === node ? 'active' : gone.has(x) ? 'muted' : 'base')
    wires()
    s.push(node)
    m.step(`Take off ${node}`, forced ? `Every node left has ${k} or more neighbours. Take off ${node} all the same and hope that two of its neighbours get the same register.` : degree ? `${node} has ${count(degree, 'neighbour')} left, fewer than ${k}. So a register will be left for it.` : `${node} has no neighbour left, so any register will do.`)
  }
  for (const { node } of [...off].reverse()) {
    gone.delete(node)
    s.pop()
    for (const x of names) m.mark(x, gone.has(x) ? 'muted' : c[x] < 0 ? 'error' : TONES[c[x] % 3])
    wires()
    g.setLabel(node, c[node] < 0 ? 'memory' : `R${c[node] + 1}`)
    const near = [...new Set(edges.filter((e) => e.includes(node)).map(([a, b]) => (a === node ? b : a)).filter((x) => !gone.has(x) && c[x] >= 0).map((x) => `R${c[x] + 1}`))].sort()
    m.step(c[node] < 0 ? `No register for ${node}` : `${node} takes R${c[node] + 1}`, c[node] < 0 ? `Its neighbours already use ${and(near)}, which is all of them. ${node} is kept in memory: a spill.` : near.length ? `Its neighbours use ${and(near)}. R${c[node] + 1} is the first one left.` : 'No neighbour has a register yet, so it takes the first.')
  }
  const lost = names.filter((x) => c[x] < 0)
  m.step(lost.length ? `${and(lost)} in memory` : 'Every node has a register', lost.length ? `This order leaves ${count(lost.length, 'variable')} without a register. The graph needs ${fewest(names, edges)} colours.` : 'No two joined nodes have the same one, so the code runs without a spill.', { result: lost.length ? count(lost.length, 'spill') : count(new Set(Object.values(c)).size, 'register') })
  return m.done()
}

const nums = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1))

export const views: Views = {
  label: view<Trees>({
    controls: (d) => [exprControl(d.tries), ...machineControl(d.machines)],
    make: (d, i) => label(readExpr(i.expr), (i.machine as Machine) ?? d.machines?.[0] ?? 'load'),
  }),
  code: view<Codes>({
    controls: (d) => [exprControl(d.tries), ...machineControl(d.machines), ...(d.orders ? [{ kind: 'choice', key: 'order', label: 'Order', options: d.orders.map((o) => [o, ORDER[o]]) } as Control] : []), ...(d.most ? [{ kind: 'number', key: 'k', label: 'Registers', min: d.k ?? 2, max: d.most, value: d.k ?? 2 } as Control] : [])],
    make: (d, i) => {
      const root = readExpr(i.expr)
      const mc = (i.machine as Machine) ?? d.machines?.[0] ?? 'load'
      const o = (i.order as Order) ?? 'best'
      return code(root, mc, i.k ? Number(i.k) : (d.k ?? Math.max(1, need(root, mc, o))), o, d.save)
    },
  }),
  race: view<Codes>({
    controls: (d) => [exprControl(d.tries), ...machineControl(d.machines), ...(d.most ? [{ kind: 'number', key: 'k', label: 'Registers', min: d.k ?? 1, max: d.most, value: d.k ?? 1 } as Control] : [])],
    make: (d, i) => race(readExpr(i.expr, 5), (i.machine as Machine) ?? d.machines?.[0] ?? 'right', Number(i.k ?? d.k ?? 1)),
  }),
  bars: view<Blocks>({
    controls: (d) => [programControl(d)],
    make: (_, i) => bars(readProgram(i.program.split('\n'))),
  }),
  move: view<Blocks & { moves: string[]; k: number }>({
    controls: (d) => [{ kind: 'text', key: 'move', label: 'Your own move: 1 to 3', tries: d.moves, max: 8 }],
    make: (d, i) => {
      const x = /^(\d+)\s*(?:to|→|->|-)\s*(\d+)$/.exec(i.move.trim())
      if (!x) throw new Error('Write the line and its new place, such as 1 to 3.')
      return motionOf(readProgram(d.programs[0].lines), Number(x[1]), Number(x[2]), d.k)
    },
  }),
  graph: view<Blocks>({
    controls: (d) => [programControl(d)],
    make: (_, i) => graphOf(readProgram(i.program.split('\n'))),
  }),
  colour: view<{ graphs: string[]; k: number; most?: number }>({
    controls: (d) => [{ kind: 'text', key: 'edges', label: 'Your own edges: a-b b-c', tries: d.graphs, max: 60 }, { kind: 'number', key: 'k', label: 'Registers', min: 2, max: d.most ?? 3, value: d.k }],
    make: (_, i: Input) => colour(readEdges(i.edges), Number(i.k)),
  }),
  /** Task: the label of every operation of a tree. */
  labels: view<{ expr: string; machine?: Machine }>({
    task: (d) => {
      const root = readExpr(d.expr)
      const mc = d.machine ?? 'load'
      const ops = inner(root)
      const key = (n: Node) => `n${n.id}`
      return {
        ask: `How many registers does each part of ${say(root)} need? The machine is ${mc === 'load' ? 'load-store' : `${MACHINE[mc]}: it reads its ${mc === 'right' ? 'second' : 'first'} operand from memory`}.`,
        clue: 'Two equal sides cost one more. Two different sides cost the larger one.',
        gaps: ops.map((n) => ({ key: key(n), label: say(n), options: nums(4) })),
        answer: Object.fromEntries(ops.map((n) => [key(n), String(need(n, mc))])),
        check: (given) => {
          const bad = ops.find((n) => given[key(n)] !== String(need(n, mc)))
          if (!bad) return { ok: true, say: `Right. The whole expression needs ${count(need(root, mc), 'register')}.` }
          return { ok: false, say: `Look at ${say(bad)} again: its sides ask for ${asks(bad, 0, mc)} and ${asks(bad, 1, mc)}.`, show: label(root, mc) }
        },
      }
    },
  }),
  /** Task: how many values are held after each line. */
  held: view<{ lines: string[] }>({
    task: (d) => {
      const p = readProgram(d.lines)
      const rs = ranges(p)
      const h = held(rs, p.length)
      const at = p.map((_, i) => i + 1).filter((i) => h[i] > 0)
      return {
        ask: 'How many values must be held after each line? Work from the last line up.',
        clue: 'Going up past a line: drop the name it writes, then add the names it reads.',
        gaps: at.map((i) => ({ key: `l${i}`, label: p[i - 1].text, options: nums(4) })),
        answer: Object.fromEntries(at.map((i) => [`l${i}`, String(h[i])])),
        check: (given) => {
          const bad = [...at].reverse().find((i) => given[`l${i}`] !== String(h[i]))
          if (!bad) return { ok: true, say: `Right. The most is ${Math.max(...h)}, so ${count(Math.max(...h), 'register')} ${Math.max(...h) === 1 ? 'is' : 'are'} enough.` }
          return { ok: false, say: `After ${p[bad - 1].text} the values still needed are ${and(rs.filter((r) => r.from <= bad && bad < r.to).map((r) => r.name))}.`, show: bars(p) }
        },
      }
    },
  }),
}
