/* Chapter 11, lesson 1: leaders, blocks, the flow graph and its paths. */
import { motion, type Motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { flowGraph, type FlowArrow } from '../draw.ts'
import type { Control, Input, Task } from '../view.ts'
import { basicBlocks, flowEdges, leaders, leaves, readProgram, type Program } from './program.ts'

export interface Programs {
  tries: { name: string; lines: string[] }[]
}
export const programControl = (d: Programs, label = 'Your program, one line each'): Control => ({ kind: 'lines', key: 'code', label, tries: d.tries, max: 420 })

/** A program small enough to draw. */
export function readShort(src: string, most = 17): Program {
  const p = readProgram(src.split('\n'))
  if (p.lines.length > most) throw new Error(`Use at most ${most} lines.`)
  const long = p.lines.find((l) => l.text.length > 26)
  if (long) throw new Error(`Line ${long.n} is too long to draw. Use at most 26 characters.`)
  return p
}

const names = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** A space that is kept as it is. */
const NB = '\u00a0'

/** The program as a listing, each line with its number (and its label, when jumps use one). */
export function program(m: Motion, p: Program, title?: string) {
  const wide = Math.max(...p.lines.map((l) => (l.label ?? String(l.n)).length))
  return m.listing('code', p.lines.map((l) => `${(l.label ?? String(l.n)).padStart(wide, NB)}${NB}${NB}${l.text}`), { title })
}

/** Leaders are flagged by the three rules, then the code is cut in front of every flag. */
export function cutBlocks(p: Program): Lesson {
  const m = motion({ id: 'blocks-cut', eyebrow: 'Basic blocks', title: 'Find the leaders, then cut' })
  const L = program(m, p)
  const why = leaders(p)
  const blocks = basicBlocks(p)
  const n = (k: number) => p.lines[k].n
  const flag = (k: number, text: string) => {
    m.mark(L.at(k), 'group1')
    L.beside(L.at(k), text)
  }
  let found = 1
  flag(0, 'first')
  m.set({ leaders: found })
  m.step(`Rule 1: line ${n(0)} is a leader`, 'Control enters the program here, so the first line always starts a block.')
  const targets = [...why].filter(([, r]) => r.includes('target')).map(([k]) => k)
  if (targets.length) {
    const fresh = targets.filter((k) => k !== 0)
    fresh.forEach((k) => flag(k, 'target'))
    m.set({ leaders: (found += fresh.length) })
    m.step(`Rule 2: ${count(targets.length, 'jump target')}`, `${targets.length === 1 ? 'A jump lands' : 'Jumps land'} on ${targets.length === 1 ? 'line' : 'lines'} ${names(targets.map(n))}. Control can enter there from somewhere else, so a block must start there.${targets.includes(0) ? ` Line ${n(0)} is already a leader.` : ''}`)
  }
  const after = [...why].filter(([, r]) => r.includes('after')).map(([k]) => k)
  if (after.length) {
    const fresh = after.filter((k) => why.get(k)!.length === 1)
    const again = after.filter((k) => !fresh.includes(k))
    fresh.forEach((k) => flag(k, 'after jump'))
    m.set({ leaders: (found += fresh.length) })
    m.step(`Rule 3: ${after.length === 1 ? 'the line' : `${after.length} lines`} after a jump`, `A jump ends its block, so line${after.length === 1 ? '' : 's'} ${names(after.map(n))} start${after.length === 1 ? 's' : ''} a new one.${again.length ? ` ${again.length === after.length ? 'Already flagged, so nothing new' : `Line${again.length === 1 ? '' : 's'} ${names(again.map(n))} already had a flag`}.` : ''}`)
  }
  blocks.forEach((b) => L.cut(L.at(b.from), b.name))
  const size = (b: (typeof blocks)[number]) => b.to - b.from + 1
  const big = blocks.reduce((a, b) => (size(b) > size(a) ? b : a))
  m.step('Cut in front of every leader', `One leader, one block: ${count(blocks.length, 'block')}. The largest is ${big.name} with ${count(size(big), 'line')}.`, { result: count(blocks.length, 'block') })
  return m.done()
}

/** Blocks with their arrows, drawn from the last line of each. */
export function drawGraph(p: Program, ends: boolean): Lesson {
  const m = motion({ id: 'blocks-graph', eyebrow: 'Flow graph', title: 'Blocks become nodes' })
  const blocks = basicBlocks(p)
  if (blocks.length > 8) throw new Error('Use a program with at most 8 blocks.')
  const edges = flowEdges(p, blocks)
  const out = leaves(p, blocks)
  const arrows: FlowArrow[] = [...(ends ? [['ENTRY', 'B1'] as FlowArrow] : []), ...edges.map((e): FlowArrow => [e.from, e.to]), ...(ends ? out.map((b): FlowArrow => [b, 'EXIT']) : [])]
  const nodes = [...(ends ? [{ name: 'ENTRY', lines: [] }] : []), ...blocks.map((b) => ({ name: b.name, lines: p.lines.slice(b.from, b.to + 1).map((l) => (l.to === undefined ? l.text : l.text.replace(/goto .*/, `goto ${blocks.find((x) => x.from === l.to)!.name}`))) })), ...(ends ? [{ name: 'EXIT', lines: [] }] : [])]
  const g = flowGraph(m, 'cfg', nodes, arrows, { arrows: 'later' })
  m.set({ nodes: nodes.length, edges: 0 })
  m.step(`${count(nodes.length, 'node')}`, `One node for each basic block${ends ? ', and one each for ENTRY and EXIT' : '. ENTRY and EXIT are not counted here'}. Now look only at the last line of each block.`)
  let drawn = 0
  if (ends) {
    g.edge('ENTRY', 'B1', { tone: 'active' })
    m.set({ edges: ++drawn })
    m.step('ENTRY goes to the first block', 'The program starts at its first line.')
  }
  for (const b of blocks) {
    g.rest()
    const mine = edges.filter((e) => e.from === b.name)
    const last = p.lines[b.to]
    g.line(b.name, b.to - b.from, { tone: 'active' })
    for (const e of mine) {
      g.edge(e.from, e.to, { tone: 'active', label: last.cond && mine.length > 1 ? (e.how.includes('jump') ? 'yes' : 'no') : undefined })
      drawn++
    }
    const quits = out.includes(b.name)
    if (quits && ends) {
      g.edge(b.name, 'EXIT', { tone: 'active', label: last.cond ? 'no' : undefined })
      drawn++
    }
    m.set({ edges: drawn })
    const to = mine.map((e) => e.to)
    const n = mine.length + (quits && ends ? 1 : 0)
    const text = last.cond
      ? mine.some((e) => e.how.length === 2)
        ? 'The jump goes to the very next block, so both ways are the same arrow.'
        : `A conditional jump: yes goes to ${mine.find((e) => e.how.includes('jump'))!.to}, no ${quits ? 'runs off the end of the code' : 'falls into the next block'}.`
      : last.to !== undefined
        ? 'A goto without a condition has one way out. It never falls into the next block.'
        : !last.falls
          ? `${last.op} ends the program here.`
          : quits
            ? 'The last line of the program: control leaves the code.'
            : 'No jump at the end, so control falls into the next block.'
    m.step(n ? `${b.name}: ${count(n, 'arrow')}${to.includes(b.name) ? ', one to itself' : ''}` : `${b.name}: no arrow`, text, b === blocks.at(-1) ? { result: `${nodes.length} nodes, ${drawn} edges` } : {})
  }
  return m.done()
}

/** The number of ways to reach each block, added up along the arrows. */
export function countPaths(p: Program): Lesson {
  const m = motion({ id: 'blocks-paths', eyebrow: 'Flow graph', title: 'Count the paths' })
  const blocks = basicBlocks(p)
  if (blocks.length > 11) throw new Error('Use a program with at most 11 blocks.')
  const edges = flowEdges(p, blocks)
  const order = blocks.map((b) => b.name)
  const back = edges.find((e) => order.indexOf(e.to) <= order.indexOf(e.from))
  if (back) throw new Error(`The arrow ${back.from} → ${back.to} goes back, so there is a loop: a path can take it any number of times. Use a program without loops.`)
  const out = leaves(p, blocks)
  const g = flowGraph(m, 'cfg', blocks.map((b) => ({ name: b.name, lines: p.lines.slice(b.from, b.to + 1).map((l) => (l.to === undefined ? l.text : l.cond ? l.text.replace(/ goto .*/, '') : `goto ${blocks.find((x) => x.from === l.to)!.name}`)) })), edges.map((e) => [e.from, e.to]))
  for (const b of blocks) g.sets(b.name, { under: '?' })
  const ways: Record<string, number> = { B1: 1 }
  g.sets('B1', { under: '1 path', tone: 'active' })
  m.step('One way to be at the start', 'Write 1 under the first block. Every other block gets the sum over its incoming arrows.')
  for (const b of order.slice(1)) {
    g.rest()
    const from = edges.filter((e) => e.to === b)
    ways[b] = from.reduce((s, e) => s + ways[e.from], 0)
    for (const e of from) g.markEdge(e.from, e.to, 'active')
    g.sets(b, { under: count(ways[b], 'path'), tone: 'active' })
    m.step(from.length ? `${b}: ${from.map((e) => ways[e.from]).join(' + ')}${from.length > 1 ? ` = ${ways[b]}` : ''}` : `${b}: 0`, from.length > 1 ? `Arrows come in from ${names(from.map((e) => e.from))}. A path arrives by exactly one of them, so add.` : from.length ? `Only ${from[0].from} leads here, so the number is the same.` : 'No arrow comes in, so no path gets here.', b === order.at(-1) ? { result: count(out.reduce((s, x) => s + ways[x], 0), 'path') } : {})
  }
  return m.done()
}

/** The reader names the leaders; a wrong list is shown the rule it broke. */
export function pickLeaders(lines: string[]): Task {
  const p = readProgram(lines)
  const right = [...leaders(p).keys()].map((k) => p.lines[k].n)
  const why = leaders(p)
  return {
    ask: `Which lines are leaders? ${p.lines.map((l) => `(${l.n}) ${l.text}`).join('   ')}`,
    clue: 'The first line, every line a jump goes to, and every line that stands right after a jump.',
    gaps: [{ key: 'leaders', label: 'Line numbers', max: 40 }],
    answer: { leaders: right.join(' ') },
    check: ({ leaders: given }: Input) => {
      const got = [...new Set((given.match(/\d+/g) ?? []).map(Number))]
      const missed = right.find((n) => !got.includes(n))
      const extra = got.find((n) => !right.includes(n))
      if (missed === undefined && extra === undefined) return { ok: true, say: `Right: ${right.length} leaders, so ${right.length} blocks.` }
      if (missed !== undefined) {
        const r = why.get(p.lines.findIndex((l) => l.n === missed))!
        return { ok: false, say: `Line ${missed} is missing: ${r.includes('first') ? 'it is the first line' : r.includes('target') ? 'a jump goes to it' : 'it stands right after a jump'}.`, show: cutBlocks(p) }
      }
      return { ok: false, say: `Line ${extra} is not a leader: no jump goes to it, and the line before it is no jump.`, show: cutBlocks(p) }
    },
  }
}
