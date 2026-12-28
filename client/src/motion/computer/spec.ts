/*
  Nexora Motion, computer: the check the notes build runs on every figure file
  with "kind": "computer". The rules are those of the network figures
  (../network/spec.ts); only the views are this course's own.
*/
import './panels/register.ts'
import type { Views } from '../compiler/view.ts'
import { figureFileProblems } from '../network/spec.ts'
import { views as alu } from './views/alu.ts'
import { views as arbiter } from './views/arbiter.ts'
import { views as cache } from './views/cache.ts'
import { views as chipmaking } from './views/chipmaking.ts'
import { views as control } from './views/control.ts'
import { views as course } from './views/course.ts'
import { views as cpu } from './views/cpu.ts'
import { views as disk } from './views/disk.ts'
import { views as evolution } from './views/evolution.ts'
import { views as example } from './views/example.ts'
import { views as formats } from './views/formats.ts'
import { views as fpu } from './views/fpu.ts'
import { views as gpu } from './views/gpu.ts'
import { views as hazards } from './views/hazards.ts'
import { views as io } from './views/io.ts'
import { views as logic } from './views/logic.ts'
import { views as memory } from './views/memory.ts'
import { views as modern } from './views/modern.ts'
import { views as modes } from './views/modes.ts'
import { views as pipeline } from './views/pipeline.ts'
import { views as revision } from './views/revision.ts'
import { views as speed } from './views/speed.ts'
import { views as story } from './views/story.ts'
import { views as today } from './views/today.ts'
import { views as whole } from './views/whole.ts'

/** One file per topic; ComputerFigure.tsx loads only the one a figure needs. */
export const MODULES: Record<string, Views> = { alu, arbiter, cache, chipmaking, control, course, cpu, disk, evolution, example, formats, fpu, gpu, hazards, io, logic, memory, modern, modes, pipeline, revision, speed, story, today, whole }

export const computerProblems = (v: unknown): string[] => figureFileProblems(v, MODULES)
