/*
  The live side of OnChip (beyond/kit): the same chip as a 3D thing that can be turned and zoomed. The names, numbers and
  tokens are words on the page, set every picture to the place that the camera gives them, so they stay sharp and upright.
*/
import { useCallback, useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import { Vector3, type Group, type PerspectiveCamera } from 'three'
import { Minus, Plus, RotateCcw } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { model } from '../../../three/models.ts'
import { Stage3D, draws3D, light3D } from '../../../three/Stage3D.tsx'
import type { ChipProps } from '../../beyond/kit/OnChip.tsx'
import { SCENES, type Field, type Scene, type SceneId } from '../../beyond/kit/scenes.ts'
import { Die } from './Die.ts'
import { eyeOf, guestOf, onPart, seats, under, type P } from './places.ts'
import './chip.css'

const GROUND: [number, number, number][] = [[10, 11, 14], [20, 22, 28], [38, 42, 51], [24, 27, 34]]
const STOP: Partial<Record<SceneId, string>> = { core: 'live/core', chip: 'live/chip', whole: 'live/chip', board: 'live/board', package: 'live/package' }
const FILE = (id: SceneId) => `${import.meta.env?.BASE_URL ?? '/'}coa/${STOP[id] ?? `parts/${id}`}.glb`
export const TONES = { now: '#7cc4ff', wait: '#ffc966', done: '#8fe0b4', bad: '#ff9d94' }

/** Boards fill their picture as they are; a plate of silicon needs more room round it. */
const ROOMS: Partial<Record<SceneId, number>> = { board: 0.92, package: 0.95, bay: 0.98, sockets: 1.02 }
const viewOf = (id: SceneId) => eyeOf(SCENES[id].cam, (SCENES[id] as Scene).near, ROOMS[id])

/** Where every word stands, before the parts move: worked out once for each change of the figure. */
interface Word { key: string; at: P; on: string | null }

function Look({ id, act, still, onTurned }: { id: SceneId; act: { n: number; by: number }; still: boolean; onTurned: (yes: boolean) => void }) {
  const { gl, size } = useThree()
  const [controls, setControls] = useState<CameraControls | null>(null)
  const { at, eye } = viewOf(id)
  const far = new Vector3(...eye).distanceTo(new Vector3(...at))
  const back = Math.max(1, 4 / 3 / (size.width / size.height))
  const key = [...at, ...eye, back].map((n) => n.toFixed(3)).join()
  useEffect(() => {
    void controls?.setLookAt(...(at.map((v, k) => v + (eye[k] - v) * back) as P), ...at, false)
    onTurned(false)
  }, [controls, key]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!controls || !act.n) return
    if (act.by) { void controls.dollyTo(Math.min(far * 1.3, Math.max(far * 0.22, controls.distance * act.by)), !still); onTurned(true) }
    else { void controls.setLookAt(...(at.map((v, k) => v + (eye[k] - v) * back) as P), ...at, !still); onTurned(false) }
  }, [act]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!controls) return
    const el = gl.domElement
    // The bare wheel and a finger up or down scroll the page, as everywhere else in a lesson.
    const wheel = (e: WheelEvent) => { controls.mouseButtons.wheel = e.ctrlKey || e.metaKey ? 8 : 0 }
    const start = () => onTurned(true)
    el.style.touchAction = 'pan-y'
    el.addEventListener('wheel', wheel, { capture: true, passive: true })
    controls.addEventListener('control', start)
    return () => { el.removeEventListener('wheel', wheel, { capture: true }); controls.removeEventListener('control', start) }
  }, [controls, gl, onTurned])
  return <CameraControls ref={setControls} makeDefault minDistance={far * 0.2} maxDistance={far * 1.5} minPolarAngle={0.05} maxPolarAngle={1.42} smoothTime={still ? 0 : 0.3} draggingSmoothTime={still ? 0 : 0.08} />
}

interface InnerProps { scene: Scene; file: Group; guest?: Group; onDie: (d: Die | null) => void; onFrame: (d: Die, camera: PerspectiveCamera, w: number, h: number, dist: number) => void; onTap?: (id: string) => void }
function Inner({ scene, file, guest, onDie, onFrame, onTap }: InnerProps) {
  const { scene: world, invalidate } = useThree()
  const [die, setDie] = useState<Die | null>(null)
  useEffect(() => {
    const d = new Die(world, scene, file, light3D(), guest && { ...guestOf('board'), file: guest })
    d.wake = () => invalidate()
    setDie(d)
    onDie(d)
    invalidate()
    return () => { onDie(null); d.dispose() }
  }, [world, scene, file, guest, invalidate, onDie])
  useFrame(({ camera, size, controls }, dt) => {
    if (!die) return
    const dist = (controls as unknown as CameraControls | null)?.distance ?? 16
    if (die.frame(Math.min(dt, 0.05), dist)) invalidate()
    onFrame(die, camera as PerspectiveCamera, size.width, size.height, dist)
  })
  const tap = (e: { delta: number; stopPropagation: () => void; object: { userData: { part?: string } } }) => {
    const id = e.object.userData.part
    if (e.delta < 6 && id) { e.stopPropagation(); onTap?.(id) }
  }
  return die && <primitive object={die.root} dispose={null} onClick={onTap && tap} />
}

export default function LiveChip({ flat, ...props }: ChipProps & { /** The picture, until the model is there and where there is no 3D. */ flat: React.ReactNode }) {
  const { scene: id, names, pins = {}, lit = [], warm = [], dark = [], tokens = [], marks = {}, out = [], alt, onTap } = props
  const scene: Scene = SCENES[id]
  const root = useRef<HTMLDivElement>(null)
  const { on } = useInView(root)
  const [broken, setBroken] = useState(() => !draws3D())
  const [load, setLoad] = useState(false)
  const [file, setFile] = useState<{ id: SceneId; g: Group; guest?: Group } | null>(null)
  const [die, setDie] = useState<Die | null>(null)
  const [turned, setTurned] = useState(false)
  const [act, setAct] = useState({ n: 0, by: 0 })
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const still = quiet || reduced
  useEffect(() => { if (on) setLoad(true) }, [on])
  useEffect(() => {
    if (!load || broken) return
    let gone = false
    Promise.all([model(FILE(id)), id === 'board' ? model(FILE('package')) : undefined]).then(([g, guest]) => { if (!gone) setFile({ id, g, guest }) }, () => { if (!gone) setBroken(true) })
    return () => { gone = true }
  }, [load, broken, id])

  const field = (q: string): Field => scene.parts.find((p) => p.id === q)!
  const words: Word[] = [
    ...Object.keys(names).map((q): Word => { const p = field(q); return { key: `n ${q}`, on: q, at: onPart(scene, p, ...(pins[q] ?? [0, p.d < 1.4 ? 0 : -0.72])) } }),
    ...Object.keys(marks).map((q): Word => ({ key: `m ${q}`, on: q, at: onPart(scene, field(q)) })),
  ]
  const count = new Map<string, number>()
  for (const t of tokens) if (t.on) count.set(t.on, (count.get(t.on) ?? 0) + 1)
  const taken = new Map<string, number>()
  const flying = tokens.map((t) => {
    let to: P = under(scene.cam, ...(t.off ?? [50, 50]))
    if (t.on) {
      const i = taken.get(t.on) ?? 0
      taken.set(t.on, i + 1)
      to = onPart(scene, field(t.on), ...seats(field(t.on), count.get(t.on)!)[i])
      to[1] += scene.parts[0].h === undefined ? 0.42 : 0.2
    }
    return { id: t.id, on: !!t.on, to, tone: t.tone ? TONES[t.tone] : '#f6f7f8' }
  })
  const told = [lit, warm, dark, out].map((l) => l.join()).join('|')
  const flight = flying.map((t) => `${t.id}${t.on}${t.to.map((n) => n.toFixed(2))}${t.tone}`).join()
  useEffect(() => { if (die) { die.still = still; die.show(lit, warm, dark, out) } }, [die, still, told]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (die) { die.still = still; die.tokens(flying) } }, [die, still, flight]) // eslint-disable-line react-hooks/exhaustive-deps
  // A changed word is set in the next picture.
  useEffect(() => { die?.wake() })

  const els = useRef(new Map<string, HTMLElement>())
  const keep = (key: string) => (el: HTMLElement | null) => { if (el) els.current.set(key, el); else els.current.delete(key) }
  const said = useRef(words)
  said.current = words
  const box = useRef<HTMLDivElement>(null)
  const whole = useRef(16)
  const view = viewOf(id)
  whole.current = new Vector3(...view.eye).distanceTo(new Vector3(...view.at))
  const onFrame = useCallback((d: Die, camera: PerspectiveCamera, w: number, h: number, dist: number) => {
    const v = new Vector3()
    const kept: [x: number, y: number, half: number][] = []
    for (const q of said.current) {
      const el = els.current.get(q.key)
      if (!el) continue
      const [y, z] = q.on ? d.lift(q.on) : [0, 0]
      const at = Die.seen(v.set(q.at[0], q.at[1] + y, q.at[2] + z), camera, w, h)
      el.style.opacity = at ? '1' : '0'
      if (!at) continue
      const half = q.key[0] === 'n' ? el.offsetWidth / 2 + 4 : 0
      const x = Math.min(w - half, Math.max(half, at[0]))
      if (half) {
        // Seen from low down, names would lie on each other.
        if (kept.some((r) => Math.abs(r[0] - x) < r[2] + half - 10 && Math.abs(r[1] - at[1]) < 15)) { el.style.opacity = '0'; continue }
        kept.push([x, at[1], half])
      }
      el.style.transform = `translate(${x.toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -50%)`
    }
    for (const m of d.movers.values()) {
      const el = els.current.get(`t ${m.id}`)
      if (!el) continue
      const at = Die.seen(m.at, camera, w, h)
      el.style.opacity = at ? m.seen.toFixed(2) : '0'
      if (at) el.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -50%)`
    }
    box.current?.style.setProperty('--near', Math.min(2.4, Math.max(0.75, whole.current / dist)).toFixed(2))
  }, [])

  if (broken) return flat
  const ready = !!die && file?.id === id
  const zoom = (by: number) => setAct({ n: act.n + 1, by })
  return (
    <div className="lx-live" data-zoom-skip ref={root}>
      {load && (
        <div className="lx-3d" ref={box} data-tap={onTap && ''}>
          <Stage3D label={alt} active={on} ground={GROUND} glow={0.55} fallback={<Gone onShow={() => setBroken(true)} />}>
            {file?.id === id && <Inner key={id} scene={scene} file={file.g} guest={file.guest} onDie={setDie} onFrame={onFrame} onTap={onTap} />}
            <Look id={id} act={act} still={still} onTurned={setTurned} />
          </Stage3D>
          {ready && <>
            {Object.entries(marks).map(([q, text]) => <span key={`m ${q}`} ref={keep(`m ${q}`)} className="lx-mark" aria-hidden="true">{text}</span>)}
            {Object.entries(names).map(([q, label]) => <span key={`n ${q}`} ref={keep(`n ${q}`)} className="lx-name" aria-hidden="true">{label}</span>)}
            {tokens.map((t) => <span key={`t ${t.id}`} ref={keep(`t ${t.id}`)} className="lx-token" style={t.tone && { backgroundColor: TONES[t.tone] }} aria-hidden="true">{t.name}</span>)}
          </>}
          {ready && (
            <div className="lx-eye">
              {turned && <button type="button" aria-label="Reset view" onClick={() => zoom(0)}><RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" /></button>}
              <button type="button" aria-label="Zoom out" onClick={() => zoom(1.35)}><Minus size={16} strokeWidth={1.75} aria-hidden="true" /></button>
              <button type="button" aria-label="Zoom in" onClick={() => zoom(0.72)}><Plus size={16} strokeWidth={1.75} aria-hidden="true" /></button>
            </div>
          )}
        </div>
      )}
      {!ready && <div className="lx-before">{flat}</div>}
    </div>
  )
}

function Gone({ onShow }: { onShow: () => void }) {
  useEffect(onShow, [onShow])
  return null
}
