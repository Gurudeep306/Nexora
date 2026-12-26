/* A figure of the Databases course: the shell and the stage of the network figures, with panels and views of its own (docs/ui/database-figures.md). */
import type { Views } from '../compiler/view.ts'
import { PanelFigure } from '../network/NetworkFigure.tsx'
import type { NetworkSpec } from '../network/view.ts'
import './panels/register.ts'
import './database.css'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(view: string) {
  const file = view.split('/')[0]
  if (!loaded.has(file)) loaded.set(file, FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}

export function DatabaseFigure({ spec }: { spec: NetworkSpec }) {
  return <PanelFigure spec={spec} load={load} />
}
