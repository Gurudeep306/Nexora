/*
  The eye of a live figure that stands in one place: turn with a drag, come nearer with the buttons, two fingers or Ctrl
  and the wheel. When the figure asks for another place to look from, it glides there, unless the reader has turned it.
*/
import { useEffect, useRef, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import { Vector3 } from 'three'

type P = [number, number, number]
export interface LookProps {
  at: P; eye: P
  /** The shape of the stage this place was chosen for; in a narrower one the eye steps back. */
  wide?: number
  /** Asked by a button: `by` 0 goes back to the first place, else the distance is multiplied by it. */
  act: { n: number; by: number }
  still: boolean
  onTurned: (yes: boolean) => void
}

export function Look({ at, eye, wide = 4 / 3, act, still, onTurned }: LookProps) {
  const { gl, size } = useThree()
  const [controls, setControls] = useState<CameraControls | null>(null)
  const held = useRef(false)
  const first = useRef(true)
  const far = new Vector3(...eye).distanceTo(new Vector3(...at))
  const back = Math.max(1, wide / (size.width / size.height))
  const place = [...at.map((v, k) => v + (eye[k] - v) * back), ...at] as [number, number, number, number, number, number]
  const key = place.map((n) => n.toFixed(3)).join()
  const turned = (yes: boolean) => { held.current = yes; onTurned(yes) }
  useEffect(() => {
    if (!controls || (held.current && !first.current)) return
    void controls.setLookAt(...place, !first.current && !still)
    first.current = false
    onTurned(false)
  }, [controls, key]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!controls || !act.n) return
    if (act.by) { void controls.dollyTo(Math.min(far * back * 1.3, Math.max(far * 0.22, controls.distance * act.by)), !still); turned(true) }
    else { void controls.setLookAt(...place, !still); turned(false) }
  }, [act]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!controls) return
    const el = gl.domElement
    // The bare wheel and a finger up or down scroll the page, as everywhere else in a lesson.
    const wheel = (e: WheelEvent) => { controls.mouseButtons.wheel = e.ctrlKey || e.metaKey ? 8 : 0 }
    const start = () => { held.current = true; onTurned(true) }
    el.style.touchAction = 'pan-y'
    el.addEventListener('wheel', wheel, { capture: true, passive: true })
    controls.addEventListener('control', start)
    return () => { el.removeEventListener('wheel', wheel, { capture: true }); controls.removeEventListener('control', start) }
  }, [controls, gl, onTurned])
  return <CameraControls ref={setControls} makeDefault minDistance={far * 0.2} maxDistance={far * back * 1.5} minPolarAngle={0.05} maxPolarAngle={1.42} smoothTime={still ? 0 : 0.3} draggingSmoothTime={still ? 0 : 0.08} />
}
