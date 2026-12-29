/* Where things lie on a chip of beyond/kit/scenes.ts in the live scene: x to the right, y up, z towards the reader; every plate is 10 wide. */
import { FOV, inner, type Cam } from '../../beyond/zoom/camera.ts'
import { STOPS } from '../../beyond/zoom/stops.ts'
import type { Field, Scene } from '../../beyond/kit/scenes.ts'

export type P = [x: number, y: number, z: number]
const rad = (d: number) => (d * Math.PI) / 180

/** A place on a part, u and v from −1 to 1 across it. */
export function onPart(scene: Scene, p: Field, u = 0, v = 0): P {
  const k = 10 / scene.plate[0]
  return [(p.x + (u * p.w) / 2) * k, (p.h ?? 0) * k, (p.z + (v * p.d) / 2) * k]
}

/** Seats of n tokens on one part, in rows that fit its shape. */
export function seats(p: Field, n: number): [u: number, v: number][] {
  const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * p.w) / p.d) + 0.3)))
  const rows = Math.ceil(n / cols)
  return Array.from({ length: n }, (_, i) => [cols === 1 ? 0 : (((i % cols) + 0.5) / cols) * 1.7 - 0.85, rows === 1 ? 0.12 : ((Math.floor(i / cols) + 0.5) / rows) * 1.6 - 0.7])
}

/** From the point that is looked at to the eye, one long. */
function back(c: Cam): P {
  const [a, e] = [rad(c.turn - 90), rad(c.tip)]
  return [Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)]
}

/** The point of the table that a picture taken by this camera shows at x and y percent of its width and height. */
export function under(c: Cam, x: number, y: number): P {
  const [a, e] = [rad(c.turn - 90), rad(c.tip)]
  const t = Math.tan(rad(FOV) / 2)
  const [sx, sy] = [((x - 50) / 50) * (4 / 3) * t, ((50 - y) / 50) * t]
  const b = back(c)
  const right: P = [-Math.sin(a), 0, -Math.cos(a)]
  const up: P = [-Math.cos(a) * Math.sin(e), Math.cos(e), Math.sin(a) * Math.sin(e)]
  const way = b.map((v, k) => -v + right[k] * sx + up[k] * sy)
  const eye: P = [c.at[0] + b[0] * c.far, c.at[2] + b[1] * c.far, -c.at[1] + b[2] * c.far]
  const s = way[1] < -0.02 ? -eye[1] / way[1] : 60
  return [eye[0] + way[0] * s, 0, eye[2] + way[2] * s]
}

/** The pictures of plates cut the front corners off; a live plate is seen whole. */
const ROOM = 1.13

/** Where the eye stands and what it looks at, for a stage as wide as the pictures are; `near` is a piece of the picture. */
export function eyeOf(c: Cam, near?: Scene['near'], room = ROOM): { eye: P; at: P } {
  let at: P = [c.at[0], c.at[2], -c.at[1]]
  let far = c.far * (near ? 1 : room)
  if (near) {
    at = under(c, ((50 - near[0]) / near[2]) * 100, ((50 - near[1]) / near[2]) * 100)
    far = (c.far * 100) / near[2]
  }
  const b = back(c)
  return { at, eye: at.map((v, k) => v + b[k] * far) as P }
}

/** The plate itself, where a scene counts it among its parts. */
export const isPlate = (p: Field, scene: Scene) => p.w * p.d > scene.plate[0] * scene.plate[1] * 0.85
/** Whether a part lies on another one, as a page lies on its block. */
export const inside = (p: Field, scene: Scene) => scene.parts.some((q) => q !== p && !isPlate(q, scene) && q.w * q.d > p.w * p.d * 1.5 && Math.abs(q.x - p.x) < q.w / 2 && Math.abs(q.z - p.z) < q.d / 2)

/** The package stands on the main board as a model of its own. */
export function guestOf(scene: 'board') {
  const { at, scale } = inner(STOPS.findIndex((s) => s.id === scene))
  return { on: 'package', at: [at[0], at[2], -at[1]] as P, scale }
}
