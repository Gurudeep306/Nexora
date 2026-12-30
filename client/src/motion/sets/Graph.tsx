/* Points on a circle with arrows between them, and the same relation as a square of cells. Both are drawn from one matrix. */
import type { Pair, Rel } from './rules/relation.ts'

export type Tone = 'now' | 'miss' | 'bad' | 'new' | 'dim' | 'blue'
export type Tones = Record<string, Tone>
export const at = ([a, b]: Pair) => `${a}>${b}`
export const tone = (t: Tone, ...l: (Pair | undefined)[]): Tones => Object.fromEntries(l.filter((p) => !!p).map((p) => [at(p!), t]))
const [W, H, R] = [320, 292, 16]
export function spots(n: number): Pair[] {
  if (n === 1) return [[W / 2, H / 2]]
  const r = n === 2 ? 74 : n < 5 ? 88 : 96
  return Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * Math.PI - (n === 4 ? (3 * Math.PI) / 4 : n === 2 ? Math.PI : Math.PI / 2); return [W / 2 + r * Math.cos(t), H / 2 + r * Math.sin(t)] })
}
function arrow([ax, ay]: Pair, [bx, by]: Pair, bend: number) {
  const [dx, dy] = [bx - ax, by - ay]
  const far = Math.hypot(dx, dy)
  const [cx, cy] = [(ax + bx) / 2 - (dy / far) * bend, (ay + by) / 2 + (dx / far) * bend]
  const out = (x: number, y: number, by = R + 2) => { const d = Math.hypot(cx - x, cy - y); return [x + ((cx - x) / d) * by, y + ((cy - y) / d) * by] }
  const [[sx, sy], [ex, ey]] = [out(ax, ay), out(bx, by, R + 4)]
  const d = Math.hypot(ex - cx, ey - cy)
  const [ux, uy] = [(ex - cx) / d, (ey - cy) / d]
  return { line: `M${sx} ${sy}Q${cx} ${cy} ${ex - ux * 5} ${ey - uy * 5}`, tip: `M${ex} ${ey}L${ex - ux * 11 - uy * 5.5} ${ey - uy * 11 + ux * 5.5}L${ex - ux * 11 + uy * 5.5} ${ey - uy * 11 - ux * 5.5}Z` }
}
function loop([x, y]: Pair, n: number) {
  const [dx, dy] = n === 1 ? [0, -1] : [(x - W / 2) / Math.hypot(x - W / 2, y - H / 2), (y - H / 2) / Math.hypot(x - W / 2, y - H / 2)]
  const [px, py] = [-dy, dx]
  const p = (o: number, s: number) => `${x + dx * o + px * s} ${y + dy * o + py * s}`
  return { line: `M${p(R * 0.85, -9)}C${p(R + 26, -23)} ${p(R + 26, 23)} ${p(R + 5, 11)}`, tip: `M${p(R * 0.8, 8)}L${p(R + 9, 4.5)}L${p(R + 8, 15.5)}Z` }
}
export function Graph({ rel, names, tones = {}, picked, extra = [], label, onNode, onArrow, nodes = {} }: { rel: Rel; names: string[]; tones?: Tones; /** Drawn although they are not there. */ extra?: Pair[]; picked?: number | null; label: string; nodes?: Record<number, Tone>; onNode?: (i: number) => void; onArrow?: (a: number, b: number) => void }) {
  const n = rel.length
  const p = spots(n)
  const all: { a: number; b: number; ghost?: boolean }[] = [...rel.flatMap((r, a) => r.flatMap((x, b) => (x ? [{ a, b }] : []))), ...extra.filter(([a, b]) => !rel[a][b]).map(([a, b]) => ({ a, b, ghost: true }))]
  /** The drawing with room for the loops, and nothing more. */
  const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])]
  const wide = Math.max(250, Math.max(...xs) - Math.min(...xs) + 92)
  const [top, tall] = [Math.min(...ys) - 48, Math.max(...ys) - Math.min(...ys) + 96]
  const loud = (x: { a: number; b: number }) => (tones[`${x.a}>${x.b}`] && tones[`${x.a}>${x.b}`] !== 'dim' ? 1 : 0)
  return (
    <svg className="dz-graph" viewBox={`${(W - wide) / 2} ${top} ${wide} ${tall}`} role="group" aria-label={label}>
      {all.sort((x, y) => loud(x) - loud(y)).map(({ a, b, ghost }) => {
        const d = a === b ? loop(p[a], n) : arrow(p[a], p[b], rel[b][a] || extra.some(([x, y]) => x === b && y === a) ? 17 : 8)
        return <g key={`${a}>${b}`} className="dz-arrow" data-tone={ghost ? 'miss' : tones[`${a}>${b}`]} data-tap={!!onArrow || undefined} onClick={onArrow && (() => onArrow(a, b))}><path className="dz-hit" d={d.line} /><path d={d.line} /><path className="dz-tip" d={d.tip} /></g>
      })}
      {p.map(([x, y], i) => (
        <g key={i} className="dz-node" data-tone={picked === i ? 'pick' : nodes[i]} transform={`translate(${x} ${y})`} role={onNode ? 'button' : 'img'} tabIndex={onNode ? 0 : undefined} aria-label={names[i]} aria-pressed={onNode ? picked === i : undefined} onClick={onNode && (() => onNode(i))} onKeyDown={onNode && ((e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNode(i) } })}>
          <circle className="dz-touch" r={24} /><circle r={R} /><text>{names[i]}</text>
        </g>
      ))}
    </svg>
  )
}
/** Rows are where an arrow starts, columns where it ends. */
export function Square({ rel, names, cols = names, tones = {}, extra = [], cross, onCell, order }: { rel: Rel; names: string[]; cols?: string[]; tones?: Tones; extra?: Pair[]; /** Row and column that are being used. */ cross?: number; onCell?: (a: number, b: number) => void; /** In which order the elements stand. */ order?: number[] }) {
  const [rows, columns] = [order ?? names.map((_, i) => i), order ?? cols.map((_, i) => i)]
  return (
    <div className="dz-square" role="group" aria-label="The relation as a square. Rows are first places, columns second places." style={{ gridTemplateColumns: `22px repeat(${columns.length}, minmax(0, 34px))` }}>
      <i />{columns.map((b) => <i key={b} data-cross={cross === b || undefined}>{cols[b]}</i>)}
      {rows.map((a) => [<i key={`r${a}`} data-cross={cross === a || undefined}>{names[a]}</i>, ...columns.map((b) => {
        const t = extra.some(([x, y]) => x === a && y === b) && !rel[a][b] ? 'miss' : tones[`${a}>${b}`]
        const p = { 'data-on': rel[a][b] || undefined, 'data-tone': t, 'data-cross': cross === a || cross === b || undefined }
        return onCell ? <button key={`${a}>${b}`} type="button" {...p} aria-pressed={rel[a][b]} aria-label={`${rel[a][b] ? '1' : '0'}: ${names[a]} to ${cols[b]}`} onClick={() => onCell(a, b)}>{rel[a][b] ? 1 : 0}</button> : <b key={`${a}>${b}`} {...p}>{rel[a][b] ? 1 : 0}</b>
      })])}
    </div>
  )
}
