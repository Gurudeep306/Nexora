/*
  Nexora Motion, pushdown: the drawings. One machine with its input and its
  stack; the stack's height as a line over the letters; every branch with a
  stack of its own. A move plays in the order it happens: the token carries
  the letter along the arrow while the old top lifts off, then the new symbols
  drop in, and only then does the next state light up.

  The figure grammar holds (docs/redesign/03 §G): the current state is solid
  ink, the move being made is the one accent, green or red only for a verdict.
*/
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import { curveAt, curvePath, type Pt } from '../automata/layout.ts'
import { Tape, useBox } from '../automata/MachineStage.tsx'
import type { PdaFrame } from './frames.ts'
import { nameOf } from './frames.ts'
import type { Lane, Pda } from './pda.ts'
import { layoutPda, LINE, moveLabel, R } from './layout.ts'
import '../automata/automata.css'
import './pushdown.css'

const LAND = 0.7

/** 0 → 1 while the change into `step` plays; 1 at rest. Jumps, reduced motion and pauses cut to the end. */
export function useStep(step: number, key: unknown, ms: number, still: boolean, onSettled?: () => void) {
  const cut = usePrefersReduced() || still
  const [state, setState] = useState({ step, t: 1, key })
  const done = useRef(onSettled)
  useLayoutEffect(() => {
    done.current = onSettled
  })
  const from = useRef({ step, key })
  useEffect(() => {
    const last = from.current
    from.current = { step, key }
    if (last.key === key && last.step === step) return
    if (cut || last.key !== key || step !== last.step + 1) {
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
  return state.key === key ? state : { step, t: 1, key }
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function Tip({ ctrl, back }: { ctrl: Pt[]; back: number }) {
  const tip = ctrl[ctrl.length - 1]
  const b = curveAt(ctrl, back)
  const a = Math.atan2(tip[1] - b[1], tip[0] - b[0])
  const p = (d: number, k: number) => `${(tip[0] - Math.cos(a + d) * k).toFixed(1)},${(tip[1] - Math.sin(a + d) * k).toFixed(1)}`
  return <polygon className="am-head" points={`${tip[0].toFixed(1)},${tip[1].toFixed(1)} ${p(0.42, 9)} ${p(0, 6.6)} ${p(-0.42, 9)}`} />
}

export interface StageProps {
  machine: Pda
  frames: PdaFrame[]
  index: number
  speed?: number
  still?: boolean
  label: string
  onSettled?: () => void
}

function Diagram({ machine, frame: f, prev, t, width, label }: { machine: Pda; frame: PdaFrame; prev?: PdaFrame; t: number; width: number; label: string }) {
  const lay = useMemo(() => layoutPda(machine, width), [machine, width])
  const landed = t >= LAND || f.lit === undefined
  const active = landed ? f.q : prev?.q
  const shown = f.moves && new Set(f.moves)
  const had = prev?.moves && new Set(prev.moves)
  const accept = new Set(f.accept ?? machine.accept)
  return (
    <svg className="am-svg" viewBox={`0 0 ${lay.w} ${lay.h}`} style={{ width: lay.w }} role="img" aria-label={label}>
      {(!f.states || f.states.includes(machine.start)) && (
        <g className="am-start">
          <path className="am-edge" d={`M${lay.start[0].join(' ')} L${lay.start[1].join(' ')}`} />
          <Tip ctrl={[lay.start[0], lay.start[0], lay.start[1]]} back={0.5} />
        </g>
      )}
      {lay.arcs.map((a) => {
        const on = a.moves.filter((k) => !shown || shown.has(k))
        if (!on.length) return null
        const fresh = !!had && !on.some((k) => had.has(k))
        const grow = fresh ? ease(t) : 1
        const hot = f.lit !== undefined && a.moves.includes(f.lit)
        return (
          <g key={a.id} className="am-arc" data-hot={hot || undefined} data-fresh={fresh || undefined}>
            <path className="am-edge" d={curvePath(a.ctrl)} pathLength={1} strokeDasharray={grow < 1 ? `${grow} 1` : undefined} />
            {grow > 0.9 && <Tip ctrl={a.ctrl} back={a.from === a.to ? 0.88 : 0.93} />}
            {a.moves.map((k, i) =>
              on.includes(k) ? (
                <text key={k} className={`am-sym pd-move${k === f.lit ? ' am-sym-hot' : ''}`} x={a.label.x} y={a.label.y + i * LINE} style={{ textAnchor: a.label.anchor }} opacity={had && !had.has(k) ? Math.max(0, t * 2 - 1) : 1}>
                  {moveLabel(machine.moves[k])}
                </text>
              ) : null,
            )}
          </g>
        )
      })}
      {lay.states.map((s) => {
        if (f.states && !f.states.includes(s.id)) return null
        const fresh = !!prev?.states && !prev.states.includes(s.id)
        const text = nameOf(machine, s.id)
        return (
          <g key={s.id} className="am-state" opacity={fresh ? Math.min(1, t * 2) : 1} data-active={s.id === active || undefined} data-named={(f.named?.includes(s.id) && !f.q) || undefined} data-verdict={s.id === active && t >= 1 ? f.verdict : undefined}>
            <circle className="am-face" cx={s.x} cy={s.y} r={R} />
            {accept.has(s.id) && <circle className="am-ring" cx={s.x} cy={s.y} r={R - 4} />}
            <text className="am-name" x={s.x} y={s.y} style={text.length > 4 ? { fontSize: 11 } : undefined}>
              {text}
            </text>
          </g>
        )
      })}
      {prev &&
        t < LAND &&
        f.lit !== undefined &&
        lay.arcs
          .filter((a) => a.moves.includes(f.lit!))
          .map((a) => {
            const [x, y] = curveAt(a.ctrl, ease(t / LAND))
            return (
              <g key="token" className="am-token" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <circle r={10} />
                <text>{machine.moves[f.lit!][1] || 'ε'}</text>
              </g>
            )
          })}
    </svg>
  )
}

const common = (a: string, b: string) => {
  let n = 0
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++
  return n
}

/** The stack as a tray, bottom symbol first. `room` is the tallest it gets in the run, so nothing around it moves. */
export function StackTray({ st, prev, t = 1, room, bottom, verdict }: { st: string; prev?: string; t?: number; room: number; bottom: string; verdict?: PdaFrame['verdict'] }) {
  const cell = Math.max(17, Math.min(28, 224 / Math.max(1, room)))
  const keep = prev === undefined ? st.length : common(prev, st)
  const cells: { c: string; at: number; dy: number; o: number; hot: boolean }[] = []
  const lift = Math.min(1, t / 0.45)
  const drop = Math.max(0, Math.min(1, (t - 0.45) / 0.45))
  ;[...st].reverse().forEach((c, at) => {
    const fresh = at >= keep
    if (fresh && drop === 0 && t < 1) return
    cells.push({ c, at, dy: fresh ? (1 - ease(drop)) * 18 : 0, o: fresh ? drop : 1, hot: fresh })
  })
  if (prev !== undefined && t < 0.45) [...prev].reverse().forEach((c, at) => at >= keep && cells.push({ c, at, dy: ease(lift) * 18, o: 1 - lift, hot: true }))
  return (
    <div className="pd-stack" role="img" aria-label={`Stack, top first: ${st || 'empty'}`}>
      <div className="pd-tray" style={{ height: room * cell + 22 }}>
        {cells.map((x) => (
          <span key={`${x.at}${x.c}${x.hot && prev !== undefined && t < 0.45 ? 'x' : ''}`} className="pd-cell" data-hot={(x.hot && prev !== undefined) || undefined} data-bottom={(x.c === bottom && x.at === 0) || undefined} style={{ height: cell - 2, bottom: x.at * cell + 3, transform: x.dy ? `translateY(${-x.dy}px)` : undefined, opacity: x.o }}>
            {x.c}
          </span>
        ))}
        {!st && t >= 0.45 && (
          <span className="pd-empty" data-verdict={verdict}>
            empty
          </span>
        )}
      </div>
      <span className="pd-stack-name">Stack</span>
    </div>
  )
}

const TRAY = 92

export function PdaStage({ machine, frames, index, speed = 1, still = false, label, onSettled, view }: StageProps & { view: 'stack' | 'height' }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const goal = Math.max(0, Math.min(frames.length - 1, index))
  const { step, t } = useStep(goal, frames, (frames[goal].lit === undefined ? 520 : 900) / speed, still, onSettled)
  const f = frames[Math.min(step, frames.length - 1)]
  const prev = t < 1 && step > 0 ? frames[step - 1] : undefined
  const landed = t >= LAND || f.lit === undefined
  const verdict = t >= 1 ? f.verdict : undefined
  const room = useMemo(() => Math.max(1, ...frames.map((x) => x.st?.length ?? 0)), [frames])
  const side = view === 'height' && width >= 600
  const free = view === 'height' ? (side ? width - 300 : width) : width - TRAY - 16
  return (
    <div className="am-stage pd-stage" ref={ref}>
      {f.tape && view === 'stack' && <Tape cells={f.tape.cells} read={landed ? f.tape.read : (prev?.tape?.read ?? 0)} verdict={verdict} />}
      {width > 0 && (
        <div className="pd-row" data-side={side || undefined}>
          <Diagram machine={machine} frame={f} prev={prev} t={t} width={free} label={label} />
          {view === 'stack' && f.st !== undefined && <StackTray st={f.st} prev={prev?.st} t={t} room={room} bottom={machine.bottom} verdict={verdict} />}
          {view === 'height' && f.heights && <HeightPlot frames={frames} frame={f} t={t} width={side ? 276 : Math.min(width, 420)} />}
        </div>
      )}
    </div>
  )
}

/** The height of the stack above Z after each letter: up for a push, down for a pop. */
function HeightPlot({ frames, frame: f, t, width }: { frames: PdaFrame[]; frame: PdaFrame; t: number; width: number }) {
  const cells = f.tape!.cells
  const top = Math.max(2, ...frames.flatMap((x) => (x.heights ?? []).map((p) => p.h)))
  const [left, right, up, low] = [26, 10, 14, 34]
  const uy = Math.max(12, Math.min(26, 150 / top))
  const ux = Math.min(46, (width - left - right) / Math.max(1, cells.length))
  const h = up + top * uy + low
  const X = (i: number) => left + i * ux
  const Y = (v: number) => up + (top - v) * uy
  const pts = f.heights!
  const grow = f.lit === undefined ? 1 : ease(t)
  const [a, b] = [pts[pts.length - 2] ?? pts[0], pts[pts.length - 1]]
  const end: Pt = [X(a.i + (b.i - a.i) * grow), Y(a.h + (b.h - a.h) * grow)]
  const line = [...pts.slice(0, -1).map((p) => [X(p.i), Y(p.h)]), end]
  const read = f.tape!.read
  const marks = top <= 6 ? Array.from({ length: top + 1 }, (_, i) => i) : [0, Math.round(top / 2), top]
  return (
    <div className="pd-plot">
      <div className="pd-plot-head">
        <span>Stack height above Z</span>
        <b className="am-verdict" data-verdict={t >= 1 ? f.verdict : undefined}>
          {t >= 1 && f.verdict ? (f.verdict === 'accept' ? 'Accepted' : 'Rejected') : ''}
        </b>
      </div>
      <svg viewBox={`0 0 ${width} ${h}`} style={{ width }} role="img" aria-label={`Height ${b.h} after ${read} letters`}>
        {marks.map((v) => (
          <g key={v}>
            <line className="pd-grid" x1={left} x2={X(cells.length)} y1={Y(v)} y2={Y(v)} data-zero={!v || undefined} />
            <text className="pd-tick" x={left - 8} y={Y(v)}>
              {v}
            </text>
          </g>
        ))}
        {line.length > 1 && <polygon className="pd-area" points={[[line[0][0], Y(0)], ...line, [end[0], Y(0)]].map((p) => p.map((n) => n.toFixed(1)).join()).join(' ')} />}
        <polyline className="pd-line" points={line.map((p) => p.map((n) => n.toFixed(1)).join()).join(' ')} />
        <circle className="pd-dot" cx={end[0]} cy={end[1]} r={4.5} />
        {cells.map((c, i) => (
          <text key={i} className="pd-letter" x={X(i + 0.5)} y={h - 13} data-read={i < read || undefined}>
            {c}
          </text>
        ))}
        {!cells.length && (
          <text className="pd-letter" x={left + 8} y={h - 13}>
            ε
          </text>
        )}
      </svg>
    </div>
  )
}

const MARK: Record<Lane['is'], string> = { live: '', stuck: 'stuck', dead: '', yes: 'accepts' }

/** One column per branch. Every column keeps its place from the first frame, and is empty until the branch is born. */
export function Lanes({ machine, frames, frame, width }: { machine: Pda; frames: PdaFrame[]; frame: PdaFrame; width: number }) {
  // Oldest branch first, so a new guess always appears at the right.
  const all = [...frames[frames.length - 1].lanes!].sort((a, b) => a.born - b.born || a.id - b.id)
  const room = Math.max(1, ...frames.flatMap((f) => f.lanes!.map((l) => l.st.length)))
  const col = Math.min(58, width / all.length)
  const cell = Math.max(12, Math.min(22, 170 / room))
  const now = new Map(frame.lanes!.map((l) => [l.id, l]))
  return (
    <div className="pd-lanes" style={{ gridTemplateColumns: `repeat(${all.length}, ${col.toFixed(1)}px)` }}>
      {all.map(({ id }) => {
        const l = now.get(id)
        return (
          <div key={id} className="pd-lane" data-is={l?.is ?? 'none'} aria-hidden={!l || undefined}>
            <div className="pd-tray pd-tray-s" style={{ height: room * cell + 8 }}>
              {l && [...l.st].reverse().map((c, at) => (
                <span key={at} className="pd-cell" data-bottom={(c === machine.bottom && !at) || undefined} style={{ height: cell - 2, bottom: at * cell + 3 }}>
                  {col >= 20 ? c : ''}
                </span>
              ))}
            </div>
            <span className="pd-lane-state">{l && col >= 26 ? nameOf(machine, l.q) : ''}</span>
            <span className="pd-lane-mark">{l ? (col >= 44 ? MARK[l.is] : l.is === 'stuck' ? '×' : l.is === 'yes' ? '✓' : '') : ''}</span>
          </div>
        )
      })}
    </div>
  )
}

export function BranchStage({ machine, frames, index, speed = 1, still = false, label, onSettled }: StageProps) {
  const [ref, width] = useBox<HTMLDivElement>()
  const goal = Math.max(0, Math.min(frames.length - 1, index))
  const { step, t } = useStep(goal, frames, 420 / speed, still, onSettled)
  const f = frames[Math.min(step, frames.length - 1)]
  return (
    <div className="am-stage pd-stage" ref={ref}>
      <Tape cells={f.tape!.cells} read={f.tape!.read} verdict={t >= 1 ? f.verdict : undefined} />
      <div role="img" aria-label={label}>
        {width > 0 && <Lanes machine={machine} frames={frames} frame={f} width={width} />}
      </div>
    </div>
  )
}
