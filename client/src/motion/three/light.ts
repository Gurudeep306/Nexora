/*
  The light of every live 3D figure: a dark room with soft boxes, as a product is photographed. Metal and lacquer need
  something bright to mirror; without it they look like plastic.
*/
import { BackSide, BoxGeometry, Color, DataTexture, Mesh, MeshBasicMaterial, PMREMGenerator, RGBAFormat, Scene, SRGBColorSpace, type Texture, type WebGLRenderer } from 'three'

const LAMPS: { at: [number, number, number]; size: [number, number, number]; tone: [number, number, number]; power: number }[] = [
  { at: [-6, 8, -4], size: [7, 0.1, 4], tone: [1, 0.97, 0.93], power: 11 },
  { at: [3, 7, -10], size: [12, 3, 0.1], tone: [0.86, 0.93, 1], power: 6 },
  { at: [11, 5, 4], size: [0.1, 5, 7], tone: [0.9, 0.95, 1], power: 3.4 },
  { at: [-2, 6, 11], size: [9, 3, 0.1], tone: [1, 0.98, 0.96], power: 2 },
]

export function studio(gl: WebGLRenderer): Texture {
  const room = new Scene()
  const cube = new BoxGeometry(1, 1, 1)
  const wall = new Mesh(cube, new MeshBasicMaterial({ color: new Color(0.05, 0.055, 0.066), side: BackSide }))
  wall.scale.setScalar(30)
  room.add(wall)
  for (const l of LAMPS) {
    const m = new Mesh(cube, new MeshBasicMaterial({ color: new Color(...l.tone).multiplyScalar(l.power) }))
    m.position.set(...l.at)
    m.scale.set(...l.size)
    room.add(m)
  }
  const pm = new PMREMGenerator(gl)
  const t = pm.fromScene(room, 0.025).texture
  pm.dispose()
  room.traverse((o) => { if (o instanceof Mesh) (o.material as MeshBasicMaterial).dispose() })
  cube.dispose()
  return t
}

/** A quiet ground behind everything, a little lighter in the middle of the height. */
export function backdrop(stops: [number, number, number][]): DataTexture {
  const n = 64
  const px = new Uint8Array(n * 4)
  for (let i = 0; i < n; i++) {
    const at = (i / (n - 1)) * (stops.length - 1)
    const k = Math.min(stops.length - 2, Math.floor(at))
    for (let c = 0; c < 3; c++) px[i * 4 + c] = stops[k][c] + (stops[k + 1][c] - stops[k][c]) * (at - k)
    px[i * 4 + 3] = 255
  }
  const t = new DataTexture(px, 1, n, RGBAFormat)
  t.colorSpace = SRGBColorSpace
  t.needsUpdate = true
  return t
}
