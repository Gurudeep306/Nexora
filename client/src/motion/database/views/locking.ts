/* Chapter 13, concurrency control: locks, two phases, deadlocks, timestamps, versions. The work is in ../locking/, the rules in ../rules/locks.ts,
   tree.ts, stamps.ts and versions.ts. Guide: docs/ui/database-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { lab } from '../locking/lab.ts'
import { family, levels, manager } from '../locking/manager.ts'
import { grain, matrix, old, phases } from '../locking/modes.ts'
import { compare, stamps } from '../locking/stamps.ts'
import * as ask from '../locking/tasks.ts'
import { pair, tree } from '../locking/tree.ts'
import { gaps, snap, validation } from '../locking/versions.ts'

export const views: Views = {
  lab, manager, family, levels, matrix, grain, phases, old, tree, pair, stamps, compare, validation, snap, gaps,
  'ask-waiting': ask.waiting, 'ask-family': ask.family, 'ask-stuck': ask.stuck, 'ask-late': ask.late, 'ask-passes': ask.passes, 'ask-level': ask.weakest, 'ask-seen': ask.seen,
}
