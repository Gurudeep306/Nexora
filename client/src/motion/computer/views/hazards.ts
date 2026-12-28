/* Nexora Motion, computer: hazards, forwarding, branches. The work is done in ../pipeline/. */
import { view, type Views } from '../../compiler/view.ts'
import { branch, branchControls, guessControls, guesses, type Guessed, type Turn } from '../pipeline/branch.ts'
import { arrows, programControl, renamed, slot, slotControls, type Listed } from '../pipeline/deps.ts'
import { gapped, swapControls, swapped, type Gaps, type Swapped } from '../pipeline/moves.ts'
import { controls, tell, type Told } from '../pipeline/run.ts'
import { schedule, table, tableControls, workControls, type Reserved, type Work } from '../pipeline/units.ts'

export const views: Views = {
  /** Any program on any in-order pipeline; the reader switches forwarding, the memory and more. */
  run: view<Told>({ controls, make: tell }),
  /** RAW, WAR and WAW as arrows between the lines. */
  arrows: view<Listed>({ controls: (d) => [programControl(d)], make: arrows }),
  rename: view<Listed>({ controls: (d) => [programControl(d)], make: renamed }),
  /** May this instruction move behind the branch? */
  slot: view<Listed>({ controls: slotControls, make: slot }),
  /** Jobs of two steps on several units. */
  units: view<Work>({ controls: workControls, make: schedule }),
  /** A reservation table, pushed over itself. */
  table: view<Reserved>({ controls: tableControls, make: table }),
  branch: view<Turn>({ controls: branchControls, make: branch }),
  predictor: view<Guessed>({ controls: guessControls, make: guesses }),
  /** Moves through memory, and the short way. */
  moves: view<Swapped>({ controls: swapControls, make: swapped }),
  /** Latencies between kinds of instructions, given as a table. */
  gaps: view<Gaps>({ controls: (d) => [programControl(d)], make: gapped }),
}
