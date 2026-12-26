/* Chapter 8, normal forms: tests, joins, decompositions, multivalued facts, design. Guide: docs/ui/database-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { views as building } from '../design/building.ts'
import { views as forms } from '../design/forms.ts'
import { views as joins } from '../design/joins.ts'
import { views as multi } from '../design/multi.ts'

export const views: Views = { ...forms, ...joins, ...building, ...multi }
