/* Chapter 10, indexing: dense and sparse, B-trees, B+ trees, hashing. The figures are in ../index/, worked out by ../rules/. Guide: docs/ui/database-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { views as files } from '../index/files.ts'
import { views as hashing } from '../index/hashing.ts'
import { views as lab } from '../index/lab.ts'
import { views as nodes, type Form } from '../index/nodes.ts'
import { views as trees } from '../index/trees.ts'
import { btreeOrder, build, drawn, height, innerOrder, leafOrder, levelsFor, range, remove, search, type Drawn, type Kind, type Sizes } from '../rules/btree.ts'
import { extendible, extInsert } from '../rules/hash.ts'
import { blocksOf, indexLevels, perBlock } from '../rules/storage.ts'

type What = 'splits' | 'height' | 'reads' | 'order' | 'nodes' | 'index blocks' | 'levels' | 'range' | 'buckets'
/** The number a task asks for, worked out from the data of the figure that shows the way. */
function answer(what: What, x: Record<string, never>): number {
  const d = x as unknown as { rules: Kind; keys: number[]; start: Drawn; tries: string[]; find: number; from: number; to: number; form: Form; records: number; record: number; block: number; entry: number; kind: 'dense' | 'sparse'; leaf: number; fan: number; depth: number; size: number }
  const typed = () => d.tries[0].split(/\s+/).map(Number)
  switch (what) {
    case 'splits': { const { splits } = build(typed(), d.rules); return splits.leaf + splits.inner }
    case 'height': return height(build(typed(), d.rules).tree)
    case 'nodes': { let t = drawn(d.start, d.rules); for (const v of typed()) t = remove(t, d.rules, v).at(-1)!.tree; return Object.keys(t.nodes).length }
    case 'reads': return search(build(d.keys, d.rules).tree, d.rules, d.find).path.length
    case 'range': return range(build(d.keys, d.rules).tree, d.rules, d.from, d.to).reads
    case 'order': return { inner: innerOrder, leaf: leafOrder, b: btreeOrder }[d.form](d as unknown as Sizes)
    case 'index blocks': return indexLevels(d.kind === 'dense' ? d.records : blocksOf(d.records, d.record, d.block), perBlock(d.block, d.entry)).reduce((a, b) => a + b, 0)
    case 'levels': return levelsFor(d.records, d.leaf, d.fan).length
    case 'buckets': { let t = extendible(d.depth, d.size); for (const v of typed()) t = extInsert(t, v).at(-1)!.table; return Object.keys(t.buckets).length }
  }
}

export const views: Views = {
  ...files,
  ...trees,
  ...nodes,
  ...hashing,
  ...lab,
  /** A task on one of the figures above: the number is worked out, and a wrong answer is shown the way. */
  ask: view<{ ask: string; lines?: string[]; clue?: string; label: string; options: string[]; what: What; run: string; data: Record<string, never> }>({
    problems: (d) => (views[d.run]?.make ? [] : [`there is no view ${d.run}`]),
    task: (d) => {
      const right = String(answer(d.what, d.data))
      return {
        ask: d.ask, lines: d.lines, clue: d.clue, gaps: [{ key: 'x', label: d.label, options: d.options }], answer: { x: right },
        check: (g) => (g.x === right ? { ok: true, say: `Yes, ${right}.` } : { ok: false, say: 'Not yet. Watch it happen.', show: views[d.run].make!(d.data, {}) }),
      }
    },
  }),
}
