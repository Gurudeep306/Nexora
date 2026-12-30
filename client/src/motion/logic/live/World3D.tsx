/*
  The small world, live: lacquered pieces on a stone board. The reader drags them, turns the board a little and comes
  nearer. "Left" stays left and "behind" stays behind, so the board does not turn all the way round. What stands where
  is said by the figure; this file only shows it. Without WebGL the flat board stays.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { BufferGeometry, Color, ConeGeometry, Group, LatheGeometry, MathUtils, MeshPhysicalMaterial, MeshStandardMaterial, Plane, QuadraticBezierCurve3, Quaternion, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three'
import type { PoolOf } from '../../three/pool.ts'
import { Stage3D, Turntable } from '../../three/Stage3D.tsx'
import { grainy } from '../../three/surface.ts'
import { SIZE, type Piece, type World } from '../rules/world.ts'
import type { BoardProps, Tone } from '../WorldFigure.tsx'

const POOL: PoolOf = { at: new Vector3(0, 0, 0), half: new Vector2(3.2, 3.2), soft: 9, dark: 1 }
const FLOOR = new Plane(new Vector3(0, 1, 0), 0)
const RING: Record<Tone, string> = { x: '#ffc53d', y: '#62b8f0', good: '#46c08c', bad: '#ef5a52', sel: '#e8edf0' }
const PAINT = { red: '#a81c16', blue: '#164a9c', white: '#e6dcc6' }
const HALF = (SIZE - 1) / 2
const spot = ([c, r]: Piece['at']): [number, number] => [c - HALF, HALF - r]
const squareAt = (x: number, z: number): Piece['at'] => [MathUtils.clamp(Math.round(x + HALF), 0, SIZE - 1), MathUtils.clamp(Math.round(HALF - z), 0, SIZE - 1)]
export const tall = (p: Piece) => (p.big ? 0.8 : 0.46)

function things() {
  // A turned cone with a soft foot and a soft tip.
  const line = [[0, 0], [0.47, 0], [0.5, 0.02], [0.495, 0.06], [0.06, 1.02], [0.03, 1.055], [0, 1.065]].map(([x, y]) => new Vector2(x, y))
  const cone = new LatheGeometry(line, 72)
  cone.computeVertexNormals()
  const ball = new SphereGeometry(0.5, 64, 40)
  const paint = Object.fromEntries(Object.entries(PAINT).map(([k, c]) => [k, new MeshPhysicalMaterial({ color: c, roughness: k === 'white' ? 0.42 : 0.34, clearcoat: 1, clearcoatRoughness: 0.12 })])) as Record<Piece['colour'], MeshPhysicalMaterial>
  const slab = grainy(new MeshStandardMaterial({ color: '#23282c', roughness: 0.55 }), { grain: 0.006, scale: 14, spread: 0.08 })
  const dark = grainy(new MeshStandardMaterial({ color: '#30373c', roughness: 0.62 }), { grain: 0.006, scale: 16, spread: 0.08 })
  const pale = grainy(new MeshStandardMaterial({ color: '#6d6a62', roughness: 0.6 }), { grain: 0.006, scale: 16, spread: 0.08 })
  const wire = new MeshStandardMaterial({ color: '#e0b060', metalness: 1, roughness: 0.28 })
  const under = new MeshStandardMaterial({ color: '#0d0f11', roughness: 0.9 })
  return { cone, ball, paint, slab, dark, pale, wire, under }
}
type Kit = ReturnType<typeof things>

function Man({ p, kit, tone, still, tap, move }: { p: Piece; kit: Kit; tone?: Tone; still: boolean; tap: (id: string) => void; move: (id: string, to: Piece['at']) => void }) {
  const ref = useRef<Group>(null)
  const { invalidate, controls, gl } = useThree()
  const [x, z] = spot(p.at)
  const held = useRef<{ from: [number, number]; far: number; at: Piece['at'] } | null>(null)
  const now = useRef({ x, z, y: 0, s: tall(p), ring: 0, fresh: true })
  const ring = useMemo(() => new MeshStandardMaterial({ color: '#0b0d10', emissive: new Color('#000'), transparent: true, opacity: 0, depthWrite: false }), [])
  useEffect(() => () => ring.dispose(), [ring])
  useEffect(() => { invalidate() })
  useFrame((_, dt) => {
    const [g, n] = [ref.current, now.current]
    if (!g) return
    const k = still ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 13)
    const want = { x, z, y: held.current ? 0.28 : 0, s: tall(p), ring: tone ? 1 : 0 }
    if (n.fresh) { n.fresh = false; n.s = still ? want.s : 0.05 }
    let rest = 0
    for (const key of ['x', 'z', 'y', 's', 'ring'] as const) {
      rest += Math.abs(want[key] - n[key])
      n[key] += (want[key] - n[key]) * k
    }
    if (rest > 0.003) invalidate()
    g.position.set(n.x, n.y, n.z)
    g.children[0].scale.setScalar(n.s)
    if (tone) ring.emissive.set(RING[tone]).multiplyScalar(0.95)
    ring.opacity = n.ring
    g.children[1].visible = n.ring > 0.01
  })
  const free = (on: boolean) => { if (controls) (controls as unknown as { enabled: boolean }).enabled = on }
  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    held.current = { from: [e.clientX, e.clientY], far: 0, at: p.at }
    free(false)
    ;(e.target as Element).setPointerCapture(e.pointerId)
    invalidate()
  }
  const drag = (e: ThreeEvent<PointerEvent>) => {
    const h = held.current
    if (!h) return
    e.stopPropagation()
    h.far = Math.max(h.far, Math.hypot(e.clientX - h.from[0], e.clientY - h.from[1]))
    const at = e.ray.intersectPlane(FLOOR, new Vector3())
    if (!at || h.far < 6) return
    const to = squareAt(at.x, at.z)
    if (to.join() !== h.at.join()) { h.at = to; move(p.id, to) }
  }
  const up = (e: ThreeEvent<PointerEvent>) => {
    const h = held.current
    if (!h) return
    held.current = null
    free(true)
    ;(e.target as Element).releasePointerCapture(e.pointerId)
    if (h.far < 6) tap(p.id)
    invalidate()
  }
  const mat = kit.paint[p.colour]
  return (
    <group ref={ref} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onPointerOver={() => { gl.domElement.style.cursor = 'grab' }} onPointerOut={() => { gl.domElement.style.cursor = '' }}>
      <group>
        {p.shape === 'cube' && <RoundedBox args={[0.92, 0.92, 0.92]} radius={0.07} smoothness={5} position-y={0.46} material={mat} castShadow receiveShadow />}
        {p.shape === 'ball' && <mesh geometry={kit.ball} position-y={0.5} material={mat} castShadow receiveShadow />}
        {p.shape === 'cone' && <mesh geometry={kit.cone} scale={[1, 1, 1]} material={mat} castShadow receiveShadow />}
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012} material={ring} visible={false}><ringGeometry args={[0.56 * (p.big ? 1.02 : 0.72), 0.56 * (p.big ? 1.02 : 0.72) + 0.075, 72]} /></mesh>
    </group>
  )
}

/** An arrow of brass wire from one piece over to another; a loop stands on its piece. */
function Wire({ a, b, both, kit }: { a: Piece; b: Piece; both: boolean; kit: Kit }) {
  const { line, tip, at, turn } = useMemo((): { line: BufferGeometry; tip: BufferGeometry; at: Vector3; turn: Quaternion } => {
    const top = (p: Piece) => tall(p) * (p.shape === 'cone' ? 1.06 : p.shape === 'ball' ? 1 : 0.92)
    const [ax, az] = spot(a.at)
    const [bx, bz] = spot(b.at)
    const tip = new ConeGeometry(0.09, 0.22, 28)
    if (a.id === b.id) {
      const g = new TorusGeometry(0.2, 0.032, 14, 48, Math.PI * 1.62)
      g.rotateZ(-Math.PI * 0.31)
      const y = top(a) + 0.2
      g.translate(ax, y, az)
      const end = -Math.PI * 0.31 + Math.PI * 1.62
      const dir = new Vector3(-Math.sin(end), Math.cos(end), 0)
      return { line: g, tip, at: new Vector3(ax + 0.2 * Math.cos(end), y + 0.2 * Math.sin(end), az), turn: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir) }
    }
    const side = new Vector3(bx - ax, 0, bz - az)
    const away = side.length()
    const off = new Vector3(-side.z, 0, side.x).normalize().multiplyScalar(both ? 0.13 : 0)
    const from = new Vector3(ax, top(a) + 0.02, az).add(off)
    const to = new Vector3(bx, top(b) + 0.1, bz).add(off)
    const mid = from.clone().add(to).multiplyScalar(0.5).setY(Math.max(from.y, to.y) + 0.35 + away * 0.24)
    const curve = new QuadraticBezierCurve3(from, mid, to)
    return { line: new TubeGeometry(curve, 48, 0.032, 14), tip, at: to, turn: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), curve.getTangent(1)) }
  }, [a, b, both])
  useEffect(() => () => { line.dispose(); tip.dispose() }, [line, tip])
  return <><mesh geometry={line} material={kit.wire} castShadow /><mesh geometry={tip} position={at} quaternion={turn} material={kit.wire} castShadow /></>
}

function Names({ world, put }: { world: World; put: (id: string, x: number, y: number) => void }) {
  const { camera, size, invalidate } = useThree()
  const at = useRef(new Map<string, Vector3>())
  useEffect(() => { invalidate() }, [world, invalidate])
  useFrame(() => {
    const v = new Vector3()
    for (const p of world.pieces) {
      const [x, z] = spot(p.at)
      // In front of the foot, where it covers neither the piece nor an arrow.
      const to = new Vector3(x, 0, z + 0.3 + tall(p) * 0.42)
      const was = at.current.get(p.id) ?? to.clone()
      was.lerp(to, 0.3)
      if (was.distanceTo(to) > 0.004) invalidate()
      at.current.set(p.id, was)
      v.copy(was).project(camera)
      put(p.id, ((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height)
    }
  })
  return null
}

function Hands() {
  const { gl, controls } = useThree()
  useEffect(() => {
    if (!controls) return
    Object.assign(controls, { minAzimuthAngle: -0.62, maxAzimuthAngle: 0.62, minPolarAngle: 0.25, maxPolarAngle: 1.2 })
    if (matchMedia('(pointer: coarse)').matches) gl.domElement.style.touchAction = 'pan-y'
  }, [gl, controls])
  return null
}

function Scene({ scene, world, marks, still, onTap, onMove, onSquare }: BoardProps & { still: boolean }) {
  const kit = useMemo(() => things(), [])
  useEffect(() => () => { const { cone, ball, paint, ...rest } = kit; [cone, ball, ...Object.values(paint), ...Object.values(rest)].forEach((x) => x.dispose()) }, [kit])
  const of = (id: string) => world.pieces.find((p) => p.id === id)!
  return (
    <>
      <directionalLight position={[-5, 10, 5]} color="#ffe9cc" intensity={2.5} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={5} shadow-bias={-0.0004} shadow-normalBias={0.02}>
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 1, 24]} />
      </directionalLight>
      <mesh position-y={-0.52} rotation-x={-Math.PI / 2} material={kit.under} receiveShadow><circleGeometry args={[30, 64]} /></mesh>
      <RoundedBox args={[SIZE + 0.56, 0.42, SIZE + 0.56]} radius={0.06} smoothness={4} position-y={-0.27} material={kit.slab} castShadow receiveShadow />
      {Array.from({ length: SIZE * SIZE }, (_, i) => [i % SIZE, Math.floor(i / SIZE)] as Piece['at']).map((at) => {
        const [x, z] = spot(at)
        return <RoundedBox key={at.join()} args={[0.975, 0.08, 0.975]} radius={0.015} smoothness={2} position={[x, -0.04, z]} material={(at[0] + at[1]) % 2 ? kit.pale : kit.dark} receiveShadow onClick={(e) => { e.stopPropagation(); if (e.delta < 6) onSquare(at) }} />
      })}
      {world.pieces.map((p) => <Man key={`${scene}${p.id}`} p={p} kit={kit} tone={marks[p.id]} still={still} tap={onTap} move={onMove} />)}
      {world.links.map((l) => { const [a, b] = l.split('>'); return <Wire key={l} a={of(a)} b={of(b)} both={a !== b && world.links.includes(`${b}>${a}`)} kit={kit} /> })}
    </>
  )
}

function Gone({ tell }: { tell: (on: boolean) => void }) {
  useEffect(() => tell(false), [tell])
  return null
}
/** The first picture has been drawn. */
function Ready({ tell }: { tell: (on: boolean) => void }) {
  const told = useRef(0)
  const { invalidate } = useThree()
  useFrame(() => { if (told.current < 3) { told.current++; invalidate(); if (told.current === 3) tell(true) } })
  return null
}

export default function World3D({ still, active, wide, ready, ...board }: BoardProps & { still: boolean; active: boolean; /** Width of the picture over its height. */ wide: number; ready: (on: boolean) => void }) {
  const names = useRef(new Map<string, HTMLElement>())
  const put = useCallback((id: string, x: number, y: number) => {
    const el = names.current.get(id)
    if (el) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
  }, [])
  const [seen, setSeen] = useState(false)
  const tell = useCallback((on: boolean) => { setSeen(on); ready(on) }, [ready])
  const far = 11.9 / Math.min(1, wide / 1.24)
  const from = useMemo((): [number, number, number] => [0, far * 0.72, far * 0.69], [far])
  const { world, marks, onTap } = board
  return (
    <div className="wd-live" data-seen={seen || undefined}>
      <Stage3D label="A board with pieces, seen from the front" active={active} glow={0.16} fov={30} power={0.8} pool={POOL} fallback={<Gone tell={tell} />}>
        <Scene {...board} still={still} />
        <Turntable from={from} at={[0, 0.05, 0.12]} near={6} far={26} still={still} />
        <Hands />
        <Names world={world} put={put} />
        <Ready tell={tell} />
      </Stage3D>
      {world.pieces.map((p) => <button key={p.id} type="button" className="wd-name" data-tone={marks[p.id]} ref={(el) => { if (el) names.current.set(p.id, el); else names.current.delete(p.id) }} onClick={() => onTap(p.id)} aria-label={`${p.id}: ${p.big ? 'big' : 'small'} ${p.colour} ${p.shape}, column ${p.at[0] + 1} from the left, row ${p.at[1] + 1} from the front`}>{p.id}</button>)}
    </div>
  )
}
