/*
  A stop of the zoom as a stage: the rendered picture of the chip or of one core, with parts that light up, names on
  them, and round tokens that travel from part to part. Places come from the camera of the zoom, so they fit the picture.
*/
import type { CSSProperties } from 'react'
import { outline, point, REST, seen } from '../zoom/camera.ts'
import { STOPS } from '../zoom/stops.ts'
import './kit.css'

const RATIO = 4 / 3
/** From half heights of the picture to percent of the stage. */
const pct = ([x, y]: [number, number]): [number, number] => [50 + (x / RATIO) * 50, 50 + y * 50]

export interface Token { id: string; name: string; /** The part it is on; none: it is not on the chip. */ on: string | null; tone?: 'now' | 'wait' | 'done' | 'bad'; /** Which corner it leaves to or comes from. */ off?: [number, number] }

const stopOf = (id: string) => STOPS.findIndex((s) => s.id === id)
const partOf = (stop: number, id: string) => STOPS[stop].parts.find((p) => p.id === id)!

/** A place on a part, u and v from −1 to 1 across it. */
function place(stop: number, id: string, u = 0, v = 0): [number, number] {
  const p = partOf(stop, id)
  const s = seen(REST[stop], point(stop, p, p.x + (u * p.w) / 2, p.y + p.h, p.z + (v * p.d) / 2))
  return pct([s.x, s.y])
}
/** Tokens on one part stand in rows that fit its shape. */
function seats(stop: number, id: string, n: number): [number, number][] {
  const p = partOf(stop, id)
  const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * p.w) / p.d) + 0.3)))
  const rows = Math.ceil(n / cols)
  return Array.from({ length: n }, (_, i) => place(stop, id, cols === 1 ? 0 : (((i % cols) + 0.5) / cols) * 1.7 - 0.85, rows === 1 ? 0.12 : ((Math.floor(i / cols) + 0.5) / rows) * 1.6 - 0.7))
}

const COLOR = { now: '#7cc4ff', wait: '#ffc966', done: '#8fe0b4', bad: '#ff9d94' }

export function OnChip({ stop: name, names, lit = [], dark = [], tokens, alt, children }: { stop: 'core' | 'chip'; /** Part to the name shown on it. */ names: Record<string, string>; lit?: string[]; dark?: string[]; tokens: Token[]; alt: string; children?: React.ReactNode }) {
  const stop = stopOf(name)
  const taken = new Map<string, number>()
  const count = new Map<string, number>()
  for (const t of tokens) if (t.on) count.set(t.on, (count.get(t.on) ?? 0) + 1)
  const poly = (id: string) => outline(stop, partOf(stop, id), REST[stop], 0).map((q) => pct(q).join()).join(' ')
  return (
    <div className="lx-chip" data-zoom-skip>
      <div className="lx-scene" data-near={name === 'chip' || undefined}>
      <img src={`/coa/zoom/rest-${stop}.webp`} width={1440} height={1080} alt={alt} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {dark.map((id) => <polygon key={id} className="lx-dark" points={poly(id)} />)}
        {[...new Set(lit)].map((id) => <polygon key={id} className="lx-lit" points={poly(id)} />)}
      </svg>
      {Object.entries(names).map(([id, label]) => {
        const [x, y] = place(stop, id, 0, -0.72)
        return <span key={id} className="lx-name" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">{label}</span>
      })}
      {tokens.map((t) => {
        let [x, y] = t.off ?? [50, 50]
        if (t.on) {
          const i = taken.get(t.on) ?? 0
          taken.set(t.on, i + 1)
          ;[x, y] = seats(stop, t.on, count.get(t.on)!)[i]
        }
        const style: CSSProperties = { left: `${x}%`, top: `${y}%`, opacity: t.on ? 1 : 0, ...(t.tone ? { backgroundColor: COLOR[t.tone] } : {}) }
        return <span key={t.id} className="lx-token" style={style} aria-hidden="true">{t.name}</span>
      })}
      {children}
     </div>
    </div>
  )
}
