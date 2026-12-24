/* The figures of chapter 1, Layers, switching and delay (docs/ui/network-figures.md). The work is in ../basics/. */
import type { Views } from '../../compiler/view.ts'
import { layering } from '../basics/layering.ts'
import { opening } from '../basics/opening.ts'
import { timing } from '../basics/timing.ts'
import { ways } from '../basics/ways.ts'

export const views: Views = { ...opening, ...layering, ...timing, ...ways }
