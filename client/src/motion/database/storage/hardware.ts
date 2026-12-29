/*
  The hard disk and the SSD that are rendered from code: scripts/dbms/parts/storage.py holds the same sizes and the same camera.
  All sizes in cm: x to the right, y away from us, z up. The camera has no perspective and looks down at 52 degrees.
*/
import type { HardwarePanel } from '../picture.ts'

export type Place = [x: number, y: number, z: number]
/** How high a circle looks that is 1 wide, and how high something looks that stands 1 up. */
export const FLAT = Math.sin((52 * Math.PI) / 180)
const UP = Math.cos((52 * Math.PI) / 180)

/** What the camera sees: left, right, lowest and highest line. */
export const SEEN: Record<HardwarePanel['of'], [number, number, number, number]> = {
  disk: [-0.4, 15.1, -0.5, 9.7],
  ssd: [-0.5, 13.1, -0.6, 4.4],
  flash: [-0.9, 13.7, -1.1, 5],
}
/** A place of the model in cm of the picture: right, and down from its top edge. */
export const seen = (of: HardwarePanel['of'], [x, y, z]: Place): [number, number] => [x - SEEN[of][0], SEEN[of][3] - (y * FLAT + z * UP)]

/* the hard disk */
export const HUB: Place = [4.95, 5.05, 1.62]
export const PIVOT: Place = [11.6, 2.2, 1.78]
const REACH = 5.95
export const TRACKS = 5
/** Track 0 is the outermost. */
export const radius = (track: number) => 4.35 - (track * 2.5) / (TRACKS - 1)
/** Where the head stands over a track: at the arm's length from its pivot, at the track's from the hub. */
export function head(track: number): Place {
  const [dx, dy] = [PIVOT[0] - HUB[0], PIVOT[1] - HUB[1]]
  const d = Math.hypot(dx, dy)
  const r = radius(track)
  const a = (r * r - REACH * REACH + d * d) / (2 * d)
  const h = Math.sqrt(r * r - a * a)
  const [ux, uy] = [dx / d, dy / d]
  return [HUB[0] + ux * a + uy * h, HUB[1] + uy * a - ux * h, HUB[2]]
}
const degrees = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI
/** The angle of the head seen from the hub, counted against the clock from the right. */
export const angle = (track: number) => { const [x, y] = head(track); return degrees(x - HUB[0], y - HUB[1]) }
/** How far the arm is turned with the clock; in its picture it points to the left. */
export const swing = (track: number) => { const [x, y] = head(track); return -((degrees(x - PIVOT[0], y - PIVOT[1]) + 360) % 360 - 180) }

/* inside a flash chip: 4 blocks side by side, 6 pages in each */
export const FLASH = { blocks: 4, pages: 6 }
const [STEP, GAP, W, D, H] = [3.1, 0.56, 2.5, 2.6, 0.36]
/** The outline of the pages `from` to `to` of a block; page 0 lies at the bottom. */
export function pages(block: number, from: number, to: number): Place[] {
  const [x, y] = [0.55 + block * STEP, 0.5]
  const [low, high] = [0.2 + from * GAP, 0.2 + to * GAP + H]
  const front: Place[] = [[x, y, low], [x + W, y, low], [x + W, y, high]]
  // Only the top page shows its upper side.
  return to === FLASH.pages - 1 ? [...front, [x + W, y + D, high], [x, y + D, high], [x, y, high]] : [...front, [x, y, high]]
}
/** The chips of the SSD: their upper sides. */
export const CHIPS = {
  controller: [1.2, 1.1, 2.3, 2.3], memory: [4.1, 1.35, 1.6, 1.8], flash1: [6.3, 0.8, 2.8, 3], flash2: [9.4, 0.8, 2.8, 3],
} as const
export type Chip = keyof typeof CHIPS
