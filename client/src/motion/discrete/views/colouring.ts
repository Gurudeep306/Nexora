/* Nexora Motion, discrete: the views of chapter 14. How to write one: docs/ui/discrete-figures.md; the work is in ../colouring/. */
import type { Views } from '../../compiler/view.ts'
import { colourViews } from '../colouring/colour.ts'
import { coverViews } from '../colouring/cover.ts'
import { matchViews } from '../colouring/match.ts'

export const views: Views = { ...colourViews, ...matchViews, ...coverViews }
