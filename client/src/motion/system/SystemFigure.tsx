/*
  Nexora Motion, system: the figure a lesson of Operating Systems shows
  (docs/gate/os/LIVE.md). Shell, stage and controls are those of the network
  figures, the dark desk is that of the computer figures; the views are its own.
*/
import './panels/register.ts'
import { lazy } from 'react'
import type { Views } from '../compiler/view.ts'
import { PanelFigure } from '../network/NetworkFigure.tsx'
import { Desk, type Live } from '../network/NetStage.tsx'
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

// Drawn by the graphics card, and loaded only by a figure that has it.
const LIVE = { table: lazy(() => import('./live/Table3D.tsx')) as Live }
const DESK = { cls: 'cu-desk', grow: 1.4, live: LIVE }

export const SystemFigure = ({ spec }: { spec: NetworkSpec }) => (
  <Desk value={DESK}>
    <PanelFigure spec={spec} load={load} />
  </Desk>
)
