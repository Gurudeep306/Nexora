/* Nexora Motion, discrete: draws the Venn diagrams of a run (venn.ts). A region is shaded exactly, inside its sets and outside the others. */
import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { usePrefersReduced } from '../../MotionStage.tsx'
import type { FigureStage } from '../../Figure.tsx'
import { placeVenn, RADIUS, regions, WIDTH, type VennPicture } from './venn.ts'
import './venn.css'

export function VennStage({ venns, stage }: { venns: VennPicture[]; stage: FigureStage }) {
  const key = useId().replace(/[^\w-]/g, '_')
  const still = usePrefersReduced() || stage.paused
  const step = Math.max(0, Math.min(venns.length - 1, stage.step))
  const p = venns[step]
  const ids = p.sets.map((s) => s.id)
  const L = placeVenn(ids.length)
  const done = useRef(stage.onSettled)
  useLayoutEffect(() => {
    done.current = stage.onSettled
  })
  useEffect(() => {
    const id = window.setTimeout(() => done.current(), still ? 0 : 240)
    return () => window.clearTimeout(id)
  }, [step, venns]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <svg className="vn" viewBox={`0 0 ${WIDTH} ${L.h}`} style={{ width: WIDTH * 1.25 }} data-still={still || undefined} role="img" aria-label={stage.label}>
      <defs>
        {ids.map((id, i) => (
          <clipPath key={id} id={`${key}-c${id}`}>
            <circle cx={L.at[i][0]} cy={L.at[i][1]} r={RADIUS} />
          </clipPath>
        ))}
        {regions(ids).map((r) => (
          <mask key={r} id={`${key}-m${r}`}>
            <rect width={WIDTH} height={L.h} fill="white" />
            {ids.map((id, i) => !r.includes(id) && <circle key={id} cx={L.at[i][0]} cy={L.at[i][1]} r={RADIUS} fill="black" />)}
          </mask>
        ))}
      </defs>
      <rect className="vn-all" x="1" y="1" width={WIDTH - 2} height={L.h - 2} rx="6" />
      {regions(ids).map((r) => (
        // Clipped by each of its sets in turn, then the others are cut out.
        <g key={r} className="vn-shade" data-tone={p.shade[r]} mask={`url(#${key}-m${r})`}>
          {[...r].filter((c) => c !== '-').reduce((inner, id) => <g clipPath={`url(#${key}-c${id})`}>{inner}</g>, <rect x="1" y="1" width={WIDTH - 2} height={L.h - 2} rx="6" />)}
        </g>
      ))}
      {ids.map((id, i) => (
        <circle key={id} className="vn-set" cx={L.at[i][0]} cy={L.at[i][1]} r={RADIUS} />
      ))}
      {p.sets.map((s, i) => (
        <text key={s.id} className="vn-name" x={L.names[i].at[0]} y={L.names[i].at[1]} textAnchor={L.names[i].end ? 'end' : 'start'}>
          {s.label}
        </text>
      ))}
      {Object.entries(p.text).map(([r, t]) => {
        const [x, y] = L.spot(r, ids)
        const lines = t.split('\n')
        return lines.map((l, i) => (
          <text key={`${r}${i}${l}`} className="vn-text" data-tone={p.shade[r]} x={x} y={y + (i - (lines.length - 1) / 2) * 16}>
            {l}
          </text>
        ))
      })}
    </svg>
  )
}
