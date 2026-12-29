/*
  Nexora Motion, database: the check the notes build runs on every figure file with "kind": "database". The rules are those of the
  network figures (../network/spec.ts); the views are this course's.
*/
import type { Views } from '../compiler/view.ts'
import { figureFileProblems, viewIn } from '../network/spec.ts'
import './panels/register.ts'
import { views as algebra } from './views/algebra.ts'
import { views as beyond } from './views/beyond.ts'
import { views as calculus } from './views/calculus.ts'
import { views as course } from './views/course.ts'
import { views as dependencies } from './views/dependencies.ts'
import { views as er } from './views/er.ts'
import { views as example } from './views/example.ts'
import { views as finale } from './views/finale.ts'
import { views as forms } from './views/forms.ts'
import { views as index } from './views/index.ts'
import { views as intro } from './views/intro.ts'
import { views as locking } from './views/locking.ts'
import { views as postgres } from './views/postgres.ts'
import { views as processing } from './views/processing.ts'
import { views as recovery } from './views/recovery.ts'
import { views as relations } from './views/relations.ts'
import { views as revision } from './views/revision.ts'
import { views as schedules } from './views/schedules.ts'
import { views as slow } from './views/slow.ts'
import { views as storage } from './views/storage.ts'
import { views as story } from './views/story.ts'

/** One file for each chapter, or a part of it; DatabaseFigure.tsx loads only the one that a figure needs. */
export const MODULES: Record<string, Views> = { algebra, beyond, calculus, course, dependencies, er, example, finale, forms, index, intro, locking, postgres, processing, recovery, relations, revision, schedules, slow, storage, story }
export const viewOf = (name: string) => viewIn(MODULES, name)
export const databaseProblems = (v: unknown): string[] => figureFileProblems(v, MODULES)
