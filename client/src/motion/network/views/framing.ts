/* The figures of chapter 2, Framing and errors (docs/ui/network-figures.md). The work is in ../link/. */
import type { Views } from '../../compiler/view.ts'
import { views as letter } from '../link/letter.ts'
import { views as bits } from '../link/pictures.ts'
import { views as wire } from '../link/wire.ts'

export const views: Views = { ...bits, ...wire, ...letter }
