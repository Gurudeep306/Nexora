/* Chapter 14, recovery: the log, undo and redo, checkpoints, ARIES, backups. The work is in ../recovery/, the rules in ../rules/log.ts and
   aries.ts. Guide: docs/ui/database-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { lost, pass1, pass2, pass3 } from '../recovery/aries.ts'
import { copies, places, shadow } from '../recovery/copies.ts'
import { crashLab } from '../recovery/crash.ts'
import { again, bars, lab, pick, range, restart } from '../recovery/restart.ts'
import { policy, run, told } from '../recovery/run.ts'

export const views: Views = { run, policy, told, restart, lab, 'crash-lab': crashLab, again, bars, range, pick, pass1, pass2, pass3, lost, copies, places, shadow }
