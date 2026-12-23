/*
  Nexora Motion, matching: the stage. layout.ts has turned every step into a
  list of shapes with lasting names, so the change between two steps needs no
  script: a shape that stays glides to its new place, a new arc is drawn from
  its start, and everything else fades in. Jumps, pauses and reduced motion cut
  straight to the picture.
*/
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import { useBox } from '../automata/MachineStage.tsx'
import { layoutRun, type Item } from './layout.ts'
import type { MatchFrame } from './picture.ts'
import '../automata/automata.css'
import './matching.css'

export interface MatchStageProps {
  frames: MatchFrame[]
  index: number
  speed?: number
  /** Cut to each step without movement. */
  still?: boolean
  label: string
  onSettled?: () => void
}

const MS = 480

function Shape({ it }: { it: Item }) {
  const at = 'x' in it ? { transform: `translate(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px)` } : undefined
  switch (it.k) {
    case 'rect':
      return <rect className={`mt ${it.cls}`} data-tone={it.tone} style={at} width={it.w} height={it.h} rx={it.r} />
    case 'dot':
      return <circle className={`mt ${it.cls}`} data-tone={it.tone} style={at} r={it.r} />
    case 'path':
      return <path className={`mt ${it.cls}`} data-tone={it.tone} data-draw={it.draw || undefined} d={it.d} pathLength={it.draw ? 1 : undefined} />
    case 'text':
      return (
        <text className={`mt ${it.cls}`} data-tone={it.tone} style={{ ...at, fontSize: it.size }}>
          {it.t}
        </text>
      )
  }
}

export function MatchStage({ frames, index, speed = 1, still = false, label, onSettled }: MatchStageProps) {
  const [ref, width] = useBox<HTMLDivElement>()
  const reduced = usePrefersReduced()
  const lay = useMemo(() => (width ? layoutRun(frames.map((f) => f.pic), width) : null), [frames, width])
  const step = Math.max(0, Math.min(frames.length - 1, index))
  // Movement only for one step on from the picture on screen.
  const [was, setWas] = useState({ step, frames, play: false })
  if (was.step !== step || was.frames !== frames) setWas({ step, frames, play: was.frames === frames && Math.abs(step - was.step) === 1 && !still && !reduced })
  const play = was.play && !reduced

  const done = useRef(onSettled)
  useLayoutEffect(() => {
    done.current = onSettled
  })
  useEffect(() => {
    const id = window.setTimeout(() => done.current?.(), play ? MS / speed : 0)
    return () => window.clearTimeout(id)
  }, [step, frames]) // eslint-disable-line react-hooks/exhaustive-deps

  const stamps = frames.some((f) => f.stamp)
  const stamp = frames[step].stamp
  return (
    <div className="am-stage mt-stage" ref={ref}>
      {lay && (
        <svg className="am-svg" viewBox={`0 0 ${lay.w} ${lay.h}`} style={{ width: lay.w, aspectRatio: `${lay.w} / ${lay.h}`, ['--mt-ms' as string]: `${MS / speed}ms` }} data-play={play || undefined} role="img" aria-label={label}>
          {lay.steps[step].map((it) => (
            <Shape key={it.id} it={it} />
          ))}
        </svg>
      )}
      {stamps && (
        <p className="mt-stamp" data-ok={stamp ? stamp.ok : undefined}>
          {stamp?.text ?? '\u00a0'}
        </p>
      )}
    </div>
  )
}
