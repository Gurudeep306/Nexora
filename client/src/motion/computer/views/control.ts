/* The data path and the control unit. How the machine works is in ../rules/control.ts; the views are in ../control/. */
import type { Views } from '../../compiler/view.ts'
import { coded } from '../control/coded.ts'
import { moves } from '../control/moves.ts'
import { paths } from '../control/path.ts'
import { unit } from '../control/unit.ts'
import { ways } from '../control/ways.ts'

export const views: Views = { ...moves, ...paths, ...ways, ...unit, ...coded }
