/*
  Nexora Motion, computer: the figure a lesson of Computer Organisation shows
  (docs/ui/computer-figures.md). The shell, the stage and the controls are those
  of the network figures; the panels and the views are this course's own.
*/
import './panels/register.ts'
import type { Views } from '../compiler/view.ts'
import { PanelFigure } from '../network/NetworkFigure.tsx'
import { Desk } from '../network/NetStage.tsx'
import type { NetworkSpec } from '../network/view.ts'
import './computer.css'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(view: string) {
  const file = view.split('/')[0]
  if (!loaded.has(file)) loaded.set(file, FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}

/** Every figure of this course lies on the same dark desk, in light and in dark mode, as its boards and photographs do. */
const DESK = { cls: 'cu-desk', grow: 1.4 }

export const ComputerFigure = ({ spec }: { spec: NetworkSpec }) => (
  <Desk value={DESK}>
    <PanelFigure spec={spec} load={load} />
  </Desk>
)
