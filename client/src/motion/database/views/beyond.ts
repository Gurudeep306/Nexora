/* Chapters 19 and 20: many machines, and stores of another shape. The work is in ../beyond/. Guide: docs/ui/database-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { views as machines } from '../beyond/machines.ts'
import { views as shapes } from '../beyond/shapes.ts'
import { views as stores } from '../beyond/stores.ts'
import { choose } from '../tasks.ts'

export const views: Views = { ...machines, ...shapes, ...stores, choose }
