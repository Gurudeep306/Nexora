import type { Algorithm } from '../../../engine/types'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'
import { algorithms5 } from './algorithms5'
import { scenes } from './stories'
import { tame } from './kit'

/** The Graphs, BFS and DFS chapter's animations, each kept within the figure grammar's per-frame limits. */
export const algorithms: Algorithm[] = [...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4, ...algorithms5, ...scenes].map((a) => ({
  ...a,
  run: (inp) => tame(a.run(inp)),
}))
