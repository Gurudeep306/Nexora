/* Nexora Motion, discrete: the views of chapter 3. How to write one: docs/ui/discrete-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { choose, picks, tray } from '../choose.ts'
import { code, flip, list, pour, walk } from '../sets/countable.ts'
import { dominoes, hunt, polygon, routes, strong, towers, triangle } from '../sets/proofs.ts'
import { bits, claims, equal, pick, shade } from '../sets/regions.ts'
import { boxes, pairs, pairTree, power, toggle } from '../sets/subsets.ts'

export const views: Views = {
  // 3.1 Sets
  boxes, power, pairs, pairTree, toggle,
  // 3.2 Identities
  shade, equal, pick, bits, claims,
  // 3.3 Proofs
  dominoes, strong, polygon, triangle, routes, hunt, towers,
  // 3.4 Countable sets
  walk, code, list, flip, pour,
  // Tasks
  choose, picks, tray,
}
