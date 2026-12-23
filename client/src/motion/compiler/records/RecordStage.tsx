/*
  Nexora Motion, compiler: draws activation records. layout.ts gives every shape a
  lasting name, so between two steps a shape that stays glides, and one that is new
  fades in. Jumps, pauses and reduced motion cut straight to the picture.
*/
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReduced } from '../../MotionStage.tsx'
import { useBox } from '../../automata/MachineStage.tsx'
import type { FigureStage } from '../../Figure.tsx'
import { layoutRecords, type Item } from './layout.ts'
import type { Picture } from './picture.ts'
import './records.css'

const MS = 420

function Shape({ it }: { it: Item }) {
  if (it.k === 'path' || it.k === 'tip') return <path className={`rc ${it.cls}`} data-tone={it.tone} data-dash={(it.k === 'path' && it.dash) || undefined} d={it.d} />
  const at = { transform: `translate(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px)` }
  if (it.k === 'rect') return <rect className={`rc ${it.cls}`} data-tone={it.tone} style={at} width={it.w} height={it.h} rx={it.r} />
  return (
    <text className={`rc ${it.cls}`} data-tone={it.tone} style={at}>
      {it.t}
    </text>
  )
}

export function RecordStage({ pictures, stage }: { pictures: Picture[]; stage: FigureStage }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const reduced = usePrefersReduced()
  const lay = useMemo(() => (width ? layoutRecords(pictures, width) : null), [pictures, width])
  const step = Math.max(0, Math.min(pictures.length - 1, stage.step))
  // Movement only for one step on from the picture on screen.
  const [was, setWas] = useState({ step, pictures, play: false })
  if (was.step !== step || was.pictures !== pictures) setWas({ step, pictures, play: was.pictures === pictures && Math.abs(step - was.step) === 1 && !stage.paused && !reduced })
  const play = was.play && !reduced
  const ms = MS / stage.speed

  const done = useRef(stage.onSettled)
  useLayoutEffect(() => {
    done.current = stage.onSettled
  })
  useEffect(() => {
    const id = window.setTimeout(() => done.current(), play ? ms : 0)
    return () => window.clearTimeout(id)
  }, [step, pictures]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="am-stage" ref={ref}>
      {lay && (
        <svg className="am-svg" viewBox={`0 0 ${lay.w} ${lay.h}`} style={{ width: lay.w, aspectRatio: `${lay.w} / ${lay.h}`, ['--rc-ms' as string]: `${ms}ms` }} data-play={play || undefined} role="img" aria-label={stage.label}>
          {lay.steps[step].map((it) => (
            <Shape key={it.id} it={it} />
          ))}
        </svg>
      )}
    </div>
  )
}
