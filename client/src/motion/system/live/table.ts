/* The things on the dinner table, made from their outlines. 1 unit is 10 cm. */
import {
  BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, MathUtils, MeshPhysicalMaterial, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { grainy } from '../../three/surface.ts'

/** The table's edge; where the middles of the plates stand; a plate's edge. */
export const R = 5.98
export const RING = R * 0.63
export const PLATE = 1.32

function round(outline: [number, number][], steps = 96): BufferGeometry {
  const g = new LatheGeometry(outline.map(([r, y]) => new Vector2(r, y)), steps)
  // A column that stands on an axis up to a rounding error lets the dark through as a line of specks.
  return g.rotateY(0.013)
}

/** The top: its picture lies on it from above. */
export function top(): BufferGeometry {
  const g = round([[0.001, -0.24], [R - 0.1, -0.24], [R - 0.02, -0.2], [R, -0.12], [R - 0.03, -0.05], [R - 0.1, 0], [4, 0], [2, 0], [0.4, 0], [0, 0]], 160)
  const p = g.getAttribute('position')
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) uv.set([0.5 + p.getX(i) / 12.4, 0.5 - p.getZ(i) / 12.4], i * 2)
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  return g
}
export const plate = () => round([[0.001, 0.015], [0.8, 0.015], [0.86, 0.07], [1.28, 0.17], [PLATE, 0.185], [1.31, 0.205], [1.26, 0.205], [0.9, 0.125], [0.82, 0.075], [0.7, 0.055], [0.001, 0.055]])
export const band = () => round([[1.215, 0.196], [1.235, 0.2035], [1.255, 0.2065]])
export const seat = () => round([[0.001, 0.36], [0.7, 0.36], [0.95, 0.31], [1.06, 0.2], [1.08, 0.06], [1.02, -0.06], [0.9, -0.1], [0.001, -0.1]], 64)

/** Tines to the middle of the table (-z), 20 cm long, its neck bent as on a real fork. */
export function fork(): BufferGeometry {
  const half: [number, number][] = [[0.034, -1], [0.062, -0.96], [0.072, -0.86], [0.052, -0.5], [0.03, -0.1], [0.032, 0.24], [0.06, 0.36], [0.115, 0.45], [0.13, 0.54], [0.13, 0.6]]
  const s = new Shape()
  half.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  for (let k = 3; k >= 0; k--) {
    const x = -0.13 + k * 0.078
    s.lineTo(x + 0.026, 0.62)
    s.lineTo(x + 0.021, 0.95)
    s.lineTo(x + 0.013, 0.99)
    s.lineTo(x + 0.005, 0.95)
    s.lineTo(x, 0.62)
  }
  ;[...half].reverse().forEach(([x, y]) => s.lineTo(-x, y))
  const g = new ExtrudeGeometry(s, { depth: 0.022, bevelThickness: 0.009, bevelSize: 0.007, bevelSegments: 3, steps: 1 })
  g.rotateX(-Math.PI / 2)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const y = -p.getZ(i)
    // Along its length it lies on the handle's end and on the back of the tines.
    const bow = 0.075 * Math.exp(-(((y - 0.2) / 0.34) ** 2)) + 0.03 * MathUtils.smoothstep(y, 0.72, 1)
    p.setY(i, p.getY(i) + bow + 0.01)
  }
  g.computeVertexNormals()
  return g
}

/** Always the same numbers, so that the meal does not change from visit to visit. */
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export function noodles(): BufferGeometry {
  const rnd = dice(4)
  const all: BufferGeometry[] = []
  for (let k = 0; k < 96; k++) {
    const [r, a] = [0.52 * Math.sqrt(rnd()) * (1 - k / 230), rnd() * 6.283]
    let [x, z, d] = [r * Math.cos(a), r * Math.sin(a), rnd() * 6.283]
    const y = 0.09 + 0.2 * (k / 96)
    const turn = (rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 0.3)
    const pts: Vector3[] = []
    for (let i = 0; i < 9; i++) {
      pts.push(new Vector3(x, y + (rnd() - 0.4) * 0.05 - 0.12 * Math.hypot(x, z) ** 2 * (k / 96), z))
      x += 0.12 * Math.cos(d)
      z += 0.12 * Math.sin(d)
      d += turn
      const far = Math.hypot(x, z)
      if (far > 0.68) [x, z] = [(x * 0.68) / far, (z * 0.68) / far]
    }
    all.push(new TubeGeometry(new CatmullRomCurve3(pts), 26, 0.0165, 6))
  }
  return mergeGeometries(all)
}
export function sauce(): BufferGeometry {
  const rnd = dice(9)
  return mergeGeometries(Array.from({ length: 22 }, () => {
    const [a, r, s] = [rnd() * 6.283, 0.24 * Math.sqrt(rnd()), 0.055 + rnd() * 0.05]
    return new SphereGeometry(s, 14, 10).scale(1, 0.55, 1).translate(r * Math.cos(a), 0.315 - r * 0.22, r * Math.sin(a))
  }))
}
export function leaves(): BufferGeometry {
  return mergeGeometries([0.4, 2.3, 4.4].map((a) => new SphereGeometry(0.085, 14, 10).scale(1.15, 0.13, 0.52).rotateX(0.35).rotateY(-a).translate(0.075 * Math.cos(a), 0.375, 0.075 * Math.sin(a))))
}

const matter = (color: number, roughness: number, metalness = 0, more: Partial<MeshPhysicalMaterial> = {}) => new MeshPhysicalMaterial({ color, roughness, metalness, ...more })
export const materials = () => ({
  wood: matter(0xffe9d6, 0.5, 0, { envMapIntensity: 0.32, clearcoat: 0.12, clearcoatRoughness: 0.45 }),
  china: matter(0xcfcdc6, 0.18, 0, { envMapIntensity: 0.75, clearcoat: 0.7, clearcoatRoughness: 0.08 }),
  rim: matter(0x1d2f4e, 0.3),
  steel: grainy(matter(0xd6d9dc, 0.36, 0.82), { grain: 0.001, scale: 30, spread: 0.08 }),
  noodle: matter(0xe2ab4e, 0.4, 0, { clearcoat: 0.35, clearcoatRoughness: 0.3 }),
  sauce: matter(0x9c1f0c, 0.26, 0, { clearcoat: 0.6, clearcoatRoughness: 0.15 }),
  leaf: matter(0x2d6b1c, 0.42),
  leather: grainy(matter(0x2a1d17, 0.55), { grain: 0.02, scale: 14, spread: 0.2 }),
  floor: matter(0x15171b, 0.85),
})
