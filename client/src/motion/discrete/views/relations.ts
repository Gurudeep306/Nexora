/*
  Nexora Motion, discrete: the views of chapter 4 (docs/ui/discrete-figures.md). The work is in ../relations/:
  rel.ts the facts, rule.ts the reader's own rules, board.ts arrows and matrix together, and one file per lesson.
*/
import type { Views } from '../../compiler/view.ts'
import { bell, byBlocks, cells, grown } from '../relations/count.ts'
import { blocks, fibres, grouped, mutual, overlay } from '../relations/groups.ts'
import { closure, composed, powers, walkers } from '../relations/ops.ts'
import { derived, lonely, props, rule } from '../relations/props.ts'
import { fillChoices, paintClasses, tapClosure, tapPairs } from '../relations/tasks.ts'

export const views: Views = {
  props, rule, lonely, derive: derived,
  compose: composed, walk: walkers, powers, closure,
  classes: grouped, fibres, mutual, blocks, overlay,
  cells, bell, grown, byBlocks,
  tapPairs, tapClosure, paintClasses, fillChoices,
}
