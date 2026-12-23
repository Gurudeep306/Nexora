/* Nexora Motion, discrete: the views of chapter 5. How to write one: docs/ui/discrete-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { choose, picks, tray } from '../choose.ts'
import { back, buildTwo, images, two } from '../functions/compose.ts'
import { bool, every, fold, inside, miss, tree } from '../functions/count.ts'
import { build, land, mod, pairOff, sizes, solve, split, swaps, tied, turn } from '../functions/single.ts'

export const views: Views = {
  // 5.1 One-one, onto, inverse
  land, mod, build, turn, solve, pairOff, sizes, tied, swaps, split,
  // 5.2 Composition and images
  two, buildTwo, images, back,
  // 5.3 Counting
  every, tree, fold, miss, inside, bool,
  // Tasks
  choose, picks, tray,
}
