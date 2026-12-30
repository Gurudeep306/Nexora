/*
  Sets as open boxes of wood, one inside the other, with numbered discs in them. The figure says what is lit and which box
  is looked into; the camera flies there. Without WebGL the flat drawing stays.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RoundedBox, type CameraControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { LatheGeometry, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, Vector3 } from 'three'
import { Stage3D, Turntable } from '../../three/Stage3D.tsx'
import { grainy } from '../../three/surface.ts'
import type { BoxesProps, Lit } from '../BoxesFigure.tsx'
import { isSet, type Spot } from '../rules/boxes.ts'

const T = 0.075
const WOOD = ['#7a5433', '#c49a63', '#8a4f33', '#d8bd8a', '#6d5a45']
const GLOW: Record<Lit, string> = { good: '#f0a91e', bad: '#d8453d' }

function things() {
  const line = [[0, 0], [0.38, 0], [0.42, 0.03], [0.42, 0.13], [0.39, 0.165], [0.3, 0.17], [0, 0.17]].map(([x, y]) => new Vector2(x, y))
  const disc = new LatheGeometry(line, 64)
  disc.computeVertexNormals()
  const wood = WOOD.map((color) => grainy(new MeshStandardMaterial({ color, roughness: 0.62 }), { grain: 0.01, scale: 9, spread: 0.16 }))
  const lit = Object.fromEntries(Object.entries(GLOW).map(([k, c]) => [k, new MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.55, roughness: 0.5 })])) as Record<Lit, MeshStandardMaterial>
  const paint = new MeshPhysicalMaterial({ color: '#e9e2d2', roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.15 })
  const under = new MeshStandardMaterial({ color: '#0d0f11', roughness: 0.9 })
  return { disc, wood, lit, paint, under }
}
type Kit = ReturnType<typeof things>

function Tray({ s, kit, tone, tap }: { s: Spot; kit: Kit; tone?: Lit; tap: () => void }) {
  const mat = kit.wood[s.level % WOOD.length]
  const rim = tone ? kit.lit[tone] : mat
  const click = (e: { stopPropagation: () => void; delta: number }) => { e.stopPropagation(); if (e.delta < 6) tap() }
  const wall = (args: [number, number, number], at: [number, number, number], i: number) => <RoundedBox key={i} args={args} radius={0.022} smoothness={3} position={at} material={rim} castShadow receiveShadow />
  return (
    <group position={[s.x, s.y, s.z]} onClick={click}>
      <mesh position-y={0.03} material={mat} receiveShadow castShadow><boxGeometry args={[s.w - 0.04, 0.06, s.d - 0.04]} /></mesh>
      {wall([s.w, s.tall, T], [0, s.tall / 2, (s.d - T) / 2], 0)}
      {wall([s.w, s.tall, T], [0, s.tall / 2, (T - s.d) / 2], 1)}
      {wall([T, s.tall, s.d - 2 * T], [(s.w - T) / 2, s.tall / 2, 0], 2)}
      {wall([T, s.tall, s.d - 2 * T], [(T - s.w) / 2, s.tall / 2, 0], 3)}
    </group>
  )
}

function Names({ spots, put }: { spots: Spot[]; put: (path: string, x: number, y: number, size: number) => void }) {
  const { camera, size, invalidate } = useThree()
  useEffect(() => { invalidate() }, [spots, invalidate])
  useFrame(() => {
    const [v, w] = [new Vector3(), new Vector3()]
    for (const s of spots) {
      if (isSet(s.thing)) continue
      v.set(s.x, s.y + 0.17, s.z).project(camera)
      w.set(s.x + 0.4, s.y + 0.17, s.z).project(camera)
      put(s.path, ((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height, Math.abs(w.x - v.x) * size.width)
    }
  })
  return null
}

/** Flies to the box that is looked into. */
function Fly({ at, from, still }: { at: Spot; from: [number, number, number]; still: boolean }) {
  const controls = useThree((s) => s.controls) as unknown as CameraControls | null
  const { gl, invalidate } = useThree()
  const [x, y, z] = from
  useEffect(() => { void controls?.setLookAt(at.x + x, at.y + y, at.z + z, at.x, at.y, at.z, !still); invalidate() }, [controls, at, x, y, z, still, invalidate])
  useEffect(() => {
    if (!controls) return
    Object.assign(controls, { minPolarAngle: 0.1, maxPolarAngle: 1.05 })
    if (matchMedia('(pointer: coarse)').matches) gl.domElement.style.touchAction = 'pan-y'
  }, [gl, controls])
  return null
}
function Gone({ tell }: { tell: (on: boolean) => void }) {
  useEffect(() => tell(false), [tell])
  return null
}
function Ready({ tell }: { tell: (on: boolean) => void }) {
  const told = useRef(0)
  const { invalidate } = useThree()
  useFrame(() => { if (told.current < 3) { told.current++; invalidate(); if (told.current === 3) tell(true) } })
  return null
}

function Scene({ spots, lit, onTap }: BoxesProps) {
  const kit = useMemo(() => things(), [])
  useEffect(() => () => [kit.disc, ...kit.wood, ...Object.values(kit.lit), kit.paint, kit.under].forEach((x) => x.dispose()), [kit])
  const { invalidate } = useThree()
  useEffect(() => { invalidate() })
  return (
    <>
      <directionalLight position={[-5, 12, 6]} color="#ffe9cc" intensity={2.5} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={5} shadow-bias={-0.0004} shadow-normalBias={0.02}>
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 1, 30]} />
      </directionalLight>
      <mesh position-y={-0.005} rotation-x={-Math.PI / 2} material={kit.under} receiveShadow><circleGeometry args={[40, 64]} /></mesh>
      {spots.map((s) => (isSet(s.thing) ? <Tray key={s.path} s={s} kit={kit} tone={lit[s.path]} tap={() => onTap(s)} />
        : <mesh key={s.path} geometry={kit.disc} position={[s.x, s.y, s.z]} material={lit[s.path] ? kit.lit[lit[s.path]] : kit.paint} castShadow receiveShadow onClick={(e) => { e.stopPropagation(); if (e.delta < 6) onTap(s) }} />))}
    </>
  )
}

export default function Boxes3D({ still, active, id, ready, ...board }: BoxesProps & { still: boolean; active: boolean; /** What stands on the table. */ id: string; ready: (on: boolean) => void }) {
  const names = useRef(new Map<string, HTMLElement>())
  const put = useCallback((path: string, x: number, y: number, size: number) => {
    const el = names.current.get(path)
    if (!el) return
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
    el.style.fontSize = `${Math.min(30, Math.max(11, size * 0.62)).toFixed(1)}px`
    el.style.visibility = size < 7 ? 'hidden' : ''
  }, [])
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(1.2)
  useEffect(() => {
    const el = box.current!
    const o = new ResizeObserver(() => setWide(el.clientWidth / Math.max(1, el.clientHeight)))
    o.observe(el)
    return () => o.disconnect()
  }, [])
  const tell = useCallback((on: boolean) => { setSeen(on); ready(on) }, [ready])
  const { spots, at } = board
  const far = Math.max(2.6, 2.05 * Math.max((at.w + 0.5) / wide, at.d * 0.9 + 0.7))
  const from = useMemo((): [number, number, number] => [0, far * 0.86, far * 0.52], [far])
  const start = useMemo((): [number, number, number] => [0, 9, 6], [])
  return (
    <div className="wd-live" ref={box} data-seen={seen || undefined}>
      <Stage3D label="Open boxes, one inside the other, seen from above" active={active} glow={0.16} fov={30} power={0.8} fallback={<Gone tell={tell} />}>
        <Scene key={id} {...board} />
        <Turntable from={start} near={1.4} far={26} still={still} />
        <Fly at={at} from={from} still={still} />
        <Names spots={spots} put={put} />
        <Ready tell={tell} />
      </Stage3D>
      {spots.filter((s) => !isSet(s.thing)).map((s) => <span key={`${id}${s.path}`} className="dz-disc" aria-hidden="true" ref={(el) => { if (el) names.current.set(s.path, el); else names.current.delete(s.path) }}>{s.thing as string}</span>)}
    </div>
  )
}
