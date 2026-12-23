/* Nexora Motion, discrete: the views of chapter 2; the work is in ../predicates/. How to write one: docs/ui/discrete-figures.md. */
import type { Views } from '../../compiler/view.ts'
import { gridViews } from '../predicates/gridviews.ts'
import { lawViews } from '../predicates/law.ts'
import { modelViews } from '../predicates/models.ts'
import { resolveViews } from '../predicates/resolve.ts'
import { rewriteViews } from '../predicates/rewrite.ts'
import { taskViews } from '../predicates/tasks.ts'
import { worldViews } from '../predicates/worldviews.ts'

export const views: Views = { ...worldViews, ...gridViews, ...lawViews, ...rewriteViews, ...modelViews, ...resolveViews, ...taskViews }
