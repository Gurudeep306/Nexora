/*
  Nexora Motion, decide: draws one step of a board and plays the change to it.
  Items keep their id, so a card glides to its new place, a new one fades in
  and a new wire grows from its start. The figure grammar holds: filled ink is
  now, the accent is the one thing moving, green and red are verdicts only.
*/
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import { useBox } from '../automata/MachineStage.tsx'
import { BOARD_MAX, boardHeight, LINE, type BoardFrame, type Item, type WireItem } from './board.ts'
import './decide.css'

const MS = 560
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** 0 → 1 while the step after the last one plays. Any other jump, a pause and reduced motion cut to the end. */
function useStep(step: number, key: unknown, ms: number, cut: boolean, onSettled?: () => void) {
  const [s, setS] = useState({ step, key, t: 1 })
  const from = useRef({ step, key })
  const done = useRef(onSettled)
  useLayoutEffect(() => {
    done.current = onSettled
  })
  useEffect(() => {
    const was = from.current
    from.current = { step, key }
    if (was.key === key && was.step === step) return
    if (cut || was.key !== key || step !== was.step + 1) {
      setS({ step, key, t: 1 })
      done.current?.()
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - t0) / ms)
      setS({ step, key, t })
      if (t < 1) raf = requestAnimationFrame(tick)
      else done.current?.()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [step, key]) // eslint-disable-line react-hooks/exhaustive-deps
  return s.key === key ? s : { step, key, t: 1 }
}

export interface BoardStageProps {
  frames: BoardFrame[]
  index: number
  speed?: number
  still?: boolean
  label: string
  onSettled?: () => void
}

export function BoardStage({ frames, index, speed = 1, still = false, label, onSettled }: BoardStageProps) {
  const [ref, box] = useBox<HTMLDivElement>()
  const reduced = usePrefersReduced()
  const goal = Math.max(0, Math.min(frames.length - 1, index))
  const { step, t } = useStep(goal, frames, MS / speed, reduced || still, onSettled)
  const w = Math.min(BOARD_MAX, box)
  const h = useMemo(() => (w ? boardHeight(frames, w) : 0), [frames, w])
  const at = Math.min(step, frames.length - 1)
  const now = useMemo(() => (w ? frames[at].draw(w) : []), [frames, at, w])
  const before = useMemo(() => new Map(w && at > 0 ? frames[at - 1].draw(w).map((i) => [i.id, i] as const) : []), [frames, at, w])
  return (
    <div className="am-stage dc-stage" ref={ref}>
      {w > 0 && (
        <svg className="am-svg" viewBox={`0 0 ${w} ${h}`} style={{ width: w, aspectRatio: `${w} / ${h}` }} role="img" aria-label={label}>
          {[...now].sort((a, b) => order(a) - order(b)).map((i) => (
            <Drawn key={i.id} item={i} from={t < 1 ? (before.get(i.id) ?? null) : undefined} t={ease(t)} />
          ))}
        </svg>
      )}
    </div>
  )
}

/** Frames lie under wires, wires under boxes. */
const order = (i: Item) => (i.k === 'box' ? (i.look === 'frame' ? 0 : 2) : i.k === 'wire' ? 1 : 3)

/** `from`: the same item one step earlier, null when it is new, undefined at rest. */
function Drawn({ item: i, from, t }: { item: Item; from: Item | null | undefined; t: number }) {
  const fresh = from === null
  if (i.k === 'wire') return <Wire item={i} grow={fresh ? t : 1} />
  const o = from && from.k !== 'wire' ? from : i
  const x = mix(o.x, i.x, t)
  const y = mix(o.y, i.y, t)
  const opacity = fresh ? Math.max(0, t * 1.6 - 0.6) : 1
  if (i.k === 'text')
    return (
      <text className="dc-text" data-tone={i.tone} data-mono={i.mono || undefined} x={x} y={y} opacity={opacity} style={{ fontSize: i.size, fontWeight: i.bold ? 600 : 500, textAnchor: i.anchor }}>
        {i.text}
      </text>
    )
  const [w, h] = o.k === 'box' ? [mix(o.w, i.w, t), mix(o.h, i.h, t)] : [i.w, i.h]
  const lh = i.size * LINE
  const top = i.look === 'frame' ? y + 16 : y + h / 2 - ((i.lines.length - 1) * lh) / 2
  const left = i.look === 'cell' ? x + w / 2 : x + 12
  return (
    <g className="dc-box" data-tone={i.tone} data-look={i.look} opacity={opacity}>
      <rect x={x} y={y} width={w} height={h} rx={i.look === 'frame' ? 12 : 6} />
      <text data-mono={i.mono || undefined} style={{ fontSize: i.size, textAnchor: i.look === 'cell' ? 'middle' : 'start' }}>
        {i.lines.map((l, n) => (
          <tspan key={n} x={left} y={top + n * lh}>
            {l}
          </tspan>
        ))}
      </text>
    </g>
  )
}

function Wire({ item: { pts, tone, dashed }, grow }: { item: WireItem; grow: number }) {
  const tip = pts[pts.length - 1]
  const back = pts[pts.length - 2]
  const a = Math.atan2(tip[1] - back[1], tip[0] - back[0])
  const p = (d: number, k: number) => `${(tip[0] - Math.cos(a + d) * k).toFixed(1)},${(tip[1] - Math.sin(a + d) * k).toFixed(1)}`
  // The line stops inside the head, so the tip stays sharp.
  const end = [tip[0] - Math.cos(a) * 5, tip[1] - Math.sin(a) * 5]
  const d = [...pts.slice(0, -1), end].map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ')
  return (
    <g className="dc-wire" data-tone={tone}>
      <path d={d} pathLength={dashed && grow >= 1 ? undefined : 1} strokeDasharray={grow < 1 ? `${grow} 1` : dashed ? '4 4' : undefined} />
      {grow > 0.9 && <polygon points={`${tip[0].toFixed(1)},${tip[1].toFixed(1)} ${p(0.42, 9)} ${p(0, 6.6)} ${p(-0.42, 9)}`} />}
    </g>
  )
}
