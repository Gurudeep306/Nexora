/* The panels of this course, given to the shared stage. Imported for its effect by DatabaseFigure.tsx and spec.ts. To add a kind:
   its type in ../picture.ts, a file here, one line below, an example in ../views/example.ts. */
import { addPanels } from '../../network/panels/index.ts'
import { blocksProblems, layout as blocks } from './blocks.ts'
import { cubeProblems, layout as cube } from './cube.ts'
import { layout as er, erProblems } from './er.ts'
import { layout as fds, fdsProblems } from './fds.ts'
import { layout as graph, graphProblems } from './graph.ts'
import { gridProblems, layout as grid } from './grid.ts'
import { hardwareProblems, layout as hardware } from './hardware.ts'
import { keysProblems, layout as keys } from './keys.ts'
import { latticeProblems, layout as lattice } from './lattice.ts'
import { layout as pages, pagesProblems } from './pages.ts'
import { layout as plan, planProblems } from './plan.ts'
import { layout as relations, relationsProblems } from './relations.ts'
import { layout as ring, ringProblems } from './ring.ts'
import { layout as schedule, scheduleProblems } from './schedule.ts'
import { layout as sessions, sessionsProblems } from './sessions.ts'

addPanels(
  {
    blockset: blocks,
    cube,
    er,
    fds,
    net: graph,
    grid,
    hardware,
    keys,
    lattice,
    pages,
    plan,
    relations,
    ring,
    schedule,
    sessions,
  },
  {
    blockset: blocksProblems,
    cube: cubeProblems,
    er: erProblems,
    fds: fdsProblems,
    net: graphProblems,
    grid: gridProblems,
    hardware: hardwareProblems,
    keys: keysProblems,
    lattice: latticeProblems,
    pages: pagesProblems,
    plan: planProblems,
    relations: relationsProblems,
    ring: ringProblems,
    schedule: scheduleProblems,
    sessions: sessionsProblems,
  },
)
