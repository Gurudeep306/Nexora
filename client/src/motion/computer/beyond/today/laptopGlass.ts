/* Where the screen and the keys of the rendered laptop lie in its picture (../zoom/camera.ts, scripts/coa/parts/models_laptop.py). */
import { REST, seen, type P3 } from '../zoom/camera.ts'

export const PIC = { src: '/coa/zoom/lift-0.webp', w: 1440, h: 1080 }
/** The piece of the picture that is shown: left, top and width. The table around the laptop is left out. */
export const NEAR = [150, 6, 1130] as const
type P2 = [x: number, y: number]
const px = ([x, y, z]: P3): P2 => {
  const s = seen(REST[0], [x / 1.5, y / 1.5, z / 1.5])
  return [PIC.w / 2 + (s.x * PIC.h) / 2, PIC.h / 2 + (s.y * PIC.h) / 2]
}
const LEAN = (18 * Math.PI) / 180
/** A point of the lit screen: from its left edge and from its lower edge, in the units of the model. */
const onGlass = (x: number, up: number): P2 => {
  const [y, z] = [-0.078, 0.42 + up]
  return px([x - 7.2, 4.95 + y * Math.cos(LEAN) + z * Math.sin(LEAN), 0.62 - y * Math.sin(LEAN) + z * Math.cos(LEAN)])
}
/** The page that is laid over the screen, in its own pixels. */
export const PAGE = { w: 1120, h: 700 }

/** The matrix that lays a page of w × h pixels on four corners: upper left, upper right, lower right, lower left. */
export function lay(w: number, h: number, [a, b, c, d]: P2[]): string {
  const [dx1, dy1, dx2, dy2] = [b[0] - c[0], b[1] - c[1], d[0] - c[0], d[1] - c[1]]
  const [sx, sy] = [a[0] - b[0] + c[0] - d[0], a[1] - b[1] + c[1] - d[1]]
  const den = dx1 * dy2 - dx2 * dy1
  const [g, k] = [(sx * dy2 - dx2 * sy) / den, (dx1 * sy - sx * dy1) / den]
  const m = [b[0] - a[0] + g * b[0], d[0] - a[0] + k * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + k * d[1], a[1]]
  return `matrix3d(${[m[0] / w, m[3] / w, 0, g / w, m[1] / h, m[4] / h, 0, k / h, 0, 0, 1, 0, m[2], m[5], 0, 1].map((n) => Number(n.toFixed(9))).join()})`
}
export const CORNERS: P2[] = [onGlass(0, 9), onGlass(14.4, 9), onGlass(14.4, 0), onGlass(0, 0)]
export const GLASS = lay(PAGE.w, PAGE.h, CORNERS)

const ROWS = ['`1234567890-=', 'QWERTYUIOP[]\\', "ASDFGHJKL;'", 'ZXCVBNM,./']
/** The first key of each row before the letters, and the sum of all keys in the row, in widths of one key. */
const LEAD = [[0, 14.6, 14], [1.6, 14.6, 14], [1.9, 14.8, 13], [2.45, 14.9, 12]]
/** The middle of a key and its width, in the units of the model. */
export function keySpot(letter: string): { x: number; y: number; w: number } | null {
  const r = ROWS.findIndex((row) => row.includes(letter))
  if (r < 0 || !letter) return null
  const [lead, sum, n] = LEAD[r]
  const w = (12.3 - 0.07 * (n - 1)) / sum
  return { x: -6.15 + (lead ? lead * w + 0.07 : 0) + ROWS[r].indexOf(letter) * (w + 0.07) + w / 2, y: 3.12 - 0.78 * r, w }
}
/** The upper face of a key as four corners, by its letter. */
export function keyFace(letter: string): P2[] | null {
  const k = keySpot(letter)
  if (!k) return null
  const [a, b] = [k.w / 2, 0.355]
  return ([[-a, b], [a, b], [a, -b], [-a, -b]] as const).map(([u, v]) => px([k.x + u, k.y + v, 0.695]))
}
export const LETTERS = ROWS.join('').replace(/[^A-Z0-9]/g, '')
