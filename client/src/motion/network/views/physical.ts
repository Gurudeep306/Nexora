/* The figures of chapter 15, The physical layer (docs/ui/network-figures.md). The work is in ../basics/. */
import type { Views } from '../../compiler/view.ts'
import { carriers } from '../basics/carriers.ts'
import { lines } from '../basics/lines.ts'
import { media } from '../basics/media.ts'
import { signals } from '../basics/signals.ts'

export const views: Views = { ...signals, ...carriers, ...lines, ...media }
