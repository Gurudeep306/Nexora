/* Nexora Motion, discrete: the views of chapter 11, kept in ../graphs/ by lesson. How to write one: docs/ui/discrete-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { views as degrees } from '../graphs/degrees.ts'
import { views as families } from '../graphs/families.ts'
import { views as matrices } from '../graphs/matrices.ts'
import { views as shapes } from '../graphs/shapes.ts'

export const views: Views = { ...degrees, ...families, ...matrices, ...shapes }
