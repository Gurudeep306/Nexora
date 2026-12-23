/* Nexora Motion, discrete: classes, partitions and what is made of two of them (chapter 4, lesson 3). */
import { view, type Input } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle, columns } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import type { NetColour } from '../net/picture.ts'
import { broken, classes, fromBlocks, has, holds, isEquivalence, list, make, pairsOf, readBlocks, readPairs, reflexive, say, transitive, write, type P2, type Prop } from './rel.ts'
import { readSet, ruleOn, tidy, type Domain } from './rule.ts'
import { reason } from './props.ts'

const colour = (i: number) => ((i % 6) + 1) as NetColour
/** Classes in rows, the members of one side by side. */
const rows = (cs: string[][], step = 0.5): Places => Object.fromEntries(cs.flatMap((c, y) => c.map((v, x) => [v, [x * 0.55, y * step]] as const))) as Places

interface Ruled { tries: string[]; set: string; sets?: string[]; domain?: Domain; say?: string }
/** A rule: is it an equivalence? If so its elements are pulled together, if not the drawing stops at the pair that breaks it. */
export const grouped = view<Ruled>({
  controls: (d) => [
    { kind: 'text', key: 'rule', label: 'Your own, such as x - y is a multiple of 4', tries: d.tries, max: 48 },
    { kind: 'text', key: 'set', label: 'Your own elements', tries: d.sets ?? [d.set], max: 40 },
  ],
  make(d, { rule, set }: Input) {
    const names = readSet(set, 10)
    const r = make(names, ruleOn(rule, names, d.domain))
    const m = motion({ id: 'relations-classes', eyebrow: 'Relations', title: 'Related elements pull together' })
    const n = new Net(m, circle(names, names.length < 4 ? 0.8 : Math.min(1.15, names.length / 5)))
    const twoWay = holds(r, 'symmetric')
    const plain = pairsOf(r).filter(([a, b]) => a !== b && (!twoWay || names.indexOf(a) < names.indexOf(b)))
    if (!twoWay) for (const [a, b] of plain) n.edges.set(`${a}>${b}`, { id: `${a}>${b}`, a, b, directed: true, bend: 0.1 })
    else for (const [a, b] of plain) n.join(a, b, names.length > 5 ? { bend: 0.001 } : {})
    n.step(tidy(rule).slice(0, 60), `Two elements are joined when the rule holds${twoWay ? ', and it holds both ways' : ''}. Loops are not drawn.`)
    const bad = (['reflexive', 'symmetric', 'transitive'] as Prop[]).find((p) => !holds(r, p))
    if (bad) {
      const w = broken(r, bad)!
      const touched = [...new Set([...w.have, w.missing!].flat())]
      for (const e of n.edges.values()) e.tone = 'gone'
      const edge = ([a, b]: P2) => [...n.edges.values()].find((e) => (e.a === a && e.b === b) || (twoWay && e.a === b && e.b === a))
      for (const p of w.have) if (edge(p)) edge(p)!.tone = 'now'
      const [a, b] = w.missing!
      if (a !== b && !edge([a, b])) n.edges.set('missing', { id: 'missing', a, b, directed: !twoWay || undefined, tone: 'bad', dash: true, bend: 0.1 })
      n.mark(touched, 'bad')
      n.step(`Not ${bad}, so not an equivalence`, `${reason(r, bad, w)} One broken property is enough.`)
      return n.done()
    }
    n.step('Reflexive, symmetric and transitive', 'On these elements all three hold. So the elements must fall into separate groups. Let us collect them.')
    const cs = classes(r)
    cs.forEach((c, i) => {
      n.calm(true)
      // From here a box says who is related; the lines would only cross it.
      n.edges.clear()
      const wait = cs.slice(i + 1).flat()
      const wide = Math.max(...cs.map((q) => q.length))
      const top = ((Math.max(cs.length, Math.ceil(names.length / 2)) - 1) * 0.5) / 2
      const beside = wide > 3 ? 1 : 2
      const left = (wide * 0.55 - 0.2 + beside * 0.55) / 2
      n.move(Object.fromEntries(Object.entries(rows(cs)).filter(([v]) => !wait.includes(v)).map(([v, [x, y]]) => [v, [x - left, y - top] as [number, number]])))
      // Those still waiting stand beside the rows.
      wait.forEach((v, k) => n.move({ [v]: [wide * 0.55 + 0.35 - left + (k % beside) * 0.55, Math.floor(k / beside) * 0.5 - top] }))
      n.groups = [...n.groups, { id: `c${i}`, nodes: c, colour: colour(i) }]
      n.step(`Class of ${c[0]}: {${c.join(', ')}}`, c.length === 1 ? `${c[0]} is related only to itself. A class can hold one element.` : `Everything related to ${c[0]}. Any other member would name the same class.`)
    })
    n.step(`${cs.length} ${cs.length === 1 ? 'class' : 'classes'}`, d.say ?? `Sizes ${cs.map((c) => c.length).join(' + ')} = ${names.length}: every element is in exactly one class. Pairs: ${cs.map((c) => `${c.length}²`).join(' + ')} = ${pairsOf(r).length}.`)
    return n.done()
  },
})

/** f: A → B. Elements with one output share a box, and the boxes match the outputs that are used. */
export const fibres = view<{ B: string[]; tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'f', label: `Your own f, such as 1${d.B[0]} 2${d.B[0]}`, tries: d.tries, max: 34 }],
  make(d, { f: text }) {
    const f = new Map<string, string>()
    for (const w of text.split(/[\s,]+/).filter(Boolean)) {
      if (!/^\d[a-z]$/.test(w) || !d.B.includes(w[1])) throw new Error(`“${w}” is not understood. Write an input and its output, such as 1${d.B[0]}. The outputs are ${d.B.join(', ')}.`)
      if (f.has(w[0])) throw new Error(`${w[0]} has two outputs. A function gives exactly one.`)
      f.set(w[0], w[1])
    }
    if (f.size < 2 || f.size > 7) throw new Error('Use 2 to 7 inputs.')
    const A = [...f.keys()].sort()
    const m = motion({ id: 'relations-fibres', eyebrow: 'Relations', title: 'Same output, same box' })
    const n = new Net(m, columns(A, d.B, 1.9), A.map((a): P2 => [a, f.get(a)!]), { directed: true })
    n.step('A function f from A to B', 'Call two inputs related when f gives them the same output. “Same” is reflexive, symmetric and transitive.')
    const used = d.B.filter((b) => A.some((a) => f.get(a) === b))
    const order = used.map((b) => A.filter((a) => f.get(a) === b))
    let y = 0
    const at: Places = {}
    const mid: Record<string, number> = {}
    order.forEach((c, i) => {
      c.forEach((a, k) => (at[a] = [0, y + k * 0.42]))
      mid[used[i]] = y + ((c.length - 1) * 0.42) / 2
      y += c.length * 0.42 + 0.26
    })
    const idle = d.B.filter((b) => !used.includes(b))
    idle.forEach((b, i) => (mid[b] = y + i * 0.5))
    d.B.forEach((b) => (at[b] = [1.9, mid[b]]))
    n.move(at)
    n.groups = order.map((c, i) => ({ id: `c${i}`, nodes: c, colour: colour(i) }))
    n.step(`${order.length} boxes, one for each output used`, `Inputs with the same output moved together: ${say(order)}.`)
    order.forEach((c, i) => {
      n.calm(true).mark(used[i], 'now')
      c.forEach((a) => n.markEdge(a, used[i], 'now'))
      n.step(`F([${c[0]}]) = ${used[i]}`, c.length > 1 ? `Whichever member you take, ${c.join(', ')}, the answer is ${used[i]}. So F may be defined on the whole box.` : `The box holds ${c[0]} alone, and F gives what f gave.`)
    })
    n.calm(true)
    if (idle.length) n.mark(idle, 'bad')
    n.step(idle.length ? 'F is one-to-one, but not onto' : 'F is one-to-one and onto', idle.length ? `${idle.join(', ')} ${idle.length === 1 ? 'has' : 'have'} no input, so no box points there. f was not onto, and F is not either.` : 'Different boxes have different outputs, and every output has its box. The boxes and the outputs match one to one.')
    return n.done()
  },
})

/** Reflexive and transitive: those who reach each other form a class; between the classes the arrows go one way. */
export const mutual = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'r', label: 'Your own arrows, such as ab ba bc', tries: d.tries, max: 40 }],
  make(_, { r: text }) {
    const g = readPairs(text, 6, false)
    const r = transitive(reflexive(make(g.names, (a, b) => g.edges.some(([x, y]) => x === a && y === b))))
    const m = motion({ id: 'relations-mutual', eyebrow: 'Relations', title: 'Both ways makes a class' })
    const n = new Net(m, circle(g.names), [], { directed: true })
    for (const [a, b] of g.edges) n.join(a, b, { bend: 0.13 })
    n.step('R: a leads to b', 'Read a R b as “from a you can get to b, in any number of steps”. That is reflexive and transitive, but not symmetric.')
    const both = make(g.names, (a, b) => has(r, a, b) && has(r, b, a))
    const cs = classes(both)
    cs.forEach((c, i) => {
      n.calm(true)
      for (const [a, b] of g.edges) if (c.includes(a) && c.includes(b)) n.markEdge(a, b, 'now')
      n.groups = [...n.groups, { id: `c${i}`, nodes: c, colour: colour(i) }]
      c.forEach((v) => n.tag(v, i + 1))
      n.step(`Class ${i + 1}: {${c.join(', ')}}`, c.length > 1 ? `From each of them you get to each other and back. So a R b and b R a both hold.` : `No other element leads to ${c[0]} and back. It is a class alone.`)
    })
    n.calm(true)
    const cross = g.edges.filter(([a, b]) => !has(both, a, b))
    cross.forEach(([a, b]) => n.markEdge(a, b, 'on'))
    n.step(cross.length ? 'Between classes: one way only' : 'No arrow between the classes', cross.length ? 'If an arrow came back, the two classes would be one. So the classes themselves stand in an order.' : isEquivalence(r) ? 'Here R was symmetric already, so R and E are the same.' : 'Each class keeps to itself.')
    return n.done()
  },
})

const cellId = (a: string, b: string) => `${a}${b}`
/** A partition fills a matrix; when the names of one block stand together, the ones form squares. */
export const blocks = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'p', label: 'Your own partition, such as ac|b|de', tries: d.tries, max: 16 }],
  make(_, { p: text }) {
    const bs = readBlocks(text, 5)
    const r = fromBlocks(bs)
    const names = r.names
    const U = 0.44
    const m = motion({ id: 'relations-blocks', eyebrow: 'Relations', title: 'Each block is a full square' })
    const at = (order: string[]): Places => Object.fromEntries([...order.flatMap((a, i) => order.map((b, j) => [cellId(a, b), [(j + 1) * U, (i + 1) * U]] as const)), ...order.flatMap((a, i) => [[`r${a}`, [0, (i + 1) * U]] as const, [`c${a}`, [(i + 1) * U, 0]] as const])]) as Places
    const n = new Net(m, at(names))
    for (const a of names) {
      n.label(`r${a}`, a).label(`c${a}`, a).mark([`r${a}`, `c${a}`], 'seen')
      for (const b of names) n.label(cellId(a, b), '0').mark(cellId(a, b), 'gone')
    }
    n.step(`The partition ${say(bs)}`.slice(0, 60), 'Two elements are related when they are in the same block. A cell will hold a 1 for each related pair.')
    bs.forEach((b, i) => {
      for (const x of b) for (const y of b) n.label(cellId(x, y), '1').mark(cellId(x, y), null).colour(cellId(x, y), colour(i))
      n.step(`Block {${b.join(', ')}}: ${b.length}² = ${b.length ** 2} ${b.length === 1 ? 'pair' : 'pairs'}`, b.length === 1 ? `Only ${write([b[0], b[0]])}.` : 'Everyone with everyone, in both directions, and each with itself.')
    })
    if (bs.flat().join() !== names.join()) {
      n.move(at(bs.flat()))
      n.step('Write the names block by block', 'Rows and columns change places together, so the relation is the same. The ones slide into squares along the diagonal.')
    }
    const sum = bs.map((b) => `${b.length ** 2}`).join(' + ')
    n.step(`${bs.length > 1 ? `${sum} = ` : ''}${pairsOf(r).length} pairs`, bs.length === 1 ? 'One block gives n²: the largest equivalence relation.' : bs.length === names.length ? 'Every element alone gives n: the smallest equivalence relation.' : 'Add the squares of the block sizes.')
    return n.done()
  },
})

interface Two { tries: string[]; seconds: string[]; ops?: ('and' | 'or' | 'close')[] }
const OPS = { and: 'R ∩ S', or: 'R ∪ S', close: 'Smallest equivalence with both' } as const
/** Two partitions laid on each other. */
export const overlay = view<Two>({
  controls: (d) => [
    { kind: 'text', key: 'p', label: 'Classes of R, such as ab|cd', tries: d.tries, max: 14 },
    { kind: 'text', key: 'q', label: 'Classes of S, such as bc|a|d', tries: d.seconds, max: 14 },
    { kind: 'choice', key: 'op', label: 'What to form', options: (d.ops ?? ['and', 'or']).map((o): [string, string] => [o, OPS[o]]) },
  ],
  make(_, { p, q, op }) {
    const [P, Q] = [readBlocks(p, 6), readBlocks(q, 6)]
    const [r, s] = [fromBlocks(P), fromBlocks(Q)]
    if (r.names.join() !== s.names.join()) throw new Error('Both partitions must have the same elements.')
    const m = motion({ id: 'relations-overlay', eyebrow: 'Relations', title: 'Two partitions on one set' })
    const at = circle(r.names)
    const n = new Net(m, at)
    const line = (rel: typeof r, c: NetColour, bend: number, dash?: boolean) => {
      for (const [a, b] of pairsOf(rel)) if (a < b) n.join(a, b, { colour: c, bend, dash })
    }
    const key = 'Solid lines are R, dashed lines are S.'
    line(r, 1, 0.1)
    n.step(`R has the classes ${say(P)}`.slice(0, 60), 'A line joins two elements that R relates. Loops and directions are left out: they are always there.')
    line(s, 2, -0.1, true)
    n.step(`S has the classes ${say(Q)}`.slice(0, 60), key)
    const [and, or] = [make(r.names, (a, b) => has(r, a, b) && has(s, a, b)), make(r.names, (a, b) => has(r, a, b) || has(s, a, b))]
    const redraw = (rel: typeof r, tone: 'on') => {
      for (const e of [...n.edges.keys()]) n.edges.delete(e)
      for (const [a, b] of pairsOf(rel)) if (a < b) n.join(a, b, { tone })
    }
    const group = (cs: string[][]) => (n.groups = cs.map((c, i) => ({ id: `g${i}`, nodes: c, colour: colour(i + 2) })))
    if (op === 'and') {
      redraw(and, 'on')
      n.step('Keep only the pairs that are in both', pairsOf(and).some(([a, b]) => a !== b) ? `A solid and a dashed line at the same place: ${list(pairsOf(and).filter(([a, b]) => a < b), 5)}.` : 'No two different elements are joined by both. Only the loops are left.')
      group(classes(and))
      n.step(`${classes(and).length} classes: ${say(classes(and))}`.slice(0, 60), 'Each class of R is cut by the classes of S. A shortcut that both had is still in both, so the intersection is always an equivalence.')
      return n.done()
    }
    redraw(or, 'on')
    n.step('Take every pair of either', 'Loops and ways back are still there. Only a shortcut can be missing.')
    const w = broken(or, 'transitive')
    if (w && op === 'or') {
      n.calm(true)
      w.have.forEach(([a, b]) => n.markEdge(a, b, 'now'))
      n.join(w.missing![0], w.missing![1], { tone: 'bad', dash: true })
      n.step('The union is not transitive', `${write(w.have[0])} and ${write(w.have[1])} come from different relations, and nobody brought ${write(w.missing!)}.`)
      return n.done()
    }
    const full = transitive(or)
    if (w) {
      n.calm(true)
      const add = pairsOf(full).filter(([a, b]) => a < b && !has(or, a, b))
      add.forEach(([a, b]) => n.join(a, b, { tone: 'now' }))
      n.step(`${add.length} missing ${add.length === 1 ? 'line' : 'lines'} added`, 'Close the union under shortcuts. Classes that touch melt into one.')
    }
    n.calm(true)
    group(classes(full))
    n.step(`${classes(full).length} ${classes(full).length === 1 ? 'class' : 'classes'}: ${say(classes(full))}`.slice(0, 60), w ? 'This is the smallest equivalence relation that contains both.' : 'This time no shortcut is missing, so the union is an equivalence. That is luck, not a rule.')
    return n.done()
  },
})
