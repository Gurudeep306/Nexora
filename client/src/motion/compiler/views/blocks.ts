/* Nexora Motion, compiler: the pictures of chapter 11 (Part I). The work is in ../blocks/. */
import { view, type Control, type Views } from '../view.ts'
import { countPaths, cutBlocks, drawGraph, pickLeaders, programControl, readShort, type Programs } from '../blocks/graph.ts'
import { countTask, growDag, rebuild } from '../blocks/dag.ts'
import { moveOut, nameTask, peephole, reduceLoop, rewrite, type Rule } from '../blocks/change.ts'
import { alias, aliasControls, saved, savedControls, type Alias, type Saved } from '../blocks/memory.ts'
import { treeAndGraph } from '../blocks/tree.ts'

const needed = (tries: string[]): Control => ({ kind: 'text', key: 'need', label: 'Needed later', tries, max: 24, empty: 'nothing' })

export const views: Views = {
  /** Leaders by the three rules, then the cut. */
  cut: view<Programs>({ controls: (d) => [programControl(d)], make: (_, i) => cutBlocks(readShort(i.code)) }),
  /** The flow graph, arrow by arrow. */
  graph: view<Programs & { ends?: boolean }>({
    controls: (d) => [programControl(d), { kind: 'choice', key: 'ends', label: 'Count ENTRY and EXIT', options: [['no', 'Blocks only'], ['yes', 'With ENTRY and EXIT']], value: d.ends ? 'yes' : 'no' }],
    make: (_, i) => drawGraph(readShort(i.code), i.ends === 'yes'),
  }),
  /** Paths from the first block, added up along the arrows. */
  paths: view<Programs>({ controls: (d) => [programControl(d)], make: (_, i) => countPaths(readShort(i.code, 24)) }),
  /** A little C as a syntax tree and as a flow graph. */
  tree: view<Programs>({ controls: (d) => [programControl(d, 'Your program in C')], make: (_, i) => treeAndGraph(i.code) }),
  /** Name the leaders of a program. */
  leaders: view<{ lines: string[] }>({ task: (d) => pickLeaders(d.lines) }),

  /** The DAG, line by line. */
  dag: view<Programs & { smallest?: boolean }>({
    controls: (d) => [programControl(d, 'Your block, one assignment a line'), { kind: 'choice', key: 'how', label: 'Which DAG', options: [['plain', 'As written'], ['smallest', 'Smallest']], value: d.smallest ? 'smallest' : 'plain' }],
    make: (_, i) => growDag(i.code, i.how === 'smallest'),
  }),
  /** The block written back from its DAG. */
  rebuild: view<Programs & { need: string[] }>({ controls: (d) => [programControl(d, 'Your block, one assignment a line'), needed(d.need)], make: (_, i) => rebuild(i.code, i.need) }),
  /** Count the nodes and edges of a DAG. */
  count: view<{ lines: string[]; smallest?: boolean }>({ task: (d) => countTask(d.lines, !!d.smallest) }),

  /** A block through the optimisations. */
  optimise: view<Programs & { need: string[]; rules?: Rule[] }>({ controls: (d) => [programControl(d, 'Your block, one assignment a line'), needed(d.need)], make: (d, i) => rewrite(i.code, i.need, d.rules) }),
  /** Name one change. */
  name: view<{ before: string[]; after: string[]; need: string[] }>({ task: (d) => nameTask(d.before, d.after, d.need) }),
  /** A store between two reads. */
  alias: view<Alias>({ controls: aliasControls, make: alias }),
  /** Operations counted before and after. */
  saved: view<Saved>({ controls: savedControls, make: saved }),
  /** Loop-invariant code motion. */
  motion: view<Programs>({ controls: (d) => [programControl(d, 'Your loop, one line each')], make: (_, i) => moveOut(i.code) }),
  /** A multiplication in a loop becomes an addition. */
  reduce: view<Programs>({ controls: (d) => [programControl(d, 'Your loop, one line each')], make: (_, i) => reduceLoop(i.code) }),
  /** Small changes on neighbouring lines. */
  peephole: view<Programs>({ controls: (d) => [programControl(d, 'Your code, with labels for jumps')], make: (_, i) => peephole(i.code) }),
}
