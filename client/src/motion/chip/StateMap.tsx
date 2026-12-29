/* The state diagram beside a circuit: drawn while the reader walks through it, or whole. A state can be tapped to start from there. */
import { useId, useMemo } from 'react'
import { layout, type Arrow } from './places.ts'

export interface MapProps {
  states: string[]; all: Arrow[]; first: string
  now: string
  /** The arrow that was taken last, and all that were taken: "from>to:x". */
  last: string | null
  taken: Set<string>
  whole: boolean
  names?: Record<string, string>
  onPick?: (state: string) => void
}
export const arrowId = (a: { from: string; to: string; x: string }) => `${a.from}>${a.to}:${a.x}`

export function StateMap({ states, all, first, now, last, taken, whole, names, onPick }: MapProps) {
  const id = useId()
  const spots = useMemo(() => layout(states, all, first, names), [states, all, first, names])
  const { r } = spots
  // Several inputs may lead the same way: one arrow with all their labels.
  const ways = useMemo(() => {
    const m = new Map<string, Arrow[]>()
    for (const a of all) m.set(`${a.from}>${a.to}`, [...(m.get(`${a.from}>${a.to}`) ?? []), a])
    return [...m.values()]
  }, [all])
  const seen = new Set([first, now, ...all.filter((a) => taken.has(arrowId(a))).flatMap((a) => [a.from, a.to])])
  // Where labels stand already: the next one looks for a free spot on its arrow.
  const put: [number, number][] = []
  const centre = [spots.w / 2, spots.h / 2]
  return (
    <div className="chip-map">
      <svg viewBox={`0 0 ${spots.w} ${spots.h}`} style={{ maxWidth: spots.w * 1.15 }} role="group" aria-label={`State diagram, now in state ${names?.[now] ?? now}`}>
        <defs>
          {['', '-on'].map((k) => <marker key={k} id={`${id}${k}`} viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0.8L7 4L0 7.2Z" className={`map-tip${k}`} /></marker>)}
        </defs>
        {ways.map((w) => {
          const known = w.filter((a) => whole || taken.has(arrowId(a)))
          if (!known.length) return null
          const [a, b] = [spots.at[w[0].from], spots.at[w[0].to]]
          const on = w.some((x) => arrowId(x) === last)
          const been = w.some((x) => taken.has(arrowId(x)))
          const label = known.filter((x) => x.x).map((x) => (x.out ? `${x.x}/${x.out}` : x.x)).join(', ')
          let d: string, tx: number, ty: number
          if (a === b) {
            // A loop on the outer side.
            const [ox, oy] = [a[0] - centre[0], a[1] - centre[1]]
            const l = Math.hypot(ox, oy)
            const [ux, uy] = l < 12 ? [0, -1] : [ox / l, oy / l]
            const p = (turn: number, k: number) => { const [c, s] = [Math.cos(turn), Math.sin(turn)]; return `${a[0] + (ux * c - uy * s) * k} ${a[1] + (ux * s + uy * c) * k}` }
            d = `M${p(-0.5, r)}C${p(-0.62, r + 21)} ${p(0.62, r + 21)} ${p(0.5, r + 2)}`
            ;[tx, ty] = [a[0] + ux * (r + 23), a[1] + uy * (r + 21)]
          } else {
            const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
            const l = Math.hypot(dx, dy)
            const [nx, ny] = [dy / l, -dx / l]
            const back = all.some((x) => x.from === w[0].to && x.to === w[0].from)
            // Past a state that stands on the straight way, or beside its own return arrow.
            const block = states.some((s) => { if (s === w[0].from || s === w[0].to) return false; const [px, py] = spots.at[s]; const t = ((px - a[0]) * dx + (py - a[1]) * dy) / l; return t > 0 && t < l && Math.abs((px - a[0]) * nx + (py - a[1]) * ny) < r + 3 })
            const bend = block ? r * 2.6 : back || label ? Math.min(13, l * 0.14) : 0
            const c = [(a[0] + b[0]) / 2 + nx * bend * 1.6, (a[1] + b[1]) / 2 + ny * bend * 1.6]
            const cut = (p: number[], q: number[], k: number) => { const m = Math.hypot(q[0] - p[0], q[1] - p[1]); return `${p[0] + ((q[0] - p[0]) / m) * k} ${p[1] + ((q[1] - p[1]) / m) * k}` }
            d = `M${cut(a, c, r + 1)}Q${c[0]} ${c[1]} ${cut(b, c, r + 3)}`
            // Nearer to where it leaves, so that labels do not meet where arrows cross.
            const spot = (k: number): [number, number] => { const f = 4 * k * (1 - k) * bend * 0.8 + 9; return [a[0] + dx * k + nx * f, a[1] + dy * k + ny * f] }
            const free = ([x, y]: [number, number]) => put.every(([p, q]) => Math.abs(p - x) > 5 + label.length * 6.6 || Math.abs(q - y) > 13) && states.every((s) => Math.hypot(spots.at[s][0] - x, spots.at[s][1] - y) > r + 7)
            ;[tx, ty] = [0.36, 0.42, 0.3, 0.5, 0.58, 0.66].map(spot).find(free) ?? spot(0.36)
          }
          if (label) put.push([tx, ty])
          return (
            <g key={`${w[0].from}>${w[0].to}`} className="map-way" data-on={on || undefined} data-been={been || undefined}>
              <path d={d} markerEnd={`url(#${id}${on ? '-on' : ''})`} />
              {label && <text x={tx} y={ty}>{label}</text>}
            </g>
          )
        })}
        {states.filter((s) => whole || seen.has(s)).map((s) => {
          const [x, y] = spots.at[s]
          return (
            <g key={s} className="map-state" data-now={s === now || undefined} role={onPick ? 'button' : undefined} tabIndex={onPick ? 0 : undefined} aria-label={onPick ? `Start from ${names?.[s] ?? s}` : undefined}
              onClick={() => onPick?.(s)} onKeyDown={(e) => { if (onPick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPick(s) } }}>
              <circle cx={x} cy={y} r={r} />
              <text x={x} y={y}>{names?.[s] ?? s}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
