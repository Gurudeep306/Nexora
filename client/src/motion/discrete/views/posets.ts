/* Nexora Motion, discrete: the views of chapter 6, one file for each lesson. How to write one: docs/ui/discrete-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { bounds } from '../posets/bounds.ts'
import { ends } from '../posets/ends.ts'
import { first } from '../posets/first.ts'
import { special } from '../posets/special.ts'

export const views: Views = { ...first, ...ends, ...bounds, ...special }
