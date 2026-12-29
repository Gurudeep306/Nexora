/* Chapter 11, query processing: sorting, joins, plans and their costs. The work is in ../processing/. Guide: docs/ui/database-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { views as estimates } from '../processing/estimates.ts'
import { views as joins } from '../processing/joins.ts'
import { labViews } from '../processing/lab.ts'
import { views as plans } from '../processing/plans.ts'
import { views as sorting } from '../processing/sorting.ts'
import { choose } from '../tasks.ts'

export const views: Views = {
  ...estimates, ...plans, ...sorting, ...labViews, choose,
  nested: joins.nested, costs: joins.costs, probe: joins.probe, cross: joins.cross,
  fingers: joins.merge, buckets: joins.hash, race: joins.race, parts: joins.parts,
}
