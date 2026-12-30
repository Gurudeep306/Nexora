/* A graph on the desk: vertices that can be dragged and tapped, edges that can be tapped. And what every figure of this folder keeps: the item on show, whether the reader has taken over, and vertices that glide to new places. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import { TALL, WIDE, type Edge, type Spot } from './rules/net.ts'

export type Tone = 'now' | 'blue' | 'new' | 'bad' | 'pick' | 'dim' | 'c0' | 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6' | undefined
export const colour = (i: number): Tone => `c${i % 7}` as Tone
const clamp = ([x, y]: Spot): Spot => [Math.min(WIDE - 18, Math.max(18, x)), Math.min(TALL - 18, Math.max(18, y))]

/** `start` makes the state of an item; it holds the places of the vertices as `at`. */
export function useDesk<I, S extends { at: Spot[] }>(items: I[], start: (i: I) => S) {
  const [which, setWhich] = useState(0)
  const [touched, setTouched] = useState(false)
  const [s, setS] = useState(() => start(items[0]))
  const reduced = usePrefersReduced()
  const run = useRef(0)
  const stop = () => cancelAnimationFrame(run.current)
  useEffect(() => stop, [])
  const set = useCallback((x: Partial<S>) => setS((o) => ({ ...o, ...x })), [])
  const pick = (i: number) => { stop(); setWhich(i); setS(start(items[i])) }
  const glide = (goal: Spot[], ms = 620) => {
    stop()
    if (reduced) { set({ at: goal } as Partial<S>); return }
    const from = s.at
    let first = 0
    const step = (t: number) => {
      first ||= t
      const k = Math.min(1, (t - first) / ms)
      const e = k * k * (3 - 2 * k)
      set({ at: goal.map((g, i) => (from[i] ? [from[i][0] + (g[0] - from[i][0]) * e, from[i][1] + (g[1] - from[i][1]) * e] : g)) } as Partial<S>)
      if (k < 1) run.current = requestAnimationFrame(step)
    }
    run.current = requestAnimationFrame(step)
  }
  const mine = (f: () => void) => { setTouched(true); f() }
  const move = (v: number, p: Spot) => { stop(); setTouched(true); setS((o) => ({ ...o, at: o.at.map((q, i) => (i === v ? clamp(p) : q)) })) }
  return { item: items[which], which, s, set, pick, next: () => pick((which + 1) % items.length), touched, mine, glide, move }
}

export interface NetProps {
  names: string[]
  at: Spot[]
  edges: Edge[]
  nodes?: Tone[]
  lines?: Tone[]
  /** Small text beside a vertex: its degree, its partner. */
  marks?: (string | number | undefined)[]
  /** A number on an edge: the order of a walk. */
  tags?: (string | undefined)[]
  /** Vertices and edges that were taken out. */
  gone?: { nodes?: number[]; edges?: number[] }
  picked?: number | null
  label: string
  say?: (v: number) => string
  onNode?: (v: number) => void
  onEdge?: (e: number) => void
  onMove?: (v: number, p: Spot) => void
  r?: number
  under?: React.ReactNode
  over?: React.ReactNode
}
const press = (f: () => void) => (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } }
/** Two edges between the same places bend away from each other. */
function bends(edges: Edge[]) {
  const seen = new Map<string, number>()
  const key = ([a, b]: Edge) => (a < b ? `${a}-${b}` : `${b}-${a}`)
  const all = new Map<string, number>()
  for (const e of edges) all.set(key(e), (all.get(key(e)) ?? 0) + 1)
  return edges.map((e) => { const [k, n] = [key(e), all.get(key(e))!]; const i = seen.get(k) ?? 0; seen.set(k, i + 1); return (i - (n - 1) / 2) * 34 * (e[0] < e[1] ? 1 : -1) })
}
export function Net({ names, at, edges, nodes = [], lines = [], marks = [], tags = [], gone, picked, label, say, onNode, onEdge, onMove, r = 15, under, over }: NetProps) {
  const svg = useRef<SVGSVGElement>(null)
  const held = useRef<{ v: number; x: number; y: number; far: boolean } | null>(null)
  const spot = (e: React.PointerEvent): Spot => { const m = svg.current!.getScreenCTM()!.inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f] }
  const bend = bends(edges)
  const path = ([a, b]: Edge, i: number) => {
    const [[x, y], [p, q]] = [at[a], at[b]]
    const d = Math.hypot(p - x, q - y) || 1
    const [mx, my] = [(x + p) / 2 - ((q - y) / d) * bend[i], (y + q) / 2 + ((p - x) / d) * bend[i]]
    return { d: bend[i] ? `M${x} ${y}Q${mx} ${my} ${p} ${q}` : `M${x} ${y}L${p} ${q}`, mid: many ? [x + (p - x) * part(i), y + (q - y) * part(i)] : [(x + p) / 4 + mx / 2, (y + q) / 4 + my / 2] }
  }
  /** Where many edges cross, the numbers stand at different heights. */
  const many = edges.length > 12
  const part = (i: number) => 0.24 + 0.52 * ((i * 0.618) % 1)
  const loud = (i: number) => (lines[i] && lines[i] !== 'dim' ? 1 : 0)
  const order = edges.map((_, i) => i).sort((i, j) => loud(i) - loud(j))
  return (
    <svg ref={svg} className="dz-graph gr" viewBox={`0 0 ${WIDE} ${TALL}`} data-crowd={edges.length > 34 || undefined} role="group" aria-label={label}>
      {under}
      {order.map((i) => {
        const p = path(edges[i], i)
        const out = gone?.edges?.includes(i) || gone?.nodes?.some((v) => edges[i].includes(v))
        return (
          <g key={i} className="gr-edge" data-tone={lines[i]} data-gone={out || undefined} data-tap={!!onEdge || undefined} {...(onEdge && { role: 'button', tabIndex: 0, 'aria-label': `Edge ${names[edges[i][0]]} ${names[edges[i][1]]}`, onClick: () => onEdge(i), onKeyDown: press(() => onEdge(i)) })}>
            {onEdge && <path className="gr-hit" d={p.d} />}
            <path d={p.d} />
          </g>
        )
      })}
      {edges.map((e, i) => { const p = tags[i] && path(e, i); return p && <g key={i} className="gr-tag" aria-hidden transform={`translate(${p.mid[0]} ${p.mid[1]})`}><rect x={-half(tags[i]!)} y={-10} width={2 * half(tags[i]!)} height={20} rx={10} /><text>{tags[i]!}</text></g> })}
      {over}
      {at.map(([x, y], v) => (
        <g key={v} className="dz-node gr-node" data-tone={picked === v ? 'pick' : nodes[v]} data-gone={gone?.nodes?.includes(v) || undefined} data-drag={!!onMove || undefined} transform={`translate(${x} ${y})`} role={onNode || onMove ? 'button' : 'img'} tabIndex={onNode || onMove ? 0 : undefined} aria-label={say ? say(v) : names[v]} aria-pressed={onNode && picked !== undefined ? picked === v : undefined}
          onPointerDown={(e) => { if (!onMove || e.button) return; const p = spot(e); held.current = { v, x: p[0], y: p[1], far: false }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => { const h = held.current; if (!h || h.v !== v) return; const p = spot(e); if (!h.far && Math.hypot(p[0] - h.x, p[1] - h.y) < 6) return; h.far = true; onMove!(v, p) }}
          onPointerCancel={() => { held.current = null }}
          onClick={() => { const far = held.current?.far; held.current = null; if (!far) onNode?.(v) }}
          onKeyDown={(e) => {
            const go = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, -9], ArrowDown: [0, 9] }[e.key]
            if (go && onMove) { e.preventDefault(); onMove(v, [x + go[0], y + go[1]]) } else if (onNode) press(() => onNode(v))(e)
          }}>
          <circle className="dz-touch" r={Math.max(r + 4, 21)} /><circle r={r} />
          {r > 9 && <text style={names[v].length > 2 ? { fontSize: names[v].length > 3 ? 11 : 13.5 } : undefined}>{names[v]}</text>}
        </g>
      ))}
      {at.map(([x, y], v) => marks[v] !== undefined && <g key={v} className="gr-mark" aria-hidden data-left={x > 284 || undefined} transform={`translate(${x > 284 ? x - r - 3 : x + r + 5} ${y - r - 1})`}><text>{marks[v]}</text></g>)}
    </svg>
  )
}
/** Half the width of the tag on an edge: round for one sign, longer for more. */
const half = (s: string | number) => Math.max(10, String(s).length * 3.8 + 6)
/** Tapping two vertices one after the other joins them, or cuts the edge between them. */
export function toggled(edges: Edge[], a: number, b: number): Edge[] {
  const rest = edges.filter((e) => !(e.includes(a) && e.includes(b)))
  return rest.length < edges.length ? rest : [...edges, a < b ? [a, b] : [b, a]]
}
export const list = (l: (string | number)[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const Steps = ({ children }: { children: React.ReactNode }) => <div className="chip-tries lg-left">{children}</div>
export function Count({ label, n, min, max, onSet }: { label: string; n: number; min: number; max: number; onSet: (n: number) => void }) {
  return <div className="gr-count"><span>{label}</span><button type="button" aria-label={`${label}: one less`} disabled={n <= min} onClick={() => onSet(n - 1)}>−</button><b>{n}</b><button type="button" aria-label={`${label}: one more`} disabled={n >= max} onClick={() => onSet(n + 1)}>+</button></div>
}
