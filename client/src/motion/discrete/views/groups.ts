/* Nexora Motion, discrete: the views of chapter 7. How to write one: docs/ui/discrete-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { netViews } from '../groups/circles.ts'
import { stepViews } from '../groups/steps.ts'
import { tableViews } from '../groups/tables.ts'

export const views: Views = { ...tableViews, ...netViews, ...stepViews }
