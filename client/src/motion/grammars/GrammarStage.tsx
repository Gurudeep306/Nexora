/*
  Nexora Motion, grammars: the stage. Draws one scene and glides to the next:
  a piece moves from its old place, a new one comes out of the piece that made
  it, and only then does its line take the accent. Same grammar of figures as
  the automata: solid ink is where we are, one accent is what just happened,
  green and red only for a verdict.
*/
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import { useBox } from '../automata/MachineStage.tsx'
import type { GrammarFrame, Line, Piece, Scene } from './scene.ts'
import '../automata/automata.css'
import './grammars.css'

const MS = 520
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** The step on the stage and how far the change into it has come (0 to 1). */
function useChange(step: number, key: unknown, ms: number, cut: boolean, onSettled?: () => void) {
  const [state, setState] = useState({ step, t: 1, key })
  const done = useRef(onSettled)
  useLayoutEffect(() => {
    done.current = onSettled
  })
  const from = useRef({ step, key })
  useEffect(() => {
    const was = from.current
    from.current = { step, key }
    if (was.key === key && was.step === step) return
    if (cut || was.key !== key || step !== was.step + 1) {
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

interface Shown extends Piece {
  o: number
}

/** The picture between two scenes. */
function between(a: Scene | undefined, b: Scene, t: number): { h: number; pieces: Shown[]; at: Map<string, Shown>; lines: (Line & { o: number })[] } {
  const old = new Map(a?.pieces.map((p) => [p.id, p]))
  const e = ease(t)
  const pieces: Shown[] = b.pieces.map((p) => {
    const was = old.get(p.id)
    if (!a || t >= 1) return { ...p, o: 1 }
    if (was) return { ...p, x: mix(was.x, p.x, e), y: mix(was.y, p.y, e), w: mix(was.w, p.w, e), h: mix(was.h, p.h, e), o: 1 }
    const source = p.from ? old.get(p.from) : undefined
    return { ...p, x: source ? mix(source.x, p.x, e) : p.x, y: source ? mix(source.y, p.y, e) : p.y, o: source ? Math.min(1, t * 2.5) : t }
  })
  const at = new Map(pieces.map((p) => [p.id, p]))
  if (a && t < 0.5) for (const p of a.pieces) if (!at.has(p.id)) pieces.unshift({ ...p, o: 1 - t * 2 })
  const had = new Set(a?.lines.map((l) => l.id))
  return { h: a ? mix(a.h, b.h, e) : b.h, pieces, at, lines: b.lines.map((l) => ({ ...l, o: !a || had.has(l.id) ? 1 : e })) }
}

function path(l: Line, at: Map<string, Shown>): string | null {
  const end = (e: Line['a']) => (typeof e === 'string' ? at.get(e) : { x: e[0], y: e[1], w: 0, h: 0, kind: 'dot' as const })
  const [a, b] = [end(l.a), end(l.b)]
  if (!a || !b) return null
  if (l.kind === 'bracket') return `M${a.x},${a.y + l.lift!} V${a.y} H${b.x} V${b.y + l.lift!}`
  if (l.kind === 'arc') {
    const [ya, yb] = [a.y - a.h / 2 - 2, b.y - b.h / 2 - 2]
    const r = Math.min(10, Math.abs(b.x - a.x) / 2)
    const top = Math.min(ya, yb) - l.lift!
    const k = Math.min(r, l.lift!)
    return `M${a.x},${ya} V${top + k} Q${a.x},${top} ${a.x + r},${top} H${b.x - r} Q${b.x},${top} ${b.x},${top + k} V${yb}`
  }
  if (l.kind === 'loop') {
    const [r, turn] = [a.w / 2, (l.lift! * Math.PI) / 180]
    const on = (d: number, far: number) => `${n1(a.x + far * Math.cos(turn + d))},${n1(a.y + far * Math.sin(turn + d))}`
    return `M${on(-0.55, r)} C${on(-0.62, r + 26)} ${on(0.62, r + 26)} ${on(0.5, r + 3)}`
  }
  // Trim a straight line at the edge of what it joins.
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const trim = (p: typeof a) => (p.kind === 'var' ? p.w / 2 : p.kind === 'dot' ? 0 : p.kind === 'text' ? 9 : Math.min(p.h / 2 / (Math.abs(b.y - a.y) / len || 1e-6), p.w / 2 / (Math.abs(b.x - a.x) / len || 1e-6)))
  const [ux, uy] = [(b.x - a.x) / len, (b.y - a.y) / len]
  const [s, e] = [trim(a), trim(b)]
  if (s + e >= len) return null
  const [ox, oy] = l.head ? [-uy * (l.lift ?? 0), ux * (l.lift ?? 0)] : [0, 0]
  const gap = l.head ? 3 : 0
  return `M${a.x + ux * s + ox},${a.y + uy * s + oy} L${b.x - ux * (e + gap) + ox},${b.y - uy * (e + gap) + oy}`
}

const n1 = (x: number) => Math.round(x * 10) / 10

function Drawn({ p }: { p: Shown }) {
  const size = p.size ? { fontSize: p.size } : undefined
  const text = p.text && (
    <text x={p.kind === 'text' ? n1(p.x) : 0} y={p.kind === 'text' ? n1(p.y) : 0} className="gm-text" data-mono={p.mono || undefined} data-bold={p.bold || undefined} style={{ ...size, textAnchor: p.anchor === 'start' ? 'start' : p.anchor === 'end' ? 'end' : 'middle' }}>
      {p.text}
    </text>
  )
  if (p.kind === 'text') return <g className="gm-piece gm-words" data-tone={p.tone} opacity={p.o}>{text}</g>
  return (
    <g className={`gm-piece gm-${p.kind}`} data-tone={p.tone} opacity={p.o} transform={`translate(${n1(p.x)} ${n1(p.y)})`}>
      {p.kind === 'var' || p.kind === 'dot' ? <circle className="gm-face" r={n1(p.w / 2)} /> : <rect className="gm-face" x={n1(-p.w / 2)} y={n1(-p.h / 2)} width={n1(p.w)} height={n1(p.h)} rx={p.kind === 'cell' ? 6 : 5} />}
      {text}
      {p.tone === 'gone' && <path className="gm-strike" d={`M${n1(-p.w / 2 + 5)},0 H${n1(p.w / 2 - 5)}`} />}
    </g>
  )
}

export function GrammarStage({ frames, index, speed = 1, still = false, label, onSettled }: { frames: GrammarFrame[]; index: number; speed?: number; still?: boolean; label: string; onSettled?: () => void }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const reduced = usePrefersReduced()
  const heads = useId()
  const goal = Math.max(0, Math.min(frames.length - 1, index))
  const { step, t } = useChange(goal, frames, MS / speed, reduced || still, onSettled)
  const at = Math.min(step, frames.length - 1)
  const f = frames[at]
  const scenes = useMemo(() => (width ? frames.map((x) => x.scene(width)) : null), [frames, width])
  const now = scenes?.[at]
  const pic = now && between(t < 1 && at > 0 ? scenes[at - 1] : undefined, now, t)
  // The tallest step sets the height, so the page under the figure never moves.
  const tall = scenes ? Math.max(...scenes.map((s) => s.h)) : 0

  return (
    <div className="gm-stage" data-rules={f.rules ? '' : undefined}>
      {f.rules && (
        <dl className="gm-rules" aria-hidden="true">
          {f.rules.map((r) => (
            <div key={r.lhs}>
              <dt>{r.lhs}</dt>
              <dd>
                {r.alts.map((a, i) => (
                  <span key={a.text + i}>
                    {i > 0 && <i>|</i>}
                    <b data-tone={a.tone}>{a.text}</b>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="gm-draw" ref={ref} style={{ minHeight: tall }}>
        {pic && now && (
          <svg className="gm-svg" viewBox={`0 0 ${width} ${Math.max(1, n1(tall))}`} width={width} height={tall} role="img" aria-label={label}>
            {now.lines.some((l) => l.head || l.kind === 'loop') &&
              ['', '-hot'].map((k) => (
                <marker key={k} id={heads + k} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
                  <path className="gm-head" data-tone={k ? 'hot' : undefined} d="M0,0 L8,4 L0,8 Z" />
                </marker>
              ))}
            {now.plan?.map(([x1, y1, x2, y2], i) => (
              <g key={i} className="gm-plan" aria-hidden="true">
                <path d={`M${n1(x1)},${n1(y1)} L${n1(x2)},${n1(y2)}`} />
                <circle cx={n1(x2)} cy={n1(y2)} r={3} />
              </g>
            ))}
            {pic.lines.map((l) => {
              const d = path(l, pic.at)
              const arrow = l.head || l.kind === 'loop'
              return d && <path key={l.id} className="gm-line" data-tone={l.tone} data-dashed={l.dashed || undefined} d={d} pathLength={l.dashed ? undefined : 1} strokeDasharray={l.o < 1 && !l.dashed ? `${l.o} 1` : undefined} markerEnd={arrow && l.o === 1 ? `url(#${heads}${l.tone === 'hot' ? '-hot' : ''})` : undefined} />
            })}
            {pic.pieces.map((p) => (
              <Drawn key={p.id} p={p} />
            ))}
          </svg>
        )}
      </div>
    </div>
  )
}
