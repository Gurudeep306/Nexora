/* The arithmetic and logic unit. What the circuits do is worked out in ../rules/alu.ts; the views are in ../alu/. */
import type { Views } from '../../compiler/view.ts'
import { fast } from '../alu/fast.ts'
import { rows } from '../alu/row.ts'
import { slices } from '../alu/slice.ts'
import { work } from '../alu/work.ts'

export const views: Views = { ...slices, ...rows, ...fast, ...work }
