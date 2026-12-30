/* A body of glass with steel edges. As it opens, every vertex runs to its place in the flat drawing. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, InstancedMesh, Matrix4, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from 'three'
import { Stage3D, Turntable } from '../../three/Stage3D.tsx'
import { BODIES, flat, type BodyName } from '../rules/body.ts'

const UP = new Vector3(0, 1, 0)
const SIZE = 1.5
const TINTS = ['#7fb8dc', '#79c3a8', '#dba48d', '#b7a6de', '#c6ce94', '#e0b14e']
function Scene({ body, open, still }: { body: BodyName; open: number; still: boolean }) {
  const { invalidate } = useThree()
  const now = useRef(open)
  const [rods, balls] = [useRef<InstancedMesh>(null), useRef<InstancedMesh>(null)]
  const kit = useMemo(() => {
    const b = BODIES[body]
    const low = Math.min(...b.v.map((p) => p[1]))
    const from = b.v.map((p) => new Vector3(p[0] * SIZE, (p[1] - low) * SIZE + 0.35, p[2] * SIZE))
    const to = flat(b, 2.75).map((p) => new Vector3(p[0], 0.1, p[2]))
    // The face on top becomes the outside: it has no glass.
    const panes = b.faces.slice(1).map((f) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(new Float32Array(f.length * 3), 3)); g.setIndex(f.slice(2).flatMap((_, i) => [0, i + 1, i + 2])); return g })
    const thin = b.v.length > 10 ? 0.7 : 1
    return {
      b, from, to, panes, at: from.map((p) => p.clone()),
      rod: new CylinderGeometry(0.05 * thin, 0.05 * thin, 1, 16), ball: new SphereGeometry(0.125 * thin, 32, 24),
      glass: b.faces.slice(1).map((_, i) => new MeshPhysicalMaterial({ color: TINTS[i % 6], transparent: true, opacity: 0.34, roughness: 0.14, clearcoat: 1, side: DoubleSide, depthWrite: false })),
      steel: new MeshStandardMaterial({ color: '#b9c6cd', roughness: 0.3, metalness: 0.85 }), brass: new MeshStandardMaterial({ color: '#e2a93a', roughness: 0.3, metalness: 0.75 }), table: new MeshStandardMaterial({ color: '#161c21', roughness: 0.72 }),
    }
  }, [body])
  useEffect(() => () => { for (const g of [...kit.panes, kit.rod, kit.ball]) g.dispose(); for (const m of [...kit.glass, kit.steel, kit.brass, kit.table]) m.dispose() }, [kit])
  const place = useCallback((k: number) => {
    const { b, from, to, at, panes } = kit
    at.forEach((p, i) => p.copy(from[i]).lerp(to[i], k))
    const [m, q, mid, dir, one] = [new Matrix4(), new Quaternion(), new Vector3(), new Vector3(), new Vector3(1, 1, 1)]
    b.edges.forEach(([x, y], i) => { dir.copy(at[y]).sub(at[x]); const l = dir.length(); mid.copy(at[x]).addScaledVector(dir, 0.5); q.setFromUnitVectors(UP, dir.divideScalar(l)); rods.current!.setMatrixAt(i, m.compose(mid, q, one.set(1, l, 1))) })
    q.identity(); one.set(1, 1, 1)
    at.forEach((p, i) => balls.current!.setMatrixAt(i, m.compose(p, q, one)))
    rods.current!.instanceMatrix.needsUpdate = balls.current!.instanceMatrix.needsUpdate = true
    b.faces.slice(1).forEach((f, i) => { const a = panes[i].getAttribute('position'); f.forEach((v, j) => a.setXYZ(j, at[v].x, at[v].y, at[v].z)); a.needsUpdate = true; panes[i].computeVertexNormals(); panes[i].computeBoundingSphere() })
  }, [kit])
  useEffect(() => { place(now.current); invalidate() }, [place, invalidate])
  useEffect(() => { invalidate() }, [open, invalidate])
  useFrame((_, dt) => {
    const d = open - now.current
    if (!d) return
    now.current = still || Math.abs(d) < 0.004 ? open : now.current + d * Math.min(1, Math.min(dt, 0.05) * 5)
    place(now.current)
    invalidate()
  })
  return (
    <>
      <directionalLight position={[-5, 9, 6]} color="#fff1dc" intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
      <directionalLight position={[6, 3, 4]} color="#9fc9ff" intensity={0.8} />
      <mesh material={kit.table} position={[0, -0.06, 0]} receiveShadow><cylinderGeometry args={[3.15, 3.2, 0.12, 72]} /></mesh>
      {kit.panes.map((g, i) => <mesh key={i} geometry={g} material={kit.glass[i]} frustumCulled={false} />)}
      <instancedMesh ref={rods} args={[kit.rod, kit.steel, kit.b.edges.length]} castShadow frustumCulled={false} />
      <instancedMesh ref={balls} args={[kit.ball, kit.brass, kit.b.v.length]} castShadow frustumCulled={false} />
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
export default function Body3D({ still, active, ready, ...body }: { body: BodyName; open: number; still: boolean; active: boolean; ready: (on: boolean) => void }) {
  const [seen, setSeen] = useState(false)
  const tell = useCallback((on: boolean) => { setSeen(on); ready(on) }, [ready])
  const from = useMemo((): [number, number, number] => [2.2, 7, 8.6], [])
  return (
    <div className="wd-live" data-seen={seen || undefined}>
      <Stage3D label={`A ${body.body} on a table`} active={active} glow={0.25} fov={34} power={0.9} fallback={<Gone tell={tell} />}>
        <Scene {...body} still={still} />
        <Turntable from={from} near={5} far={18} still={still} />
        <Ready tell={tell} />
      </Stage3D>
    </div>
  )
}
