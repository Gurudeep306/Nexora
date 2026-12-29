/* Chapter 5, tuple and domain calculus. Queries are worked out by ../rules/calculus.ts; the pictures are in ../calculus/. Guide: docs/ui/database-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { pictures } from '../calculus/pictures.ts'
import { walks } from '../calculus/walk.ts'

export const views: Views = { ...walks, ...pictures }
