/*
  Nexora Motion, SQL: the check the notes build runs on every figure file with
  "kind": "sql", after the queries in it have been answered.
*/
import { viewProblems } from '../compiler/spec.ts'
import type { View, Views } from '../compiler/view.ts'
import { PHONE, PHONE_WIDE, runProblems } from '../network/spec.ts'
import type { SqlFigureSpec } from './view.ts'
import { views as change } from './views/change.ts'
import { views as compare } from './views/compare.ts'
import { views as course } from './views/course.ts'
import { views as engine } from './views/engine.ts'
import { views as groups } from './views/groups.ts'
import { views as inject } from './views/inject.ts'
import { views as joins } from './views/joins.ts'
import { views as lens } from './views/lens.ts'
import { views as nested } from './views/nested.ts'
import { views as patterns } from './views/patterns.ts'
import { views as languages } from './views/languages.ts'
import { views as plans } from './views/plans.ts'
import { views as rows } from './views/rows.ts'
import { views as schema } from './views/schema.ts'
import { views as sessions } from './views/sessions.ts'
import { views as story } from './views/story.ts'
import { views as windows } from './views/windows.ts'

/** One file per part of the course, and four that all of them use; SqlFigure.tsx loads only the one a figure needs. */
export const MODULES: Record<string, Views> = { change, compare, course, lens, story, engine, groups, inject, joins, languages, nested, patterns, plans, rows, schema, sessions, windows }
export const viewOf = (name: string): View | undefined => {
  const [file, v] = String(name).split('/')
  return Object.hasOwn(MODULES, file) && Object.hasOwn(MODULES[file], v ?? '') ? MODULES[file][v] : undefined
}

export function sqlFigureProblems(v: unknown): string[] {
  const f = v as SqlFigureSpec
  const out: string[] = []
  for (const k of Object.keys(f)) if (!['kind', 'view', 'title', 'hint', 'rest', 'wide', 'data'].includes(k)) out.push(`unknown field "${k}"; what a view needs goes in "data"`)
  if (typeof f.title !== 'string' || !f.title || f.title.length > 80) out.push('title is required (at most 80 characters)')
  if (f.hint !== undefined && (typeof f.hint !== 'string' || f.hint.length > 160)) out.push('hint must be at most 160 characters')
  if (f.rest !== undefined && f.rest !== 'last') out.push('rest is "last", or left out')
  if (f.wide !== undefined && typeof f.wide !== 'boolean') out.push('wide is true, or left out')
  const view = viewOf(f.view)
  if (!view) return [...out, `view "${f.view}" does not exist; there are ${Object.entries(MODULES).flatMap(([file, x]) => Object.keys(x).map((n) => `${file}/${n}`)).join(', ')}`]
  return [...out, ...viewProblems(view, f.data ?? {}, (l) => runProblems(l, f.wide ? PHONE_WIDE : PHONE))].slice(0, 12)
}
