/* The points of a product of chains as beads in space, joined by steel bars. The figure says what is lit; the block stands up on its corner by itself. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CylinderGeometry, Group, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from 'three'
import { Stage3D, Turntable } from '../../three/Stage3D.tsx'
import type { BlockProps } from '../BlockFigure.tsx'

const GLOW: Record<string, string> = { now: '#f0a91e', blue: '#4aa3d8', pick: '#f4f1ea' }
const S = 1.7
const UP = new Vector3(0, 1, 0)
/** The first exponent goes to the right, the second into the depth, the third up. */
const place = (p: number[], tops: number[]) => new Vector3((p[0] - tops[0] / 2) * S, ((p[2] ?? 0) - (tops[2] ?? 0) / 2) * S, -((p[1] ?? 0) - (tops[1] ?? 0) / 2) * S)

function kit() {
  const [bead, bar] = [new SphereGeometry(0.27, 48, 32), new CylinderGeometry(0.045, 0.045, 1, 20)]
  const plain = new MeshPhysicalMaterial({ color: '#6f8792', roughness: 0.28, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 })
  const steel = new MeshStandardMaterial({ color: '#7d8a92', roughness: 0.35, metalness: 0.85 })
  const warm = new MeshStandardMaterial({ color: '#4aa3d8', emissive: '#4aa3d8', emissiveIntensity: 0.7, roughness: 0.4 })
  const lit = Object.fromEntries(Object.entries(GLOW).map(([k, c]) => [k, new MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k === 'pick' ? 0.2 : 0.5, roughness: 0.35 })]))
  return { bead, bar, plain, steel, warm, lit }
}
type Put = (k: number, x: number, y: number) => void
function Scene({ tops, points, tones, inside, corner, onTap, still, put }: BlockProps & { still: boolean; put: Put }) {
  const k = useMemo(kit, [])
  useEffect(() => () => [k.bead, k.bar, k.plain, k.steel, k.warm, ...Object.values(k.lit)].forEach((x) => x.dispose()), [k])
  const turn = useRef<Group>(null)
  const { camera, size, invalidate } = useThree()
  useEffect(() => { invalidate() })
  const at = useMemo(() => points.map((p) => place(p, tops)), [points, tops])
  /** Turns the sum of all exponents upwards, so that the height of a bead is its height in the order; then one direction towards the reader. */
  const stand = useMemo(() => {
    const step = (i: number) => place(tops.map((t, j) => t / 2 + (i === j ? 1 : 0)), tops)
    const q = new Quaternion().setFromUnitVectors(tops.reduce((v, _, i) => v.add(step(i)), new Vector3()).normalize(), UP)
    const side = step(tops.length > 2 ? 1 : 0).applyQuaternion(q)
    const goal = tops.length > 2 ? 0.16 : -Math.PI / 2
    const turned = new Quaternion().setFromAxisAngle(UP, goal - Math.atan2(side.x, side.z)).multiply(q)
    // The camera looks down a little; leaning away from it by the same shows the levels one above the other.
    return new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.24).multiply(turned)
  }, [tops])
  const flat = useMemo(() => new Quaternion().setFromAxisAngle(UP, -0.62), [])
  const v = useMemo(() => new Vector3(), [])
  useFrame((_, dt) => {
    const g = turn.current!
    const goal = corner ? stand : flat
    const far = g.quaternion.angleTo(goal)
    if (far > 0.002) { if (still) g.quaternion.copy(goal); else g.quaternion.slerp(goal, 1 - Math.exp(-Math.min(dt, 0.05) * 3.4)); invalidate() } else if (far) g.quaternion.copy(goal)
    g.updateMatrixWorld()
    at.forEach((p, i) => { v.copy(p).applyMatrix4(g.matrixWorld).project(camera); put(i, ((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height) })
  })
  const bars = useMemo(() => points.flatMap((p, a) => p.flatMap((_, i) => { const b = points.findIndex((q) => q.every((e, j) => e === p[j] + (i === j ? 1 : 0))); return b < 0 ? [] : [{ a, b, mid: at[a].clone().add(at[b]).multiplyScalar(0.5), q: new Quaternion().setFromUnitVectors(UP, at[b].clone().sub(at[a]).normalize()) }] })), [points, at])
  return (
    <>
      <directionalLight position={[-5, 9, 7]} color="#fff1dc" intensity={2.4} />
      <directionalLight position={[6, 2, 4]} color="#9fc9ff" intensity={0.9} />
      <group ref={turn} quaternion={flat}>
        {bars.map((b) => { const on = inside[b.a] && inside[b.b]; return <mesh key={`${b.a}>${b.b}`} geometry={k.bar} material={on ? k.warm : k.steel} position={b.mid} quaternion={b.q} scale={[on ? 1.5 : 1, S, on ? 1.5 : 1]} /> })}
        {at.map((p, i) => <mesh key={i} geometry={k.bead} material={tones[i] ? k.lit[tones[i]!] ?? k.plain : k.plain} position={p} onClick={(e) => { e.stopPropagation(); if (e.delta < 6) onTap(i) }} />)}
      </group>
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

export default function Block3D({ still, active, ready, ...block }: BlockProps & { still: boolean; active: boolean; ready: (on: boolean) => void }) {
  const names = useRef(new Map<number, HTMLElement>())
  const put = useCallback<Put>((k, x, y) => { const el = names.current.get(k); if (el) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 15px)` }, [])
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(1.2)
  useEffect(() => {
    const o = new ResizeObserver(() => { const el = box.current!; setWide(el.clientWidth / Math.max(1, el.clientHeight)) })
    o.observe(box.current!)
    return () => o.disconnect()
  }, [])
  const tell = useCallback((on: boolean) => { setSeen(on); ready(on) }, [ready])
  const long = Math.hypot(...block.tops) * S + 1.5
  const far = (long / 2 / Math.tan((15 * Math.PI) / 180)) * Math.max(1, 1 / wide)
  const from = useMemo((): [number, number, number] => [0, far * 0.24, far * 0.97], [far])
  return (
    <div className="wd-live" ref={box} data-seen={seen || undefined}>
      <Stage3D label="The lattice as beads and bars in space" active={active} glow={0.35} fov={30} power={0.9} fallback={<Gone tell={tell} />}>
        <Scene key={block.tops.join()} {...block} still={still} put={put} />
        <Turntable from={from} near={4} far={26} still={still} />
        <Ready tell={tell} />
      </Stage3D>
      {block.names.map((n, k) => <span key={k} className="dz-tag" data-tone={block.tones[k]} aria-hidden="true" ref={(el) => { if (el) names.current.set(k, el); else names.current.delete(k) }}>{n}</span>)}
    </div>
  )
}
