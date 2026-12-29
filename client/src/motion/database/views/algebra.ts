/*
  Chapter 4, relational algebra: operators at work on the college tables, operator trees. Results are worked out by ../rules/algebra.ts;
  the pictures are in ../algebra/. Guide: docs/ui/database-figures.md.
*/
import type { Views } from '../../compiler/view.ts'
import { compare } from '../algebra/compare.ts'
import { pictures } from '../algebra/pictures.ts'
import { rows } from '../algebra/rows.ts'
import { runs } from '../algebra/run.ts'

export const views: Views = { ...runs, ...rows, ...compare, ...pictures }
