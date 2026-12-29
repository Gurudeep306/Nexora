/*
  Nexora Motion, system: the figure a lesson of Operating Systems shows
  (docs/gate/os/LIVE.md). Shell, stage and controls are those of the network
  figures, the dark desk is that of the computer figures; the views are its own.
*/
import './panels/register.ts'
import type { Views } from '../compiler/view.ts'
import { PanelFigure } from '../network/NetworkFigure.tsx'
import { Desk } from '../network/NetStage.tsx'
import type { NetworkSpec } from '../network/view.ts'
import '../computer/computer.css'
import './system.css'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(view: string) {
  const file = view.split('/')[0]
  if (!loaded.has(file)) loaded.set(file, FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}

const DESK = { cls: 'cu-desk', grow: 1.4 }

export const SystemFigure = ({ spec }: { spec: NetworkSpec }) => (
  <Desk value={DESK}>
    <PanelFigure spec={spec} load={load} />
  </Desk>
)
