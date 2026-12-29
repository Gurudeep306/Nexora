/*
  A piece of silicon as a stage: parts light up, carry names, and round tokens travel from part to part. It is live 3D
  (../../live/chip); the picture of it stands there until the model has come, and where a device draws no 3D. Places come
  from the camera with which the picture was made (scenes.ts), so they fit both.
*/
import { lazy, Suspense, type CSSProperties } from 'react'
import { seen, type P3 } from '../zoom/camera.ts'
import { SCENES, type Field, type Scene, type SceneId } from './scenes.ts'
import './kit.css'

const RATIO = 4 / 3

export interface Token { id: string; name: string; /** The part it is on; none: it is not on the chip. */ on: string | null; tone?: 'now' | 'wait' | 'done' | 'bad'; /** Which corner it leaves to or comes from. */ off?: [number, number] }

const partOf = (scene: Scene, id: string) => scene.parts.find((p) => p.id === id)!

/** A place on a part in percent of the picture, u and v from −1 to 1 across the part. */
function place(scene: Scene, p: Field, u = 0, v = 0): [number, number] {
  const k = 10 / scene.plate[0]
  const at: P3 = [(p.x + (u * p.w) / 2) * k, -(p.z + (v * p.d) / 2) * k, (p.h ?? 0) * k]
  const s = seen(scene.cam, at)
  return [50 + (s.x / RATIO) * 50, 50 + s.y * 50]
}
/** A place of the scene in percent of its picture: x to the right, z towards the reader, h up. */
export const spot = (scene: SceneId, x: number, z: number, h = 0) => place(SCENES[scene], { id: '', x, z, h, w: 0, d: 0 })
const corners = (scene: Scene, id: string) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([u, v]) => place(scene, partOf(scene, id), u, v).join()).join(' ')
/** Tokens on one part stand in rows that fit its shape. */
function seats(scene: Scene, id: string, n: number): [number, number][] {
  const p = partOf(scene, id)
  const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * p.w) / p.d) + 0.3)))
  const rows = Math.ceil(n / cols)
  return Array.from({ length: n }, (_, i) => place(scene, p, cols === 1 ? 0 : (((i % cols) + 0.5) / cols) * 1.7 - 0.85, rows === 1 ? 0.12 : ((Math.floor(i / cols) + 0.5) / rows) * 1.6 - 0.7))
}

const COLOR = { now: '#7cc4ff', wait: '#ffc966', done: '#8fe0b4', bad: '#ff9d94' }

export interface ChipProps {
  scene: SceneId
  /** Part to the name shown on it. */
  names: Record<string, string>
  /** Where on its part a name stands, −1 to 1 across it; 1 and more is beyond the edge. */
  pins?: Record<string, [u: number, v: number]>
  lit?: string[]
  /** Lit in another colour: a second kind of work. */
  warm?: string[]
  dark?: string[]
  tokens?: Token[]
  /** Small words in the middle of a part: a number that it holds. */
  marks?: Record<string, string>
  alt: string
  /** Parts that can be tapped. */
  onTap?: (id: string) => void
  /** Parts pulled out of their case, by the start of their name. */
  out?: string[]
  /** What only the picture needs. */
  children?: React.ReactNode
}

const LiveChip = lazy(() => import('../../live/chip/LiveChip.tsx'))
export function OnChip(props: ChipProps) {
  const flat = <FlatChip {...props} />
  return <Suspense fallback={flat}><LiveChip {...props} flat={flat} /></Suspense>
}

function FlatChip({ scene: name, names, pins = {}, lit = [], warm = [], dark = [], tokens = [], marks = {}, alt, onTap, children }: ChipProps) {
  const scene: Scene = SCENES[name]
  const taken = new Map<string, number>()
  const count = new Map<string, number>()
  for (const t of tokens) if (t.on) count.set(t.on, (count.get(t.on) ?? 0) + 1)
  const near = scene.near
  return (
    <div className="lx-chip" data-zoom-skip>
      <div className="lx-scene" data-near={near && ''} style={near && { left: `${near[0]}%`, top: `${near[1]}%`, width: `${near[2]}%` }}>
      <img src={scene.src} width={1440} height={1080} alt={alt} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {dark.map((id) => <polygon key={id} className="lx-dark" points={corners(scene, id)} />)}
        {[...new Set(lit)].map((id) => <polygon key={id} className="lx-lit" points={corners(scene, id)} />)}
        {warm.map((id) => <polygon key={id} className="lx-lit" data-warm="" points={corners(scene, id)} />)}
        {onTap && scene.parts.map((p) => <polygon key={p.id} className="lx-tap" points={corners(scene, p.id)} onClick={() => onTap(p.id)} />)}
      </svg>
      {Object.entries(names).map(([id, label]) => {
        const [x, y] = place(scene, partOf(scene, id), ...(pins[id] ?? [0, partOf(scene, id).d < 1.4 ? 0 : -0.72]))
        return <span key={id} className="lx-name" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">{label}</span>
      })}
      {Object.entries(marks).map(([id, text]) => {
        const [x, y] = place(scene, partOf(scene, id))
        return <span key={id} className="lx-mark" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">{text}</span>
      })}
      {tokens.map((t) => {
        let [x, y] = t.off ?? [50, 50]
        if (t.on) {
          const i = taken.get(t.on) ?? 0
          taken.set(t.on, i + 1)
          ;[x, y] = seats(scene, t.on, count.get(t.on)!)[i]
        }
        const style: CSSProperties = { left: `${x}%`, top: `${y}%`, opacity: t.on ? 1 : 0, ...(t.tone ? { backgroundColor: COLOR[t.tone] } : {}) }
        return <span key={t.id} className="lx-token" style={style} aria-hidden="true">{t.name}</span>
      })}
      {children}
     </div>
    </div>
  )
}
