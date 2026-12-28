/* Nexora Motion, computer: the pictures of chapter 12 (the whole machine). The work is in ../whole/. */
import type { Views } from '../../compiler/view.ts'
import { views as cost } from '../whole/cost.ts'
import { views as doubt } from '../whole/doubt.ts'
import { views as run } from '../whole/run.ts'

export const views: Views = { ...run, ...cost, ...doubt }
