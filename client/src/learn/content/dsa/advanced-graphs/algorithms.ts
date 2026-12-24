import type { Algorithm } from '../../../engine/types'
import { tame } from '../graph-basics/kit'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'
import { scenes } from './stories'

/** Every animation of the chapter, kept within the figure grammar's per-frame limits. */
export const algorithms: Algorithm[] = [...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4, ...scenes].map((a) => ({ ...a, run: (inp) => tame(a.run(inp)) }))
