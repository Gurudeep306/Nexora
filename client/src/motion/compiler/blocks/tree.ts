/* Chapter 11, lesson 1: one small C program as a syntax tree and as a flow graph. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { flowGraph, parseTree, type FlowArrow, type FlowBlock } from '../draw.ts'

/** `no` numbers the assignments S1, S2, … in program order. */
export type Stmt = { kind: 'do'; text: string; no: number } | { kind: 'while'; cond: string; body: Stmt[] } | { kind: 'if'; cond: string; then: Stmt[]; other: Stmt[] } | { kind: 'switch'; on: string; cases: { value: string; body: Stmt[] }[] }

/** A little C: assignments, while, if with else, and switch whose cases end in break. */
export function readC(src: string): Stmt[] {
  const t = src.replace(/\s+/g, ' ').trim()
  let i = 0
  let no = 0
  const skip = () => {
    while (t[i] === ' ') i++
  }
  const see = (w: string) => {
    skip()
    return t.startsWith(w, i) && !(/\w$/.test(w) && /\w/.test(t[i + w.length] ?? ''))
  }
  const eat = (w: string) => {
    if (!see(w)) throw new Error(`Expected ${w} at “${t.slice(i, i + 14) || 'the end'}”.`)
    i += w.length
  }
  const cond = () => {
    eat('(')
    const from = i
    for (let d = 1; d; i++) {
      if (i >= t.length) throw new Error('A bracket is not closed.')
      if (t[i] === '(') d++
      if (t[i] === ')') d--
    }
    return t.slice(from, i - 1).trim()
  }
  const block = (): Stmt[] => {
    if (!see('{')) return [stmt()]
    eat('{')
    const out: Stmt[] = []
    while (!see('}')) out.push(stmt())
    eat('}')
    return out
  }
  const stmt = (): Stmt => {
    if (see('while')) {
      eat('while')
      return { kind: 'while', cond: cond(), body: block() }
    }
    if (see('if')) {
      eat('if')
      const c = cond()
      const then = block()
      if (!see('else')) return { kind: 'if', cond: c, then, other: [] }
      eat('else')
      return { kind: 'if', cond: c, then, other: block() }
    }
    if (see('switch')) {
      eat('switch')
      const on = cond()
      const cases: { value: string; body: Stmt[] }[] = []
      eat('{')
      while (!see('}')) {
        eat('case')
        const colon = t.indexOf(':', i)
        if (colon < 0) throw new Error('A case needs a colon after its value.')
        const value = t.slice(i, colon).trim()
        i = colon + 1
        const body: Stmt[] = []
        while (!see('break')) body.push(stmt())
        eat('break')
        eat(';')
        cases.push({ value, body })
      }
      eat('}')
      return { kind: 'switch', on, cases }
    }
    skip()
    const end = t.indexOf(';', i)
    if (end < 0) throw new Error(`Write a semicolon after “${t.slice(i, i + 14)}”.`)
    const text = t.slice(i, end).trim()
    if (!/^[A-Za-z_]\w*\s*(=|\+=|-=)\s*[^=;{}]+$/.test(text)) throw new Error(`“${text.slice(0, 20)}” cannot be read. Use assignments, while, if and switch.`)
    i = end + 1
    return { kind: 'do', text, no: ++no }
  }
  const out: Stmt[] = []
  while (i < t.length) {
    out.push(stmt())
    skip()
  }
  if (!out.length) throw new Error('Write at least one statement.')
  return out
}

/** The flow graph of structured code: blocks in program order, and which block holds each statement or test. */
export function graphOf(ss: Stmt[]): { blocks: FlowBlock[]; arrows: FlowArrow[]; home: Map<Stmt, string> } {
  const blocks: { name: string; lines: string[] }[] = []
  const arrows: FlowArrow[] = []
  const home = new Map<Stmt, string>()
  const open = () => {
    const b = { name: `B${blocks.length + 1}`, lines: [] as string[] }
    blocks.push(b)
    return b
  }
  type Loose = { from: string; label?: string }
  const land = (ls: Loose[], to: string) => ls.forEach((l) => arrows.push([l.from, to, l.label]))
  /** Lays the statements down; `loose` are the arrows that wait for the next block. Returns the arrows left open. */
  const lay = (list: Stmt[], loose: Loose[], cur: { name: string; lines: string[] } | null): { loose: Loose[]; cur: typeof cur } => {
    for (const s of list) {
      const need = () => {
        if (!cur) {
          cur = open()
          land(loose, cur.name)
          loose = []
        }
        return cur
      }
      if (s.kind === 'do') {
        need().lines.push(`S${s.no}: ${s.text}`)
        home.set(s, cur!.name)
        continue
      }
      if (s.kind === 'while') {
        // The test is a place to come back to, so it starts a block of its own.
        if (cur) loose = [{ from: cur.name }]
        cur = open()
        land(loose, cur.name)
        const test = cur.name
        cur.lines.push(`while ${s.cond}`)
        home.set(s, test)
        const end = lay(s.body, [{ from: test, label: 'yes' }], null)
        land(end.cur ? [{ from: end.cur.name }] : end.loose, test)
        loose = [{ from: test, label: 'no' }]
        cur = null
        continue
      }
      const b = need()
      home.set(s, b.name)
      if (s.kind === 'if') {
        b.lines.push(`if ${s.cond}`)
        const a = lay(s.then, [{ from: b.name, label: 'yes' }], null)
        const c = s.other.length ? lay(s.other, [{ from: b.name, label: 'no' }], null) : { loose: [{ from: b.name, label: 'no' }], cur: null }
        loose = [a, c].flatMap((x) => (x.cur ? [{ from: x.cur.name }] : x.loose))
      } else {
        b.lines.push(`switch ${s.on}`)
        loose = s.cases.flatMap((k) => {
          const x = lay(k.body, [{ from: b.name, label: k.value }], null)
          return x.cur ? [{ from: x.cur.name }] : x.loose
        })
        loose.push({ from: b.name, label: 'else' })
      }
      cur = null
    }
    return { loose, cur }
  }
  lay(ss, [], null)
  return { blocks, arrows, home }
}

/** The same program twice: what is part of what, and what runs after what. */
export function treeAndGraph(src: string): Lesson {
  const ss = readC(src)
  const { blocks, arrows, home } = graphOf(ss)
  if (blocks.length > 7) throw new Error('Use a program with at most 7 blocks.')
  const m = motion({ id: 'blocks-tree', eyebrow: 'Two pictures', title: 'Tree or graph?' })
  const T = parseTree(m, 'ast', 'Syntax tree')
  T.s.packed = true
  const node = new Map<Stmt, string>()
  let leaves = 0
  const grow = (parent: string, kids: (string | Stmt)[]) =>
    kids.forEach((k, i) => {
      const id = T.node(typeof k === 'string' ? k : k.kind === 'do' ? `S${k.no}` : k.kind)
      // Each length of label is a size of its own, so a short leaf stays small.
      m.blocks[id].group = `w${typeof k === 'string' ? 4 : k.kind.length}`
      T.attach(parent, id, i)
      if (typeof k === 'string') return void leaves++
      node.set(k, id)
      if (k.kind === 'do') leaves++
      if (k.kind === 'while') grow(id, ['test', ...k.body])
      if (k.kind === 'if') grow(id, ['test', ...k.then, ...k.other])
      if (k.kind === 'switch') grow(id, [k.on, ...k.cases.flatMap((c) => c.body)])
    })
  const root = T.node('seq')
  T.setRoot(root)
  grow(root, ss)
  if (leaves > 7) throw new Error('Use a program with at most 7 statements and tests.')
  const g = flowGraph(m, 'cfg', blocks, arrows, { title: 'Flow graph' })
  m.step('One program, two pictures', 'The tree says what is part of what; seq means one after another. The graph says what can run after what.')
  const all = [...node.keys()]
  const branch = all.find((s) => s.kind !== 'do')
  if (branch) {
    m.mark(node.get(branch)!, 'active')
    m.mark(g.id(home.get(branch)!), 'named')
    const kids = T.kids(node.get(branch)!).length
    const outs = arrows.filter(([a]) => a === home.get(branch)).length
    m.step(`${branch.kind}: ${kids} children, ${outs} ways out`, `In the tree its children are the test and the statements inside. In the graph its block has one arrow for each place control can go next.`)
  }
  const together = blocks.find((b) => all.filter((s) => s.kind === 'do' && home.get(s) === b.name).length > 1)
  if (together) {
    m.calm(false)
    const both = all.filter((s) => s.kind === 'do' && home.get(s) === together.name)
    m.mark(both.slice(0, 2).map((s) => node.get(s)!), 'group1')
    m.mark(g.id(together.name), 'named')
    m.step(`${together.name} holds ${both.length} statements`, 'They always run together, so the graph keeps them in one node. The tree gives each its own.')
  }
  const at = (n: string) => blocks.findIndex((b) => b.name === n)
  const back = arrows.find(([a, b]) => at(b) <= at(a))
  m.calm(false)
  if (back) {
    g.markEdge(back[0], back[1], 'active')
    m.step('Only the graph can go back', `${back[0]} → ${back[1]} closes a cycle: the code it goes to stands earlier. A tree never has a cycle.`, { result: 'graph: a cycle; tree: none' })
  } else m.step('No loop, no cycle', 'Every arrow goes forward here. Put in a while and one will go back. The tree never gets a cycle.', { result: 'no cycle in either' })
  return m.done()
}
