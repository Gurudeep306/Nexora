/*
  Nexora Motion, SQL: the figure a lesson shows (docs/ui/sql-figures.md): one view
  in the shell of the compiler figures. Only the topic's own views are loaded.
*/
import { use } from 'react'
import { ViewFigure } from '../compiler/CompilerFigure.tsx'
import type { Views } from '../compiler/view.ts'
import type { SqlFigureSpec } from './view.ts'
import './sql.css'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(file: string) {
  // Plans are drawn with panels of the Databases course, whose styles only they need.
  if (!loaded.has(file)) loaded.set(file, file === 'plans' ? import('../database/database.css').then(() => FILES['./views/plans.ts']()) : FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}

export function SqlFigure({ spec }: { spec: SqlFigureSpec }) {
  const [file, name] = spec.view.split('/')
  const view = use(load(file)).views[name]
  return <ViewFigure spec={spec} view={view} />
}
