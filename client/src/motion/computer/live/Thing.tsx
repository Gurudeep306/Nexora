/*
  A real thing in live 3D (docs/ui/live-3d.md): turn it, come nearer, pull it apart, tap a part, and watch what happens
  inside it step by step. What it shows is data (things.ts). Where there is no 3D, the picture with its points stands in.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import { Vector3, type Group, type PerspectiveCamera } from 'three'
import { ChevronLeft, ChevronRight, Layers, Pause, Play, RotateCcw } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../figurePrefs.ts'
import { useInView } from '../../inView.ts'
import { usePrefersReduced } from '../../MotionStage.tsx'
import { model } from '../../three/models.ts'
import { Stage3D, draws3D } from '../../three/Stage3D.tsx'
import { useSteps } from '../beyond/kit/useSteps.ts'
import { PhotoParts } from '../beyond/photo/PhotoParts.tsx'
import { Bench, type Spot } from './Bench.ts'
import { isOf, partsOf, THINGS, type Step, type Thing, type ThingId } from './things.ts'
import './thing.css'

const RAD = Math.PI / 180
const GROUND: [number, number, number][] = [[10, 11, 14], [20, 22, 28], [38, 42, 51], [24, 27, 34]]

function Eye({ thing, bench, near, apart, reset, still, onTurned }: { thing: Thing; bench: Bench; near: Step['near'] | null; apart: boolean; reset: number; still: boolean; onTurned: (yes: boolean) => void }) {
  const { gl, size } = useThree()
  const [controls, setControls] = useState<CameraControls | null>(null)
  const { at, far, turn, tip, swing, wide = 1.36 } = thing.view
  // A narrow window sees less to the sides, so the eye steps back.
  const back = Math.max(1, wide / (size.width / size.height))
  const held = useRef(false)
  const first = useRef(true)
  useEffect(() => { held.current = false; onTurned(false) }, [reset, thing, onTurned])
  useEffect(() => {
    if (!controls) return
    const glide = !first.current && !still
    first.current = false
    const box = typeof near === 'string' ? bench.boxOf(near) : null
    const centre = box ? box.getCenter(new Vector3()) : new Vector3(...(near ? (near as Exclude<Step['near'], string | undefined>)[0] : at))
    const dist = box ? Math.min(far * 0.85, Math.max(box.getSize(new Vector3()).length() * 1.75, far * 0.3)) * back : (Array.isArray(near) ? near[1] : apart ? far * 1.16 : far) * back
    if (held.current) {
      // The reader has chosen the side to look from; only the place and the distance follow the step.
      void controls.moveTo(centre.x, centre.y, centre.z, glide)
      void controls.dollyTo(dist, glide)
      return
    }
    const [a, e] = [turn * RAD, tip * RAD]
    void controls.setLookAt(centre.x + dist * Math.sin(a) * Math.cos(e), centre.y + dist * Math.sin(e), centre.z + dist * Math.cos(a) * Math.cos(e), centre.x, centre.y, centre.z, glide)
  }, [controls, bench, near, apart, back, still, reset, far, turn, tip]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!controls) return
    const el = gl.domElement
    // The bare wheel and a finger up or down scroll the page, as everywhere else in a lesson.
    const wheel = (e: WheelEvent) => { controls.mouseButtons.wheel = e.ctrlKey || e.metaKey ? 8 : 0 }
    const start = () => { held.current = true; onTurned(true) }
    el.style.touchAction = 'pan-y'
    el.addEventListener('wheel', wheel, { capture: true, passive: true })
    controls.addEventListener('controlstart', start)
    return () => { el.removeEventListener('wheel', wheel, { capture: true }); controls.removeEventListener('controlstart', start) }
  }, [controls, gl, onTurned])
  return (
    <CameraControls
      ref={setControls} makeDefault minDistance={far * 0.12} maxDistance={far * 1.7} minPolarAngle={0.12} maxPolarAngle={thing.table === false ? 1.75 : 1.5}
      minAzimuthAngle={swing ? turn * RAD - swing : -Infinity} maxAzimuthAngle={swing ? turn * RAD + swing : Infinity} smoothTime={still ? 0 : 0.42} draggingSmoothTime={still ? 0 : 0.08}
    />
  )
}

interface SceneProps { thing: Thing; file: Group; onBench: (b: Bench | null) => void; onPick: (piece: string) => void; onSpots: (s: Spot[]) => void; ids: string[] }
function Scene({ thing, file, onBench, onPick, onSpots, ids, children }: SceneProps & { children: React.ReactNode }) {
  const { scene, invalidate } = useThree()
  const [bench, setBench] = useState<Bench | null>(null)
  useEffect(() => {
    const b = new Bench(scene, thing, file)
    b.wake = () => invalidate()
    setBench(b)
    onBench(b)
    invalidate()
    return () => { onBench(null); b.dispose() }
  }, [scene, thing, file, invalidate, onBench])
  useFrame(({ camera, size, controls }, dt) => {
    if (!bench) return
    if (bench.frame(Math.min(dt, 0.05), controls ? (controls as unknown as CameraControls).distance : undefined)) invalidate()
    onSpots(bench.spots(ids, camera as PerspectiveCamera, size.width, size.height))
  })
  return <>{bench && <primitive object={bench.root} dispose={null} onClick={(e: { delta: number; stopPropagation: () => void; object: Group }) => { if (e.delta < 6) { e.stopPropagation(); onPick(Bench.pieceOf(e.object)) } }} />}{children}</>
}

/** Names that find room, the chosen one and the working ones first. */
function roomy(spots: Spot[], wide: (id: string) => number, first: (id: string) => number, width: number) {
  const kept: (Spot & { w: number })[] = []
  for (const s of [...spots].sort((a, b) => first(b.id) - first(a.id) || b.y - a.y)) {
    const w = wide(s.id)
    const x = Math.min(width - w / 2 - 6, Math.max(w / 2 + 6, s.x))
    const y = Math.max(34, s.y)
    if (kept.every((k) => Math.abs(k.x - x) > (k.w + w) / 2 + 4 || Math.abs(k.y - y) > 30)) kept.push({ id: s.id, x, y, w })
  }
  return kept
}

/** The model, fetched when the thing first comes on screen. `flat`: there is no 3D here. */
function useFile(thing: Thing, on: boolean) {
  const [flat, setFlat] = useState(() => !draws3D())
  const [file, setFile] = useState<Group | null>(null)
  const [load, setLoad] = useState(false)
  useEffect(() => { if (on) setLoad(true) }, [on])
  useEffect(() => {
    if (!load || flat) return
    let gone = false
    model(`${import.meta.env?.BASE_URL ?? '/'}coa/parts/${thing.file}.glb`).then((g) => { if (!gone) setFile(g) }, () => { if (!gone) setFlat(true) })
    return () => { gone = true }
  }, [load, flat, thing])
  return { load, file, flat, setFlat }
}

const REST: Step = { says: '', lit: [] }
const nothing = () => {}
/** Only the thing itself, to turn and pull apart: for a lab that shows it beside something else. Give it `key={id}`. */
export function ThingStage({ id, apart = false }: { id: ThingId; apart?: boolean }) {
  const thing = THINGS[id]
  const root = useRef<HTMLDivElement>(null)
  const { on } = useInView(root)
  const { load, file, flat, setFlat } = useFile(thing, on)
  const [bench, setBench] = useState<Bench | null>(null)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const still = quiet || reduced
  useEffect(() => { if (bench) { bench.still = still; bench.show(REST, apart, null) } }, [bench, apart, still])
  const picture = <img src={thing.photo.src} width={1440} height={1080} alt={thing.photo.alt} />
  if (flat) return <div className="th-alone" ref={root}>{picture}</div>
  return (
    <div className="th-alone" data-zoom-skip="" data-live={bench ? '' : undefined} ref={root}>
      {load && (
        <Stage3D label={thing.photo.alt} active={on} ground={GROUND} glow={0.6} fallback={<Flat onShow={() => setFlat(true)} />}>
          {file && (
            <Scene thing={thing} file={file} onBench={setBench} onPick={nothing} onSpots={nothing} ids={NONE}>
              {bench && <Eye thing={thing} bench={bench} near={null} apart={apart} reset={0} still={still} onTurned={nothing} />}
            </Scene>
          )}
        </Stage3D>
      )}
      {!bench && picture}
    </div>
  )
}
const NONE: string[] = []

export function ThingView({ id }: { id: ThingId }) {
  const thing = THINGS[id]
  const parts = useMemo(() => partsOf(thing), [thing])
  const ids = useMemo(() => parts.map((p) => p.id), [parts])
  const root = useRef<HTMLElement>(null)
  const { on } = useInView(root)
  const { load, file, flat, setFlat } = useFile(thing, on)
  const [bench, setBench] = useState<Bench | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [apart, setApart] = useState(false)
  const [turned, setTurned] = useState(false)
  const [reset, setReset] = useState(0)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const still = quiet || reduced

  const last = thing.steps.length - 1
  // Before the model is there nothing runs, or the first steps would pass unseen.
  const wait = useRef<HTMLElement>(null)
  const [at0, setAt0] = useState(0)
  const steps = useSteps(bench ? root : wait, last, 2400 + thing.steps[Math.min(last, at0)].says.length * 48)
  useEffect(() => setAt0(steps.at), [steps.at])
  const step = thing.steps[steps.at]
  const own = steps.own
  const pick = useCallback((piece: string) => {
    const p = ids.find((q) => isOf(piece, q)) ?? null
    setPicked((old) => (old === p ? null : p))
    own()
  }, [ids, own])
  const running = steps.playing && !picked && !apart
  useEffect(() => { if (bench) { bench.still = still; bench.show(step, apart, picked) } }, [bench, step, apart, picked, still])
  // While a part is looked at, the steps wait.
  const { playing, toggle } = steps
  useEffect(() => { if ((picked || apart) && playing) toggle() }, [picked, apart, playing, toggle])
  const go = (to: number) => { setPicked(null); setApart(false); steps.go(to) }
  const near = apart ? null : picked ?? step.near ?? null

  const names = useRef(new Map<string, HTMLSpanElement>())
  const stage = useRef<HTMLDivElement>(null)
  const lit = step.lit
  const onSpots = useCallback((spots: Spot[]) => {
    const kept = new Map(roomy(spots, (q) => names.current.get(q)?.offsetWidth ?? 80, (q) => (q === picked ? 2 : 0) + (lit?.some((l) => isOf(l, q)) ? 1 : 0), stage.current?.clientWidth ?? 0).map((k) => [k.id, k]))
    for (const [q, el] of names.current) {
      const k = kept.get(q)
      el.style.opacity = k && (!picked || q === picked) ? '1' : '0'
      if (k) el.style.transform = `translate(${k.x.toFixed(1)}px, ${k.y.toFixed(1)}px) translate(-50%, -115%)`
    }
  }, [picked, lit])
  useEffect(() => { bench?.wake() }, [bench, onSpots])

  if (flat) return <PhotoParts photo={thing.photo} />
  const part = parts.find((p) => p.id === picked)
  return (
    <section className="th" data-zoom-skip="" ref={root} aria-label={thing.photo.title}>
      <div className="th-stage" ref={stage}>
        {load && (
          <Stage3D label={thing.photo.alt} active={on} ground={GROUND} glow={0.6} fallback={<Flat onShow={() => setFlat(true)} />}>
            {file && (
              <Scene thing={thing} file={file} onBench={setBench} onPick={pick} onSpots={onSpots} ids={ids}>
                {bench && <Eye thing={thing} bench={bench} near={near} apart={apart} reset={reset} still={still} onTurned={setTurned} />}
              </Scene>
            )}
          </Stage3D>
        )}
        {parts.map((p) => <span key={p.id} ref={(el) => { if (el) names.current.set(p.id, el); else names.current.delete(p.id) }} className="th-name" aria-hidden="true" data-on={p.id === picked || undefined} data-lit={(!picked && !apart && step.lit?.some((l) => isOf(l, p.id))) || undefined} style={{ opacity: 0 }}>{p.name}</span>)}
        {!bench && <p className="th-load" role="status">Bringing it onto the bench</p>}
        <div className="th-tools">
          {thing.apart && <button type="button" className="th-btn" aria-pressed={apart} onClick={() => { setApart(!apart); setPicked(null); own() }}><Layers size={16} strokeWidth={1.75} aria-hidden="true" />{apart ? 'Put together' : 'Pull apart'}</button>}
          {(turned || picked) && <button type="button" className="th-btn" onClick={() => { setPicked(null); setReset(reset + 1) }}><RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />Reset view</button>}
        </div>
      </div>
      <div className="th-bar">
        <button type="button" className="th-icon" aria-label="One step back" disabled={steps.at === 0} onClick={() => go(steps.at - 1)}><ChevronLeft size={18} strokeWidth={1.75} /></button>
        <button type="button" className="th-icon" data-first="" aria-label={running ? 'Pause' : 'Play'} onClick={() => { setPicked(null); setApart(false); steps.toggle() }}>{running ? <Pause size={18} strokeWidth={1.75} /> : <Play size={18} strokeWidth={1.75} />}</button>
        <button type="button" className="th-icon" aria-label="One step on" disabled={steps.at === last} onClick={() => go(steps.at + 1)}><ChevronRight size={18} strokeWidth={1.75} /></button>
        <p className="th-work"><b>{thing.work}</b><span>Step {steps.at + 1} of {thing.steps.length}</span></p>
        <span className="th-ticks" aria-hidden="true">{thing.steps.map((s, i) => <i key={s.says} data-done={i <= steps.at || undefined} />)}</span>
      </div>
      <p className="th-says" aria-live={running ? 'off' : 'polite'}>{part ? <><b>{part.name.replace(/^\d /, '')}.</b> {part.says}</> : apart ? 'Everything apart. Tap a part to read what it is for.' : step.says}</p>
      <div className="th-parts" role="group" aria-label="Parts">
        {parts.map((p) => <button key={p.id} type="button" aria-pressed={p.id === picked} onClick={() => pick(p.id)}>{p.name}</button>)}
      </div>
      <p className="th-hint">{thing.says ?? thing.photo.says}</p>
    </section>
  )
}

function Flat({ onShow }: { onShow: () => void }) {
  useEffect(onShow, [onShow])
  return null
}

export const Relay = () => <ThingView id="relay" />
export const Switches = () => <ThingView id="switches" />
export const Card = () => <ThingView id="card" />
export const Tower = () => <ThingView id="tower" />
export const Nand = () => <ThingView id="nand" />
export const Module = () => <ThingView id="module" />
export const Sand = () => <ThingView id="sand" />
export const Euv = () => <ThingView id="euv" />
export const Chiplets = () => <ThingView id="chiplets" />
