/*
  Nexora Motion, system: the check the notes build runs on every figure file
  with "kind": "system". The rules are those of the network figures
  (../network/spec.ts), with room for longer runs: readers bring their own processes.
*/
import './panels/register.ts'
import type { Views } from '../compiler/view.ts'
import { figureFileProblems } from '../network/spec.ts'
import { views as address } from './views/address.ts'
import { views as deadlock } from './views/deadlock.ts'
import { views as files } from './views/files.ts'
import { views as memory } from './views/memory.ts'
import { views as processes } from './views/process.ts'
import { views as sched } from './views/sched.ts'
import { views as sync } from './views/sync.ts'
import { views as virtual } from './views/virtual.ts'
import { views as whole } from './views/whole.ts'

/** One file per topic; SystemFigure.tsx loads only the one a figure needs. */
export const MODULES: Record<string, Views> = { address, deadlock, files, memory, process: processes, sched, sync, virtual, whole }
export const STEPS = 40

export const systemProblems = (v: unknown): string[] => figureFileProblems(v, MODULES, STEPS)
