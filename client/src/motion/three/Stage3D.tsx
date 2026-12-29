/*
  The stage of every live 3D figure (docs/ui/live-3d.md): studio light, soft shadows, glow, and a picture that is drawn
  only when something changes. The scene inside is plain React Three Fiber; it gets its state as props from the figure
  that owns it, and calls `invalidate()` while something moves.

  Without WebGL, or when the graphics card gives up, `fallback` stands in its place.
*/
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { NoToneMapping, PCFShadowMap } from 'three'
import { backdrop, studio } from './light.ts'
import { Pool, type PoolOf } from './pool.ts'

let can: boolean | undefined
/** Whether this device draws 3D at all. */
export function draws3D(): boolean {
  if (can === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2')
      can = !!gl
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch { can = false }
  }
  return can
}
/** A phone or tablet: fewer pixels and no contact shadows, so that it stays smooth and cool. */
export const light3D = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() { return this.state.broken ? this.props.fallback : this.props.children }
}

const NIGHT: [number, number, number][] = [[10, 11, 14], [20, 22, 28], [38, 42, 51], [24, 27, 34]]

function Dark({ of }: { of: PoolOf }) {
  const camera = useThree((s) => s.camera)
  const pool = useMemo(() => new Pool(of, camera), [of, camera])
  useEffect(() => () => pool.dispose(), [pool])
  return <primitive object={pool} dispose={null} />
}

function Room({ ground, power }: { ground: [number, number, number][]; power: number }) {
  const { gl, scene, invalidate } = useThree()
  useEffect(() => {
    const [env, back] = [studio(gl), backdrop(ground)]
    scene.environment = env
    scene.environmentIntensity = power
    scene.background = back
    invalidate()
    return () => { scene.environment = scene.background = null; env.dispose(); back.dispose() }
  }, [gl, scene, invalidate, ground, power])
  return null
}

/** A slow graphics card gets a coarser picture, so that turning and zooming stay smooth. It is judged only while frames follow each other. */
function Pace() {
  const setDpr = useThree((s) => s.setDpr)
  const seen = useRef({ n: 0, time: 0, share: 1 })
  useFrame(({ gl }, dt) => {
    const p = seen.current
    if (dt > 0.25) { p.n = p.time = 0; return }
    p.time += dt
    if (++p.n < 24) return
    const mean = p.time / p.n
    p.n = p.time = 0
    if (mean > 0.027 && p.share > 0.45) { p.share *= 0.8; setDpr(Math.max(0.7, gl.getPixelRatio() * 0.8)) }
  })
  return null
}

export interface StageProps {
  /** What the picture shows, for a reader who does not see it. */
  label: string
  children: ReactNode
  fallback: ReactNode
  /** Off while the figure is not on screen: nothing is drawn. */
  active?: boolean
  /** Colours of the ground, from the bottom to the top. */
  ground?: [number, number, number][]
  power?: number
  /** How strongly lit things glow; 0 leaves it out. */
  glow?: number
  fov?: number
  /** What stands in the light; the scene may move it in every frame. Without it everything is lit. */
  pool?: PoolOf
}

export function Stage3D({ label, children, fallback, active = true, ground = NIGHT, power = 1, glow = 0.7, fov = 32, pool }: StageProps) {
  const [ok, setOk] = useState(draws3D)
  const [small] = useState(light3D)
  if (!ok) return fallback
  return (
    <Guard fallback={fallback}>
      <Canvas
        role="img" aria-label={label} frameloop={active ? 'demand' : 'never'} dpr={[1, small ? 1.75 : 2]} shadows={{ type: PCFShadowMap }}
        gl={{ antialias: false, powerPreference: 'high-performance', stencil: false, toneMapping: NoToneMapping }} camera={{ fov, near: 0.05, far: 500, position: [0, 8, 16] }}
        onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setOk(false))}
      >
        <Room ground={ground} power={power} />
        <Pace />
        <Suspense fallback={null}>{children}</Suspense>
        <EffectComposer multisampling={4} enableNormalPass={false}>
          {small ? <></> : <N8AO screenSpaceRadius aoRadius={38} distanceFalloff={0.25} intensity={2.6} halfRes quality="medium" />}
          {glow ? <Bloom mipmapBlur intensity={glow} luminanceThreshold={0.62} luminanceSmoothing={0.35} radius={0.6} /> : <></>}
          {pool ? <Dark of={pool} /> : <></>}
          <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        </EffectComposer>
      </Canvas>
    </Guard>
  )
}

/** Turn with a drag, come nearer with two fingers or Ctrl and the wheel; for a scene that stands in one place. */
export function Turntable({ from = [0, 7, 12], at = [0, 0, 0], near = 5, far = 24, still = false }: { from?: [number, number, number]; at?: [number, number, number]; near?: number; far?: number; still?: boolean }) {
  const { gl } = useThree()
  const [controls, setControls] = useState<CameraControls | null>(null)
  const key = [...from, ...at].join()
  useEffect(() => { void controls?.setLookAt(...from, ...at, false) }, [controls, key]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!controls) return
    // The bare wheel scrolls the page, as everywhere else in a lesson.
    const wheel = (e: WheelEvent) => { controls.mouseButtons.wheel = e.ctrlKey || e.metaKey ? 8 : 0 }
    const el = gl.domElement
    el.addEventListener('wheel', wheel, { capture: true, passive: true })
    return () => el.removeEventListener('wheel', wheel, { capture: true })
  }, [controls, gl])
  return <CameraControls ref={setControls} makeDefault minDistance={near} maxDistance={far} minPolarAngle={0.15} maxPolarAngle={1.45} smoothTime={still ? 0 : 0.22} draggingSmoothTime={still ? 0 : 0.08} />
}
