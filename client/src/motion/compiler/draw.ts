/*
  Nexora Motion, compiler: pieces more than one chapter draws. Add one when a
  second chapter needs it; keep what only one needs in its own views file.
*/
import type { Motion } from '../record.ts'

/** A parse or syntax tree: parents centred over their children, however many there are. Set `under` on a block for its attribute. */
export function parseTree(m: Motion, id: string, title?: string) {
  const t = m.tree(id, { title })
  // Without this a tree with two children per node is laid out as a binary search tree: wider, and it would jump when a third child comes.
  t.s.binary = false
  return t
}

export interface FlowBlock {
  name: string
  lines: string[]
  /** [column, row]; left out for all blocks, they are placed by the arrows. */
  at?: [number, number]
}
export type FlowArrow = [from: string, to: string, label?: string]

/**
 * Where the blocks of a flow graph stand: one row under the last block that
 * leads to it, blocks of one row side by side. `blocks` are in program order,
 * so an arrow to an earlier block (or to itself) goes back and moves nothing.
 */
export function placeBlocks(names: string[], arrows: FlowArrow[]): Record<string, [number, number]> {
  const row: Record<string, number> = {}
  names.forEach((n, i) => {
    const from = arrows.filter(([a, b]) => b === n && names.indexOf(a) < i).map(([a]) => row[a] + 1)
    // A block that only a later one reaches stands under the block before it.
    row[n] = from.length ? Math.max(...from) : i ? row[names[i - 1]] + 1 : 0
  })
  const col: Record<string, number> = {}
  for (let r = 0; r <= Math.max(...Object.values(row)); r++) {
    const here = names.filter((n) => row[n] === r)
    const want = (n: string) => {
      const p = arrows.filter(([a, b]) => b === n && row[a] < r).map(([a]) => col[a])
      return p.length ? p.reduce((x, y) => x + y, 0) / p.length : 0
    }
    const mean = here.reduce((x, n) => x + want(n), 0) / (here.length || 1)
    ;[...here].sort((a, b) => want(a) - want(b) || names.indexOf(a) - names.indexOf(b)).forEach((n, i) => (col[n] = mean + i - (here.length - 1) / 2))
  }
  return Object.fromEntries(names.map((n) => [n, [col[n], row[n]]]))
}

/**
 * A flow graph of basic blocks, with every arrow drawn. Arrows run at right
 * angles in lanes of their own, and on a phone the blocks stand in one column.
 *
 *   const g = flowGraph(m, 'cfg', [{ name: 'B1', lines: ['i = 1'] }, …], [['B1', 'B2'], ['B2', 'B2', 'yes'], …])
 *   g.line('B2', 0, { tone: 'active' })     // one line of a block
 *   g.markEdge('B2', 'B2', 'active')        // one arrow
 *   g.sets('B2', { over: 'IN {a}', under: 'OUT {b}' })
 *   m.mark(g.id('B2'), 'active')            // the whole block
 *   g.rest()                                // everything calm again
 *
 * `arrows: 'later'` keeps their room but draws none; then g.edge('B1', 'B2').
 * ENTRY and EXIT are blocks without lines. compiler/blocks/program.ts works
 * the blocks and arrows out from a program the reader typed.
 */
export function flowGraph(m: Motion, id: string, blocks: FlowBlock[], arrows: FlowArrow[], o: { title?: string; arrows?: 'later' } = {}) {
  const g = m.flow(id, arrows.map(([a, b]) => [a, b]), { title: o.title })
  const at = placeBlocks(blocks.map((b) => b.name), arrows)
  for (const b of blocks) g.block(b.name, b.lines, b.at ?? at[b.name])
  if (o.arrows !== 'later') for (const [a, b, label] of arrows) g.edge(a, b, { label })
  return g
}
