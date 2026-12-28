/* Chapter 15, beyond one relational server: many machines, other shapes, other layouts, warehouses. The work is in ../beyond/. Guide: docs/ui/database-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { views as cubes } from '../beyond/cubes.ts'
import { views as machines } from '../beyond/machines.ts'
import { views as shapes } from '../beyond/shapes.ts'
import { views as stores } from '../beyond/stores.ts'
import { choose } from '../tasks.ts'

export const views: Views = { ...machines, ...shapes, ...stores, ...cubes, choose }
