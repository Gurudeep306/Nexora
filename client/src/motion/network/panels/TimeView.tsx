/*
  Nexora Motion, network: draws the `time` panel between two steps. The stage
  gives how far the change has gone; the clock line moves at an even speed and
  uncovers what happens, so nothing here has a time of its own.
*/
import { plotAt } from '../../choreo.ts'
import { Space } from '../../Plots.tsx'
import type { PlacedTime } from './time.ts'

export interface TimeViewProps {
  placed: PlacedTime
  /** The step it comes from (the same as `to` at rest) and the step it goes to. */
  from: number
  to: number
  /** How far the clock has moved, 0 to 1 (give it linear time), and how far new marks have faded in. */
  k: number
  fade: number
}

/** An svg group of `placed.w` by `placed.h` px. */
export function TimeView({ placed, from, to, k, fade }: TimeViewProps) {
  const [a, b] = [placed.steps[from], placed.steps[to]]
  const plot = plotAt({ ...a.plot, x: 0, y: 0 }, { ...b.plot, x: 0, y: 0 }, k, fade)
  if (plot.kind !== 'space') return null
  return (
    <g data-panel="time">
      <Space p={plot} />
      {b.names.map((n) => (
        <g key={n.id} className="nm-st-lane" data-tone={n.tone} transform={`translate(${n.x} ${n.y})`}>
          <rect width={n.w} height={n.h} rx={2} />
          <text x={n.w / 2} y={n.h / 2} textAnchor="middle" dominantBaseline="central">
            {n.text}
          </text>
        </g>
      ))}
    </g>
  )
}
