/* A plate on a table with numbered places. The figure says which turns were made; the plate lifts, turns and comes down by itself. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CylinderGeometry, ExtrudeGeometry, Group, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, Shape, Vector3 } from 'three'
import { Stage3D, Turntable } from '../../three/Stage3D.tsx'
import { CORNERS, PLACES, type SolidProps } from '../SolidFigure.tsx'
import { TURNS, type Body } from '../rules/group.ts'

const UP = new Vector3(0, 1, 0)
const SIZE = 1.75
const HALF = 0.17
/** Each turn as a turn in space, about a line that belongs to the table and not to the plate. */
function spin(body: Body, g: number): Quaternion {
  const name = TURNS[body].names[g]
  const flat = (deg: number) => new Quaternion().setFromAxisAngle(UP, (deg * Math.PI) / 180)
  const over = (deg: number) => new Quaternion().setFromAxisAngle(new Vector3(Math.cos((deg * Math.PI) / 180), 0, -Math.sin((deg * Math.PI) / 180)), Math.PI)
  if (name === 'e') return new Quaternion()
  if (body === 'triangle') return name === 'r' ? flat(120) : name === 's' ? flat(240) : over(90 + 120 * 'abc'.indexOf(name))
  if (body === 'square') return 'rst'.includes(name) ? flat(90 * ('rst'.indexOf(name) + 1)) : over([225, 315, 270, 180]['abcd'.indexOf(name)])
  return name === 'a' ? flat(180) : over(name === 'b' ? 0 : 90)
}
function plate(body: Body) {
  const P = PLACES[body].map(([x, y]) => [x * SIZE, y * SIZE])
  const r = 0.2
  const s = new Shape()
  P.forEach((p, i) => {
    const [a, b] = [P[(i + P.length - 1) % P.length], P[(i + 1) % P.length]]
    const to = (q: number[]) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) / d) * r, p[1] + ((q[1] - p[1]) / d) * r] }
    const [u, v] = [to(a), to(b)]
    if (i) s.lineTo(u[0], u[1]); else s.moveTo(u[0], u[1])
    s.quadraticCurveTo(p[0], p[1], v[0], v[1])
  })
  s.closePath()
  const half = new ExtrudeGeometry(s, { depth: HALF - 0.03, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 10 })
  // The drawing lies in x and y; laid flat, y points to the back.
  half.rotateX(-Math.PI / 2)
  return half
}
type Put = (k: number, x: number, y: number, dim: boolean) => void
function Scene({ body, turns, still, put }: SolidProps & { still: boolean; put: Put }) {
  const { camera, size, invalidate } = useThree()
  const g = useRef<Group>(null)
  const kit = useMemo(() => ({
    half: plate(body), stud: new CylinderGeometry(0.13, 0.13, 2 * HALF + 0.05, 32), post: new CylinderGeometry(0.17, 0.17, 0.05, 32),
    top: new MeshPhysicalMaterial({ color: '#d9d3c4', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 }), under: new MeshPhysicalMaterial({ color: '#a85f35', roughness: 0.36, metalness: 0.55, clearcoat: 0.5 }),
    steel: new MeshStandardMaterial({ color: '#596a73', roughness: 0.4, metalness: 0.8 }), ink: new MeshStandardMaterial({ color: '#23303a', roughness: 0.5 }), table: new MeshStandardMaterial({ color: '#161c21', roughness: 0.72 }),
  }), [body])
  useEffect(() => () => Object.values(kit).forEach((x) => x.dispose()), [kit])
  const goal = useMemo(() => turns.reduce((q, t) => spin(body, t).multiply(q), new Quaternion()), [body, turns])
  /** The way from where the plate is to where it must be: one turn about one line, seen from the start. */
  const way = useRef({ from: new Quaternion(), to: new Quaternion(), k: 1 })
  useEffect(() => { const now = g.current!.quaternion.clone(); way.current = { from: now, to: goal.clone(), k: still || now.angleTo(goal) < 0.01 ? 1 : 0 }; invalidate() }, [goal, still, invalidate])
  const [v, m] = useMemo(() => [new Vector3(), new Quaternion()], [])
  const P = PLACES[body]
  useFrame((_, dt) => {
    const w = way.current
    if (w.k < 1) { w.k = Math.min(1, w.k + Math.min(dt, 0.05) / 1.15); invalidate() }
    const s = w.k * w.k * (3 - 2 * w.k)
    const o = g.current!
    o.quaternion.copy(w.from).slerp(w.to, s)
    // Lifted as far as the turning plate needs, so that no corner goes through the table.
    m.copy(o.quaternion)
    const low = Math.min(...P.flatMap(([x, y]) => [-1, 1].map((h) => v.set(x * SIZE, h * HALF, -y * SIZE).applyQuaternion(m).y)))
    o.position.y = -low + 0.03 + Math.sin(Math.PI * s) * 0.12
    o.updateMatrixWorld()
    const show = (k: number, dim: boolean) => { v.project(camera); put(k, ((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height, dim) }
    P.forEach(([x, y], k) => { v.set(x * SIZE * 0.72, 0, -y * SIZE * 0.72).applyMatrix4(o.matrixWorld); show(k, false) })
    P.forEach(([x, y], k) => { const far = 1 + 0.5 / Math.hypot(x, y) / SIZE * 1.15; v.set(x * SIZE * far, 0, -y * SIZE * far); show(k + 4, true) })
  })
  return (
    <>
      <directionalLight position={[-5, 9, 6]} color="#fff1dc" intensity={2.5} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
      <directionalLight position={[6, 3, 4]} color="#9fc9ff" intensity={0.8} />
      <mesh material={kit.table} position={[0, -0.06, 0]} receiveShadow><cylinderGeometry args={[3.15, 3.2, 0.12, 72]} /></mesh>
      <group ref={g}>
        <mesh geometry={kit.half} material={kit.top} castShadow receiveShadow />
        <mesh geometry={kit.half} material={kit.under} scale={[1, -1, 1]} castShadow receiveShadow />
      </group>
      {P.map(([x, y], k) => { const far = 1 + 0.5 / Math.hypot(x, y) / SIZE * 1.15; return <mesh key={k} geometry={kit.post} material={kit.steel} position={[x * SIZE * far, 0.02, -y * SIZE * far]} receiveShadow /> })}
    </>
  )
}
function Ready({ tell }: { tell: (on: boolean) => void }) {
  const told = useRef(0)
  const { invalidate } = useThree()
  useFrame(() => { if (told.current < 3) { told.current++; invalidate(); if (told.current === 3) tell(true) } })
  return null
}
function Gone({ tell }: { tell: (on: boolean) => void }) { useEffect(() => tell(false), [tell]); return null }

export default function Solid3D({ still, active, ready, ...solid }: SolidProps & { still: boolean; active: boolean; ready: (on: boolean) => void }) {
  const tags = useRef(new Map<number, HTMLElement>())
  const put = useCallback<Put>((k, x, y) => { const el = tags.current.get(k); if (el) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)` }, [])
  const [seen, setSeen] = useState(false)
  const tell = useCallback((on: boolean) => { setSeen(on); ready(on) }, [ready])
  const from = useMemo((): [number, number, number] => [0, 8.2, 7.4], [])
  const n = PLACES[solid.body].length
  return (
    <div className="wd-live" data-seen={seen || undefined}>
      <Stage3D label="A plate on a table with numbered places" active={active} glow={0.25} fov={34} power={0.9} fallback={<Gone tell={tell} />}>
        <Scene {...solid} still={still} put={put} />
        <Turntable from={from} near={6} far={18} still={still} />
        <Ready tell={tell} />
      </Stage3D>
      {[...CORNERS.slice(0, n)].map((c, k) => <span key={c} className="gp-tag" aria-hidden="true" ref={(el) => { if (el) tags.current.set(k, el); else tags.current.delete(k) }}>{c}</span>)}
      {PLACES[solid.body].map((_, k) => <span key={k} className="gp-tag gp-spot" aria-hidden="true" ref={(el) => { if (el) tags.current.set(k + 4, el); else tags.current.delete(k + 4) }}>{k + 1}</span>)}
    </div>
  )
}
