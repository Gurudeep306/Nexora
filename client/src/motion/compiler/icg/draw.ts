/* Nexora Motion, compiler, chapter 8: pieces its pictures share. */
import type { GraphApi, Motion } from '../../record.ts'
import { parseTree } from '../draw.ts'
import type { Node } from './lang.ts'

/** What a node is called. */
export const label = (n: Node) => n.name ?? (n.op === 'uminus' ? '−' : n.op)

/** The syntax tree of an expression; gives the block of every node. */
export function syntaxTree(m: Motion, id: string, root: Node, title = 'Syntax tree') {
  const t = parseTree(m, id, title)
  t.s.tight = true
  const at = new Map<Node, string>()
  const go = (n: Node): string => {
    const b = t.node(label(n))
    at.set(n, b)
    n.kids.forEach((k, i) => t.attach(b, go(k), i))
    return b
  }
  t.setRoot(go(root))
  return { tree: t, at }
}

/** A tight table: four columns fit a phone. */
export function small(m: Motion, id: string, columns: string[], rows: (string | number)[][] = [], title?: string) {
  const t = m.table(id, columns, rows, { title })
  t.s.tight = true
  return t
}
/** Code lines written from one left edge: every line is as long as the longest (a cell centres its text). */
export function flush(lines: string[]): string[] {
  const long = Math.max(0, ...lines.map((l) => l.length))
  return lines.map((l) => l.replace(/ /g, '\u00a0').padEnd(long, '\u00a0'))
}

/** A box (not a round node) in a graph: a piece of code in a flow graph. */
export function box(m: Motion, g: GraphApi, id: string, text: string, at: [number, number], under?: string) {
  g.node(id, at)
  const b = m.block(id)
  b.shape = 'cell'
  b.fields[0].value = text
  b.under = under
  return id
}

/** Reads “a=1 b=2”. */
export function readValues(text: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const p of text.trim().split(/[\s,;]+/).filter(Boolean)) {
    const x = /^([A-Za-z][A-Za-z0-9]*)=(-?\d{1,4})$/.exec(p)
    if (!x) throw new Error('Write the values like a=1 b=2.')
    out[x[1]] = Number(x[2])
  }
  return out
}
export const nth = (n: number) => ['first', 'second', 'third', 'fourth', 'fifth'][n] ?? `${n + 1}th`
/** “2 lines”, “1 line”. */
export const many = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`
