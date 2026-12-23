/*
  Nexora Motion, discrete: draws the nets of a run. Between two steps dots glide
  and their edges go with them, the ring glides along to the next dot, and
  what is new fades in. Jumps, pauses and reduced motion cut to the picture.
*/
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { usePrefersReduced } from '../../MotionStage.tsx'
import { useBox } from '../../automata/MachineStage.tsx'
import type { FigureStage } from '../../Figure.tsx'
import type { Task } from '../../compiler/view.ts'
import { bendsOf, frameNets, hull, placeNet, sizeOf, toPx, type NetFrame, type Pt } from './layout.ts'
import { tapped, tapText, type NetColour, type NetNode, type NetPicture, type NetTap } from './picture.ts'
import './net.css'

const MS = 520
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

function outline(nodes: NetNode[], px: Map<string, Pt>) {
  const pts = hull(
    nodes.flatMap((n): Pt[] => {
      const { hw, hh } = sizeOf(n)
      const [x, y] = px.get(n.id)!
      const d = Math.max(0, hw - hh)
      return d ? [[x - d, y], [x + d, y]] : [[x, y]]
    }),
  )
  return `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`
}

type Tap = { pick: 'nodes' | 'edges'; name: (id: string) => string; on: (id: string) => boolean; tap: (id: string) => void }

function Drawing({ p, f, at, ring, label, play, tap }: { p: NetPicture; f: NetFrame; at?: Map<string, Pt>; ring?: Pt; label: string; play?: boolean; tap?: Tap }) {
  const { px, edges, tags } = placeNet(p, f, bendsOf(p.edges), at)
  const by = new Map(p.nodes.map((n) => [n.id, n]))
  const where = p.ring === undefined ? undefined : (ring ?? px.get(p.ring))
  const button = (id: string, kind: Tap['pick']) =>
    tap?.pick === kind
      ? {
          role: 'button',
          tabIndex: 0,
          'aria-label': tap.name(id),
          'aria-pressed': tap.on(id),
          onClick: () => tap.tap(id),
          onKeyDown: (e: KeyboardEvent) => {
            if (e.key !== 'Enter' && e.key !== ' ') return
            e.preventDefault()
            tap.tap(id)
          },
        }
      : {}
  return (
    <svg className="nt" viewBox={`0 0 ${f.w} ${f.h}`} style={{ width: f.w }} data-play={play || undefined} role={tap ? 'group' : 'img'} aria-label={label}>
      {p.faces?.map((x) => (
        <path key={x.id} className="nt-area" data-colour={x.colour} data-tone={x.tone} d={`M${x.corners.map((v) => px.get(v)!.join(' ')).join('L')}Z`} />
      ))}
      {p.groups?.map((g) => {
        const nodes = g.nodes.map((v) => by.get(v)!)
        return <path key={g.id} className="nt-group" data-colour={g.colour} data-tone={g.tone} strokeWidth={2 * Math.max(...nodes.map((n) => sizeOf(n).hh)) + 16} d={outline(nodes, px)} />
      })}
      {edges.map(({ e, d, tip }) => (
        <g key={e.id} className="nt-e" data-tone={e.tone} data-colour={e.colour} data-dash={e.dash || undefined} {...button(e.id, 'edges')}>
          <path className="nt-edge" d={d} />
          {tip && <path className="nt-tip" d={tip} />}
          {tap?.pick === 'edges' && <path className="nt-hit" fill="none" strokeWidth={24} d={d} />}
        </g>
      ))}
      {p.faces?.map((x) => {
        if (!x.label) return null
        const c = x.corners.map((v) => px.get(v)!)
        return (
          <text key={x.id} className="nt-label" x={c.reduce((s, q) => s + q[0], 0) / c.length} y={c.reduce((s, q) => s + q[1], 0) / c.length}>
            {x.label}
          </text>
        )
      })}
      {edges.map(({ e, label: [x, y] }) =>
        e.label ? (
          <text key={e.id} className="nt-label" x={x} y={y}>
            {e.label}
          </text>
        ) : null,
      )}
      {p.nodes.map((n) => {
        const { hw, hh, round } = sizeOf(n)
        const [x, y] = px.get(n.id)!
        const text = n.label ?? n.id
        return (
          <g key={n.id} className="nt-n" data-tone={n.tone} data-colour={n.colour} data-dot={text === '' || undefined} {...button(n.id, 'nodes')}>
            {tap?.pick === 'nodes' && <circle className="nt-hit" cx={x} cy={y} r={hw + 4} />}
            {round ? <circle className="nt-face" cx={x} cy={y} r={hw} /> : <rect className="nt-face" x={x - hw} y={y - hh} width={2 * hw} height={2 * hh} rx={hh} />}
            {text !== '' && (
              <text x={x} y={y}>
                {text}
              </text>
            )}
          </g>
        )
      })}
      {p.nodes.map((n) => {
        const t = tags.get(n.id)
        return t ? (
          <text key={n.id} className="nt-tag" data-tone={n.tone} x={t[0]} y={t[1]}>
            {n.tag}
          </text>
        ) : null
      })}
      {where && <circle className="nt-ring" cx={where[0]} cy={where[1]} r={Math.max(sizeOf(by.get(p.ring!)!).hh, 8) + 5} />}
    </svg>
  )
}

export function NetStage({ nets, stage }: { nets: NetPicture[]; stage: FigureStage }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const still = usePrefersReduced() || stage.paused
  const f = useMemo(() => (width ? frameNets(nets, width) : null), [nets, width])
  const step = Math.max(0, Math.min(nets.length - 1, stage.step))
  // Movement only for one step on or back from the picture on screen.
  const [was, setWas] = useState<{ step: number; nets: NetPicture[]; from: NetPicture | null }>({ step, nets, from: null })
  if (was.step !== step || was.nets !== nets) setWas({ step, nets, from: was.nets === nets && Math.abs(step - was.step) === 1 && !still ? nets[was.step] : null })
  const [t, setT] = useState(1)
  const done = useRef(stage.onSettled)
  useLayoutEffect(() => {
    done.current = stage.onSettled
  })
  const from = still ? null : was.from
  const last = useRef({ step, nets })
  useLayoutEffect(() => {
    if (last.current.step === step && last.current.nets === nets) return
    last.current = { step, nets }
    if (!from) {
      setT(1)
      done.current()
      return
    }
    setT(0)
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, now - t0) / (MS / stage.speed))
      setT(k)
      if (k < 1) raf = requestAnimationFrame(tick)
      else done.current()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [step, nets]) // eslint-disable-line react-hooks/exhaustive-deps

  const p = nets[step]
  let at: Map<string, Pt> | undefined
  let ring: Pt | undefined
  if (f && from && t < 1) {
    const k = ease(t)
    const old = new Map(from.nodes.map((n) => [n.id, toPx(f, n.at)]))
    const mix = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
    at = new Map(p.nodes.map((n) => [n.id, mix(old.get(n.id) ?? toPx(f, n.at), toPx(f, n.at))]))
    if (p.ring !== undefined && from.ring !== undefined) ring = mix(old.get(from.ring)!, at.get(p.ring)!)
  }
  return (
    <div className="nt-stage" ref={ref}>
      {f && <Drawing p={p} f={f} at={at} ring={ring} label={stage.label} play={!!from} />}
    </div>
  )
}

/** The board of a task: the reader taps dots or edges, or steps each through the classes. */
export function NetBoard({ task, value, onSet }: { task: Task; value: string; onSet: (v: string) => void }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const { picture, pick, colours } = task.tap as NetTap
  const f = useMemo(() => (width ? frameNets([picture], width) : null), [picture, width])
  const on = tapped(value)
  const paint = <T extends { id: string }>(x: T): T => (on.has(x.id) ? { ...x, ...(colours ? { colour: on.get(x.id) as NetColour } : { tone: 'on' }) } : x)
  const p: NetPicture = pick === 'nodes' ? { ...picture, nodes: picture.nodes.map((n) => (colours && on.has(n.id) ? { ...paint(n), tag: String(on.get(n.id)) } : paint(n))) } : { ...picture, edges: picture.edges.map((e) => (colours && on.has(e.id) ? { ...paint(e), label: String(on.get(e.id)) } : paint(e))) }
  const say = (id: string) => {
    const e = picture.edges.find((x) => x.id === id)
    const n = picture.nodes.find((x) => x.id === id)
    return `${pick === 'nodes' ? `vertex ${n?.label || id}` : `edge ${e?.a} ${e?.b}`}${colours ? (on.has(id) ? `, colour ${on.get(id)}` : ', no colour') : ''}`
  }
  const tap = (id: string) => {
    const next = new Map(on)
    const c = (on.get(id) ?? 0) + 1
    if (c > (colours ?? 1)) next.delete(id)
    else next.set(id, c)
    onSet(tapText(next, !!colours))
  }
  // The tags' room is kept from the start, so that the board does not move when the first number appears.
  const roomy = useMemo(() => (f && colours && pick === 'nodes' && width ? frameNets([{ ...picture, nodes: picture.nodes.map((n) => ({ ...n, tag: '1' })) }], width) : f), [f, colours, pick, picture, width])
  return (
    <div className="nt-stage" ref={ref}>
      {roomy && <Drawing p={p} f={roomy} label={task.ask} tap={{ pick, name: say, on: (id) => on.has(id), tap }} />}
    </div>
  )
}
