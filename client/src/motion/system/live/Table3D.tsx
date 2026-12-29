/*
  The philosophers' table, live (docs/gate/os/LIVE.md): the reader walks round it, comes nearer and moves whom they
  like. What lies where is said by the panel `round`; this file only shows it. Without WebGL the flat table stays.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { Color, Group, MathUtils, MeshStandardMaterial, SRGBColorSpace, Vector2, Vector3 } from 'three'
import type { PoolOf } from '../../three/pool.ts'
import { Stage3D, Turntable } from '../../three/Stage3D.tsx'
import type { LiveProps } from '../../network/NetStage.tsx'
import type { RoundPanel, Tone } from '../picture.ts'
import { band, fork, leaves, materials, noodles, plate, PLATE, R, RING, sauce, seat, top } from './table.ts'

const TONES: Partial<Record<Tone, string>> = { now: '#f3b43c', seen: '#46c08c', bad: '#ef5a52', gone: '#5d6a78' }
const POOL: PoolOf = { at: new Vector3(0, 0, 0), half: new Vector2(3.4, 3.4), soft: 9, dark: 1 }
const MOVE = 0.62
const HAND = 0.38
const ease = (t: number) => t * t * (3 - 2 * t)

interface Lie { turn: number; out: number; y: number; tip: number }
/** Fork i lies between two plates, or on the edge of the plate of whoever holds it. Angles run clockwise from the far side. */
function lie(i: number, n: number, p: RoundPanel): Lie {
  const by = p.forks[i].by
  const step = (2 * Math.PI) / n
  if (by === undefined) return { turn: step * (i - 0.5), out: RING + 0.05, y: 0, tip: 0 }
  const aside = Math.asin(0.62 / RING)
  // A fork is held by seat i, at its one side, or by the seat before, at its other. The way round is the shorter one.
  const turn = by === i ? step * i - aside : step * (i - 1) + aside
  return { turn, out: RING + 0.22, y: 0.2, tip: p.seats[by].eats ? 0.2 : 0.02 }
}

type Kit = ReturnType<typeof things>
const things = () => ({ top: top(), plate: plate(), band: band(), fork: fork(), noodles: noodles(), sauce: sauce(), leaves: leaves(), seat: seat(), m: materials() })

function Fork({ i, n, p, kit, still }: { i: number; n: number; p: RoundPanel; kit: Kit; still: boolean }) {
  const ref = useRef<Group>(null)
  const { invalidate } = useThree()
  const to = lie(i, n, p)
  const key = `${to.turn} ${to.y} ${to.tip}`
  const run = useRef({ from: to, to, t: 1 })
  useEffect(() => {
    const r = run.current
    const k = ease(r.t)
    const mix = (a: number, b: number) => MathUtils.lerp(a, b, k)
    r.from = { turn: mix(r.from.turn, r.to.turn), out: mix(r.from.out, r.to.out), y: mix(r.from.y, r.to.y), tip: mix(r.from.tip, r.to.tip) }
    r.to = to
    r.t = still ? 1 : 0
    invalidate()
  }, [key, still]) // eslint-disable-line react-hooks/exhaustive-deps
  useFrame((_, dt) => {
    const [r, g] = [run.current, ref.current]
    if (!g) return
    if (r.t < 1) {
      r.t = Math.min(1, r.t + Math.min(dt, 0.05) / MOVE)
      invalidate()
    }
    const k = ease(r.t)
    const mix = (a: number, b: number) => MathUtils.lerp(a, b, k)
    const turn = mix(r.from.turn, r.to.turn)
    const out = mix(r.from.out, r.to.out)
    const lift = Math.abs(r.from.turn - r.to.turn) > 0.01 ? Math.sin(Math.PI * k) * HAND * 1.6 : 0
    g.position.set(Math.sin(turn) * out, mix(r.from.y, r.to.y) + lift, -Math.cos(turn) * out)
    // The handle to the guest, the tines to the middle: seat 0 sits at the far side, so half a turn is added.
    g.rotation.set(0, Math.PI - turn, 0)
    g.children[0].rotation.x = -mix(r.from.tip, r.to.tip)
  })
  return <group ref={ref}><mesh scale={1.22} geometry={kit.fork} material={kit.m.steel} castShadow receiveShadow /></group>
}

function Seat({ i, n, p, kit, still, tap }: { i: number; n: number; p: RoundPanel; kit: Kit; still: boolean; tap: (i: number) => void }) {
  const { invalidate, gl } = useThree()
  const s = p.seats[i]
  const meal = useRef<Group>(null)
  const ring = useMemo(() => new MeshStandardMaterial({ color: '#0b0d10', emissive: new Color('#000'), roughness: 0.5, transparent: true, opacity: 0 }), [])
  useEffect(() => () => ring.dispose(), [ring])
  const now = useRef({ meal: s.eats ? 1 : 0, ring: 0 })
  const tone = s.tone && TONES[s.tone]
  useEffect(() => { invalidate() }, [s.eats, tone, still, invalidate])
  useFrame((_, dt) => {
    const w = now.current
    const step = still ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 9)
    const [full, lit] = [s.eats ? 1 : 0, tone ? 1 : 0]
    w.meal += (full - w.meal) * step
    w.ring += (lit - w.ring) * step
    if (Math.abs(full - w.meal) + Math.abs(lit - w.ring) > 0.004) invalidate()
    else [w.meal, w.ring] = [full, lit]
    if (meal.current) {
      meal.current.visible = w.meal > 0.01
      meal.current.scale.set(0.6 + 0.4 * w.meal, Math.max(0.01, w.meal), 0.6 + 0.4 * w.meal)
    }
    if (tone) ring.emissive.set(tone).multiplyScalar(s.tone === 'gone' ? 0.5 : 0.95)
    ring.opacity = w.ring
    ring.visible = w.ring > 0.01
  })
  const a = (2 * Math.PI * i) / n
  const spot = (r: number, y = 0): [number, number, number] => [Math.sin(a) * r, y, -Math.cos(a) * r]
  return (
    <>
      <group
        position={spot(RING)}
        onClick={(e) => { e.stopPropagation(); if (e.delta < 6) tap(i) }}
        onPointerOver={() => { if (s.tap) gl.domElement.style.cursor = 'pointer' }}
        onPointerOut={() => { gl.domElement.style.cursor = '' }}
      >
        <mesh geometry={kit.plate} material={kit.m.china} castShadow receiveShadow />
        <mesh geometry={kit.band} material={kit.m.rim} />
        <mesh rotation-x={-Math.PI / 2} position-y={0.012} material={ring}><ringGeometry args={[PLATE + 0.07, PLATE + 0.15, 96]} /></mesh>
        <group ref={meal} position-y={0.02} rotation-y={i * 1.9} visible={false}>
          <mesh geometry={kit.noodles} material={kit.m.noodle} castShadow receiveShadow />
          <mesh geometry={kit.sauce} material={kit.m.sauce} castShadow receiveShadow />
          <mesh geometry={kit.leaves} material={kit.m.leaf} castShadow />
        </group>
      </group>
      <mesh position={spot(R + 1.35, -2.7)} geometry={kit.seat} material={kit.m.leather} castShadow receiveShadow />
    </>
  )
}

/** Names stand at the table's edge; they follow the picture in every frame, so they are moved by hand. */
function Names({ n, put }: { n: number; put: (id: string, x: number, y: number) => void }) {
  const { camera, size } = useThree()
  useFrame(() => {
    const v = new Vector3()
    const at = (id: string, a: number, r: number, y: number) => {
      v.set(Math.sin(a) * r, y, -Math.cos(a) * r).project(camera)
      put(id, ((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height)
    }
    for (let i = 0; i < n; i++) {
      at(`s${i}`, (2 * Math.PI * i) / n, R + 0.42, 0)
      at(`f${i}`, (2 * Math.PI * (i - 0.5)) / n, R - 0.62, 0)
    }
  })
  return null
}

/** The reader does not go below the plates. On a touch screen a stroke up or down scrolls the page, a stroke to the side turns the table. */
function Hands() {
  const { gl, controls } = useThree()
  useEffect(() => {
    if (!controls) return
    ;(controls as unknown as { maxPolarAngle: number }).maxPolarAngle = 1.2
    if (matchMedia('(pointer: coarse)').matches) gl.domElement.style.touchAction = 'pan-y'
  }, [gl, controls])
  return null
}

function Scene({ p, still, tap }: { p: RoundPanel; still: boolean; tap: (i: number) => void }) {
  const kit = useMemo(() => things(), [])
  const { invalidate } = useThree()
  const skin = useTexture(`${import.meta.env.BASE_URL}coa/table/table.webp`)
  useEffect(() => {
    skin.colorSpace = SRGBColorSpace
    skin.anisotropy = 8
    kit.m.wood.map = skin
    kit.m.wood.needsUpdate = true
    invalidate()
  }, [kit, skin, invalidate])
  useEffect(() => () => {
    const { m, ...shapes } = kit
    Object.values(shapes).forEach((g) => g.dispose())
    Object.values(m).forEach((x) => x.dispose())
  }, [kit])
  const n = p.seats.length
  return (
    <>
      <directionalLight position={[-6, 13, -5]} color="#ffe2bd" intensity={2.3} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={5} shadow-bias={-0.0004} shadow-normalBias={0.02}>
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 9, -9, 1, 34]} />
      </directionalLight>
      <mesh geometry={kit.top} material={kit.m.wood} castShadow receiveShadow />
      <mesh position-y={-3.7} geometry={kit.seat} scale={[1.2, 9, 1.2]} material={kit.m.leather} />
      <mesh position-y={-6.4} rotation-x={-Math.PI / 2} material={kit.m.floor} receiveShadow><circleGeometry args={[30, 64]} /></mesh>
      {p.seats.map((s, i) => <Seat key={`${n}.${s.id}`} i={i} n={n} p={p} kit={kit} still={still} tap={tap} />)}
      {p.forks.map((f, i) => <Fork key={`${n}.${f.name}`} i={i} n={n} p={p} kit={kit} still={still} />)}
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

export default function Table3D({ panel, w, h, still, active, ready, set }: LiveProps<RoundPanel>) {
  const box = useRef<HTMLDivElement>(null)
  const names = useRef(new Map<string, HTMLElement>())
  const put = useCallback((id: string, x: number, y: number) => {
    const el = names.current.get(id)
    if (el) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
  }, [])
  const hold = (id: string) => (el: HTMLElement | null) => { if (el) names.current.set(id, el); else names.current.delete(id) }
  const tap = (i: number) => { const t = panel.seats[i].tap; if (t) set(t.set.key, t.set.value) }
  const [seen, setSeen] = useState(false)
  const tell = useCallback((on: boolean) => { setSeen(on); ready(on) }, [ready])
  const far = Math.max(20.5, 25 / Math.min(1.25, w / h))
  const from = useMemo((): [number, number, number] => [0, far * 0.81, far * 0.585], [far])
  const n = panel.seats.length
  return (
    <div className="sy-live" ref={box} data-seen={seen || undefined}>
      <Stage3D label="A round table with plates and forks, seen from above" active={active} glow={0.18} fov={30} power={0.75} pool={POOL} fallback={<Gone tell={tell} />}>
        <Scene p={panel} still={still} tap={tap} />
        <Turntable from={from} at={[0, 0, 0.25]} near={8} far={34} still={still} />
        <Hands />
        <Names n={n} put={put} />
        <Ready tell={tell} />
      </Stage3D>
      {panel.forks.map((f, i) => <span key={f.name} className="sy-live-f" ref={hold(`f${i}`)} aria-hidden="true">{f.name}</span>)}
      {panel.seats.map((s, i) => (
        <button key={s.id} type="button" className="sy-live-s" ref={hold(`s${i}`)} data-tone={s.tone} disabled={!s.tap} aria-label={s.tap?.label ?? `${s.name}${s.eats ? ' eats' : ''}`} onClick={() => tap(i)}>{s.name}</button>
      ))}
    </div>
  )
}
