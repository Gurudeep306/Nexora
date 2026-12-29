/* Chapter 12, transactions and schedules. Every schedule is worked out by ../rules/schedule.ts and ../rules/run.ts; the views are in ../schedules/. */
import type { Views } from '../../compiler/view.ts'
import { classViews } from '../schedules/classes.ts'
import { conflictViews } from '../schedules/conflicts.ts'
import { labViews } from '../schedules/lab.ts'
import { money } from '../schedules/money.ts'
import { sessionViews } from '../schedules/sessions.ts'

const { ask: which, lab: check, ...classes } = classViews
export const views: Views = { ...money, ...conflictViews, ...classes, which, check, ...labViews, ...sessionViews }
