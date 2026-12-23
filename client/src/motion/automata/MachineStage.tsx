/*
  Nexora Motion, automata: the stage. Draws one machine at one step of a list
  of MachineFrames, and plays the change from the step before: new arrows are
  drawn from their state, a token carrying the symbol travels the arrow taken,
  and only when it lands does the next state light up.

  The figure grammar holds (docs/redesign/03 §G): the current state is solid
  ink, the arrow being taken is the one accent, dead states are quiet, and
  green or red appears only with the final verdict.
*/
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import type { MachineFrame } from './frames.ts'
import { curveAt, curvePath, layoutMachine, type PlacedEdge } from './layout.ts'
import { arcsOf, labelOf, type Machine } from './machine.ts'
import './automata.css'

/** The token lands at this share of the change; the state lights up after it. */
const LAND = 0.78

export function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(Math.round(el.clientWidth)))
    ro.observe(el)
    setW(Math.round(el.clientWidth))
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** 0 → 1 while the change into `step` plays; 1 at rest. Jumps, reduced motion and pauses cut to the end. */
function useChange(step: number, key: unknown, ms: number, cut: boolean, onSettled?: () => void) {
  const [state, setState] = useState({ step, t: 1, key })
  const done = useRef(onSettled)
  useLayoutEffect(() => {
    done.current = onSettled
  })
  const from = useRef({ step, key })
  useEffect(() => {
    const near = from.current.key === key && step === from.current.step + 1
    const same = from.current.key === key && step === from.current.step
    from.current = { step, key }
    if (same) return
    if (!near || cut) {
      setState({ step, t: 1, key })
      done.current?.()
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - t0) / ms)
      setState({ step, t, key })
      if (t < 1) raf = requestAnimationFrame(tick)
      else done.current?.()
    }
    setState({ step, t: 0, key })
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [step, key]) // eslint-disable-line react-hooks/exhaustive-deps
  // Until the effect has run for a new step, show the old picture, not a flash of the finished one.
  return state.key === key ? state : { step, t: 1, key }
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function Head({ e, className }: { e: PlacedEdge; className: string }) {
  const tip = e.ctrl[e.ctrl.length - 1]
  const back = curveAt(e.ctrl, e.loop ? 0.88 : 0.94)
  const a = Math.atan2(tip[1] - back[1], tip[0] - back[0])
  const p = (d: number, k: number) => `${(tip[0] - Math.cos(a + d) * k).toFixed(1)},${(tip[1] - Math.sin(a + d) * k).toFixed(1)}`
  return <polygon className={className} points={`${tip[0].toFixed(1)},${tip[1].toFixed(1)} ${p(0.42, 9)} ${p(0, 6.6)} ${p(-0.42, 9)}`} />
}

export interface MachineStageProps {
  machine: Machine
  frames: MachineFrame[]
  index: number
  speed?: number
  /** Cut to each step without movement. */
  still?: boolean
  label: string
  onSettled?: () => void
}

export function MachineStage({ machine, frames, index, speed = 1, still = false, label, onSettled }: MachineStageProps) {
  const [ref, width] = useBox<HTMLDivElement>()
  const reduced = usePrefersReduced()
  const lay = useMemo(() => (width ? layoutMachine(machine, width) : null), [machine, width])
  const goal = Math.max(0, Math.min(frames.length - 1, index))
  const moves = !!frames[goal].lit?.length
  const { step, t } = useChange(goal, frames, (moves ? 780 : 520) / speed, reduced || still, onSettled)
  const f = frames[Math.min(step, frames.length - 1)]
  const prev = t < 1 && step > 0 ? frames[step - 1] : undefined

  const syms = useMemo(() => {
    const out = new Map<string, { key: string; sym: string }[]>()
    for (const a of arcsOf(machine)) {
      const id = `${a.from}>${a.to}`
      out.set(id, [...(out.get(id) ?? []), { key: a.key, sym: a.sym }])
    }
    return out
  }, [machine])

  const landed = t >= LAND || !moves
  const active = new Set((landed ? f.active : prev?.active) ?? [])
  const counts = landed ? f.counts : (prev?.counts ?? f.counts)
  const accept = new Set(f.accept ?? machine.accept)
  const on = f.states ? new Set(f.states) : null
  const was = prev?.states ? new Set(prev.states) : null
  const arcs = f.arcs ? new Set(f.arcs) : null
  const had = prev?.arcs ? new Set(prev.arcs) : null
  const lit = new Set(f.lit ?? [])
  const every = lit.size > 4
  const verdict = t >= 1 ? f.verdict : undefined

  return (
    <div className="am-stage" ref={ref}>
      {f.tape && <Tape cells={f.tape.cells} read={landed ? f.tape.read : (prev?.tape?.read ?? 0)} verdict={verdict} />}
      {lay && (
        <svg className="am-svg" viewBox={`0 0 ${lay.w} ${lay.h}`} style={{ width: lay.w, aspectRatio: `${lay.w} / ${lay.h}` }} role="img" aria-label={label}>
          {(!on || on.has(machine.start)) && (
            <g className="am-start">
              <path className="am-edge" d={`M${lay.start[0].join(' ')} L${lay.start[1].join(' ')}`} />
              <Head e={{ ctrl: [lay.start[0], lay.start[0], lay.start[1]], loop: false } as PlacedEdge} className="am-head" />
            </g>
          )}
          {lay.edges.map((e) => {
            const all = syms.get(e.id) ?? []
            const shown = arcs ? all.filter((a) => arcs.has(a.key)) : all
            if (!shown.length) return null
            const fresh = !!prev && !!had && !shown.some((a) => had.has(a.key))
            const grow = fresh ? ease(t) : 1
            const hot = !every && shown.some((a) => lit.has(a.key))
            return (
              <g key={e.id} className="am-arc" data-hot={hot || undefined} data-fresh={fresh || undefined}>
                <path className="am-edge" d={curvePath(e.ctrl)} pathLength={1} strokeDasharray={grow < 1 ? `${grow} 1` : undefined} />
                {grow > 0.9 && <Head e={e} className="am-head" />}
                <text className="am-sym" x={e.label[0]} y={e.label[1]} opacity={fresh ? Math.max(0, grow * 2 - 1) : 1}>
                  {shown.map((a, i) => (
                    <tspan key={a.key} className={!every && lit.has(a.key) ? 'am-sym-hot' : undefined}>
                      {i ? `, ${a.sym}` : a.sym}
                    </tspan>
                  ))}
                </text>
              </g>
            )
          })}
          {lay.states.map((s) => {
            if (on && !on.has(s.id)) return null
            const info = machine.states.find((x) => x.id === s.id)!
            const fresh = !!was && !was.has(s.id)
            const text = labelOf(machine, s.id)
            return (
              <g
                key={s.id}
                className="am-state"
                opacity={fresh ? Math.min(1, t * 2) : 1}
                data-active={active.has(s.id) || undefined}
                data-dead={info.dead || undefined}
                data-named={(f.named?.includes(s.id) && !f.active) || undefined}
                data-verdict={active.has(s.id) ? verdict : undefined}
              >
                <circle className="am-face" cx={s.x} cy={s.y} r={lay.r} />
                {accept.has(s.id) && <circle className="am-ring" cx={s.x} cy={s.y} r={lay.r - 4} />}
                <text className="am-name" x={s.x} y={s.y} style={text.length > 4 ? { fontSize: 11 } : undefined}>
                  {text}
                </text>
                {counts && (
                  <g className="am-count">
                    <rect x={s.x + lay.r * 0.45} y={s.y - lay.r - 7} width={9 + 7.6 * counts[s.id].length} height={18} rx={9} />
                    <text x={s.x + lay.r * 0.45 + (9 + 7.6 * counts[s.id].length) / 2} y={s.y - lay.r + 2}>
                      {counts[s.id]}
                    </text>
                  </g>
                )}
              </g>
            )
          })}
          {t < LAND &&
            prev &&
            lay.edges.flatMap((e) =>
              (syms.get(e.id) ?? [])
                .filter((a) => lit.has(a.key))
                .slice(0, every ? 1 : 3)
                .map((a) => {
                  const [x, y] = curveAt(e.ctrl, ease(t / LAND))
                  return (
                    <g key={`t${a.key}`} className="am-token" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                      <circle r={every ? 4 : 10} />
                      {!every && <text>{a.sym}</text>}
                    </g>
                  )
                }),
            )}
        </svg>
      )}
    </div>
  )
}

/** The input: read symbols go quiet, the head stands over the next one. */
export function Tape({ cells, read, verdict }: { cells: string[]; read: number; verdict?: 'accept' | 'reject' }) {
  return (
    <div className="am-tape">
      <span className="am-tape-name">Input</span>
      <div className="am-cells" style={{ ['--n' as string]: Math.max(1, cells.length) }}>
        {cells.length === 0 && <span className="am-cell am-cell-empty">ε</span>}
        {cells.map((c, i) => (
          <span key={i} className="am-cell" data-read={i < read || undefined} data-next={i === read || undefined}>
            {c}
          </span>
        ))}
        {cells.length > 0 && <span className="am-tape-head" style={{ ['--at' as string]: read }} data-end={read >= cells.length || undefined} aria-hidden="true" />}
      </div>
      <span className="am-verdict" data-verdict={verdict}>
        {verdict === 'accept' ? 'Accepted' : verdict === 'reject' ? 'Rejected' : ''}
      </span>
    </div>
  )
}
