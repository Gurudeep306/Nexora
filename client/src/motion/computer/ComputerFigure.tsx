/*
  Nexora Motion, computer: the figure a lesson of Computer Organisation shows
  (docs/ui/computer-figures.md). The shell, the stage and the controls are those
  of the network figures; the panels and the views are this course's own.
*/
import './panels/register.ts'
import type { Views } from '../compiler/view.ts'
import { PanelFigure } from '../network/NetworkFigure.tsx'
import type { NetworkSpec } from '../network/view.ts'
import './computer.css'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(view: string) {
  const file = view.split('/')[0]
  if (!loaded.has(file)) loaded.set(file, FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}

export const ComputerFigure = ({ spec }: { spec: NetworkSpec }) => <PanelFigure spec={spec} load={load} />
