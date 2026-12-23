/* Nexora Motion, compiler: the pictures of chapter 11 (Part I). The work is in ../blocks/. */
import { view, type Views } from '../view.ts'
import { countPaths, cutBlocks, drawGraph, pickLeaders, programControl, readShort, type Programs } from '../blocks/graph.ts'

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
  /** Name the leaders of a program. */
  leaders: view<{ lines: string[] }>({ task: (d) => pickLeaders(d.lines) }),
}
