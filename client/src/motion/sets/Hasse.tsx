/* The diagram of an order: greater is higher. Points are pills, so that a set or a number of three digits fits in. */
import type { ReactNode } from 'react'
import type { Order } from './rules/order.ts'

export type Paint = 'now' | 'blue' | 'bad' | 'new' | 'dim' | 'pick' | 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6'
export interface Line { a: number; b: number; tone?: Paint | 'miss'; /** Sideways, for a line that would run through a point. */ bend?: number; tip?: boolean }
const [Y, R] = [66, 16]
export const wide = (name: string) => Math.max(R, name.length * 4.5 + 7)
export function Hasse({ o, at, lines, tones = {}, loops, marks = {}, label, say, onNode, onLine }: { o: Order; at: [number, number][]; lines: Line[]; tones?: Record<number, Paint | undefined>; loops?: boolean; /** A small word beside a point. */ marks?: Record<number, ReactNode>; label: string; say?: (k: number) => string; onNode?: (k: number) => void; onLine?: (a: number, b: number) => void }) {
  /** Wide names in one row need more room between them. */
  const X = Math.max(72, ...at.flatMap(([x, y], k) => at.slice(k + 1).flatMap(([u, v], j) => (Math.abs(v - y) < 0.4 ? [(wide(o.names[k]) + wide(o.names[k + 1 + j]) + 12) / Math.abs(u - x)] : []))))
  const p = at.map(([x, y]) => [x * X, -y * Y])
  const side = Math.max(...o.names.map((n, k) => Math.abs(p[k][0]) + wide(n))) + (loops ? 34 : 14)
  const w = Math.max(side, 125)
  const [top, low] = [Math.min(...p.map((q) => q[1])) - 32, Math.max(...p.map((q) => q[1])) + 32]
  const loud = (l: Line) => (l.tone && l.tone !== 'dim' ? 1 : 0)
  const draw = ({ a, b, bend = 0, tip }: Line) => {
    const [[ax, ay], [bx, by]] = [p[a], p[b]]
    const c = [(ax + bx) / 2 + bend, (ay + by) / 2]
    /** Where the line leaves the pill of a point. */
    const out = (k: number, gap: number) => { const [dx, dy] = [c[0] - p[k][0], c[1] - p[k][1]]; const d = Math.hypot(dx, dy); const t = Math.min((wide(o.names[k]) + gap) / Math.max(1e-6, Math.abs(dx)), (R + gap) / Math.max(1e-6, Math.abs(dy)), (R + gap + Math.abs(dx / d) * (wide(o.names[k]) - R)) / d); return [p[k][0] + dx * t, p[k][1] + dy * t] }
    const [[sx, sy], [ex, ey]] = [out(a, 1), out(b, tip ? 3 : 1)]
    const d = Math.hypot(ex - c[0], ey - c[1]) || 1
    const [ux, uy] = [(ex - c[0]) / d, (ey - c[1]) / d]
    const back = tip ? 5 : 0
    return { line: `M${sx} ${sy}Q${c[0]} ${c[1]} ${ex - ux * back} ${ey - uy * back}`, tip: tip ? `M${ex} ${ey}L${ex - ux * 11 - uy * 5.5} ${ey - uy * 11 + ux * 5.5}L${ex - ux * 11 + uy * 5.5} ${ey - uy * 11 - ux * 5.5}Z` : undefined }
  }
  return (
    <svg className="dz-graph dz-hasse" viewBox={`${-w} ${top} ${2 * w} ${low - top}`} role="group" aria-label={label}>
      {[...lines].sort((l, m) => loud(l) - loud(m)).map((l) => {
        const d = draw(l)
        return <g key={`${l.a}>${l.b}`} className="dz-arrow" data-tone={l.tone} data-tap={!!onLine || undefined} onClick={onLine && (() => onLine(l.a, l.b))}><path className="dz-hit" d={d.line} /><path d={d.line} />{d.tip && <path className="dz-tip" d={d.tip} />}</g>
      })}
      {o.names.map((n, k) => {
        const [x, y] = p[k]
        const r = wide(n)
        return (
          <g key={k} className="dz-pt" data-tone={tones[k]} transform={`translate(${x} ${y})`} role={onNode ? 'button' : 'img'} tabIndex={onNode ? 0 : undefined} aria-label={say ? say(k) : n} onClick={onNode && (() => onNode(k))} onKeyDown={onNode && ((e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNode(k) } })}>
            {loops && <g className="dz-arrow"><path d={`M${r - 3} -9C${r + 24} -22 ${r + 24} 22 ${r + 4} 9`} /><path className="dz-tip" d={`M${r - 3} 6L${r + 9} 5L${r + 5} 15Z`} /></g>}
            <rect className="dz-touch" x={-Math.max(r, 23)} y={-23} width={2 * Math.max(r, 23)} height={46} />
            <rect className="dz-pill" x={-r} y={-R} width={2 * r} height={2 * R} rx={R} />
            <text>{n}</text>
          </g>
        )
      })}
      {o.names.map((n, k) => marks[k] !== undefined && <g key={k} className="dz-pt dz-note" aria-hidden="true"><text className="dz-mark" x={p[k][0] + wide(n) + 5} y={p[k][1] - R + 2}>{marks[k]}</text></g>)}
    </svg>
  )
}
