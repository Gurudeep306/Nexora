/*
  The stage of a machine that works in the reader's hands (Works.ts): its picture until the model is there and where
  there is no 3D, the camera, and the words, which are page text that follows the camera. The lab owns the state and
  the text; it gets the machine by `onReady` and tells it what to do.
*/
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { CameraControls } from '@react-three/drei'
import { Group, Vector3, type Camera, type Scene } from 'three'
import { Minus, Plus, RotateCcw } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { model } from '../../../three/models.ts'
import { Stage3D, draws3D, light3D } from '../../../three/Stage3D.tsx'
import { Look, type LookProps } from '../Look.tsx'
import type { Works } from './Works.ts'
import './works.css'

const GROUND: [number, number, number][] = [[10, 11, 14], [20, 22, 28], [38, 42, 51], [24, 27, 34]]

export interface Word {
  /** What Works.spot knows it by. */
  key: string
  text: ReactNode
  /** Makes it a button with this name. */
  tap?: { label: string; run: () => void }
  tone?: 'lit' | 'one' | 'zero'
}
interface Props<W extends Works> extends Pick<LookProps, 'at' | 'eye' | 'wide'> {
  /** The model in public/coa; a machine that is built in code has none. */
  file?: string
  alt: string
  make: (world: Scene, file: Group, small: boolean) => W
  onReady: (machine: W | null) => void
  /** `which` is the number of one among many of the same part. */
  onTap?: (part: string, which?: number) => void
  words: Word[]
  /** What stands there without 3D. */
  flat: ReactNode
  tools?: ReactNode
}

function Inside<W extends Works>({ file, make, onReady, onTap, onFrame }: Pick<Props<W>, 'make' | 'onReady' | 'onTap'> & { file: Group; onFrame: (w: W, camera: Camera, width: number, height: number) => void }) {
  const { scene, invalidate } = useThree()
  const [machine, setMachine] = useState<W | null>(null)
  const maker = useRef(make)
  useEffect(() => {
    const w = maker.current(scene, file, light3D())
    w.wake = () => invalidate()
    setMachine(w)
    onReady(w)
    invalidate()
    return () => { onReady(null); w.dispose() }
  }, [scene, file, invalidate, onReady])
  useFrame(({ camera, size, controls }, dt) => {
    if (!machine) return
    if (machine.frame(Math.min(dt, 0.05), (controls as unknown as CameraControls | null)?.distance ?? 16)) invalidate()
    onFrame(machine, camera, size.width, size.height)
  })
  const tap = (e: { delta: number; instanceId?: number; stopPropagation: () => void; object: { userData: { part?: string } } }) => {
    const id = e.object.userData.part
    if (e.delta < 6 && id) { e.stopPropagation(); onTap?.(id, e.instanceId) }
  }
  return machine && <primitive object={machine.root} dispose={null} onClick={tap} />
}

export function LiveWorks<W extends Works>({ file, alt, make, onReady, onTap, words, flat, tools, wide, at, eye }: Props<W>) {
  const root = useRef<HTMLDivElement>(null)
  const { on } = useInView(root)
  const [broken, setBroken] = useState(() => !draws3D())
  const [load, setLoad] = useState(false)
  const [group, setGroup] = useState<Group | null>(null)
  const [machine, setMachine] = useState<W | null>(null)
  const [turned, setTurned] = useState(false)
  const [act, setAct] = useState({ n: 0, by: 0 })
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const still = quiet || reduced
  useEffect(() => { if (on) setLoad(true) }, [on])
  useEffect(() => {
    if (!load || broken) return
    let gone = false
    const file3d = file ? model(`${import.meta.env?.BASE_URL ?? '/'}coa/${file}.glb`) : Promise.resolve(new Group())
    file3d.then((g) => { if (!gone) setGroup(g) }, () => { if (!gone) setBroken(true) })
    return () => { gone = true }
  }, [load, broken, file])
  const ready = useCallback((w: W | null) => { setMachine(w); onReady(w) }, [onReady])
  useEffect(() => { if (machine) { machine.still = still; machine.wake() } }, [machine, still])
  // Changed words are set in the next picture.
  useEffect(() => { machine?.wake() })

  const els = useRef(new Map<string, HTMLElement>())
  const keep = (key: string) => (el: HTMLElement | null) => { if (el) els.current.set(key, el); else els.current.delete(key) }
  const onFrame = useCallback((w: W, camera: Camera, width: number, height: number) => {
    const v = new Vector3()
    const kept: [x: number, y: number, half: number][] = []
    for (const [key, el] of els.current) {
      const p = w.spot(key, v)?.project(camera)
      const seen = p && p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02
      el.style.visibility = seen ? 'visible' : 'hidden'
      if (!seen) continue
      const half = el.offsetWidth / 2 + 3
      const x = Math.min(width - half, Math.max(half, ((p.x + 1) / 2) * width))
      const y = ((1 - p.y) / 2) * height
      // A word that finds no room is left out; a button stays.
      if (el.tagName === 'SPAN' && kept.some((k) => Math.abs(k[0] - x) < k[2] + half - 4 && Math.abs(k[1] - y) < 20)) { el.style.visibility = 'hidden'; continue }
      kept.push([x, y, half])
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
    }
  }, [])

  if (broken) return flat
  const zoom = (by: number) => setAct({ n: act.n + 1, by })
  return (
    <div className="wk" data-zoom-skip="" ref={root}>
      {load && (
        <Stage3D label={alt} active={on} ground={GROUND} glow={0.4} fallback={<Gone onShow={() => setBroken(true)} />}>
          {group && <Inside file={group} make={make} onReady={ready} onTap={onTap} onFrame={onFrame} />}
          <Look at={at} eye={eye} wide={wide} act={act} still={still} onTurned={setTurned} />
        </Stage3D>
      )}
      {!machine && <div className="wk-before">{flat}</div>}
      {machine && <>
        {words.map((w) => w.tap
          ? <button key={w.key} ref={keep(w.key)} type="button" className="wk-word" data-tone={w.tone} aria-label={w.tap.label} onClick={w.tap.run}>{w.text}</button>
          : <span key={w.key} ref={keep(w.key)} className="wk-word" data-tone={w.tone} aria-hidden="true">{w.text}</span>)}
        {tools && <div className="wk-tools">{tools}</div>}
        <div className="wk-eye">
          {turned && <button type="button" aria-label="Reset view" onClick={() => zoom(0)}><RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" /></button>}
          <button type="button" aria-label="Zoom out" onClick={() => zoom(1.35)}><Minus size={16} strokeWidth={1.75} aria-hidden="true" /></button>
          <button type="button" aria-label="Zoom in" onClick={() => zoom(0.72)}><Plus size={16} strokeWidth={1.75} aria-hidden="true" /></button>
        </div>
      </>}
    </div>
  )
}

function Gone({ onShow }: { onShow: () => void }) {
  useEffect(onShow, [onShow])
  return null
}
