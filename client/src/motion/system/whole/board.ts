/* The opened computer of the last chapter: where its parts lie (scripts/coa/parts/system.py), in cm from the top left corner of the picture. */
export interface Rect { x: number; y: number; w: number; h: number }
export interface Board {
  src: string
  size: [w: number, h: number]
  cpu: Rect
  ram: Rect
  ssd: Rect
  /** The open drive; on the tall picture it goes on below the edge. */
  hdd: Rect
  /** The empty desk, where the kernel's lists are shown. */
  desk: Rect
}
export const WIDE: Board = {
  src: 'system/wide', size: [25.2, 15.7],
  cpu: { x: 0.7, y: 4.4, w: 4, h: 4 }, ram: { x: 0.6, y: 0.5, w: 13.3, h: 3.1 }, ssd: { x: 5.6, y: 5.3, w: 8, h: 2.2 }, hdd: { x: 14.5, y: 0.5, w: 10.1, h: 14.7 }, desk: { x: 0.6, y: 8.9, w: 13.3, h: 6.4 },
}
export const TALL: Board = {
  src: 'system/tall', size: [14.6, 20],
  cpu: { x: 0.65, y: 0.4, w: 4, h: 4 }, ram: { x: 0.65, y: 4.8, w: 13.3, h: 3.1 }, ssd: { x: 5.85, y: 1.3, w: 8, h: 2.2 }, hdd: { x: 2.25, y: 13.1, w: 10.1, h: 14.7 }, desk: { x: 0.4, y: 8.1, w: 13.8, h: 4.8 },
}
/** The eight chips of the memory module: the kernel lives in the first. */
export const CHIPS = 8
export const chip = (b: Board, i: number): Rect => ({ x: b.ram.x + 0.45 + i * 1.42 + (i > 3 ? 0.95 : 0), y: b.ram.y + 0.68, w: 1.04, h: 1.26 })
/** The two flash chips of the solid-state disk. */
export const flash = (b: Board, i: number): Rect => ({ x: b.ssd.x + 3.85 + i * 2, y: b.ssd.y + 0.3, w: 1.7, h: 1.6 })
/** The open chip under the lid, "system/core": 10 by 8 units, y down; places are those of computer/beyond/zoom/stops.ts. */
export const CORE = {
  size: [10, 8] as [number, number],
  parts: { work: { x: 0.2, y: 2.65, w: 3.7, h: 1.6 }, regs: { x: 5.5, y: 2.65, w: 1.9, h: 1.6 }, memory: { x: 5.2, y: 4.55, w: 2.2, h: 3 }, call: { x: 5.3, y: 0.2, w: 2.1, h: 2.2 } } satisfies Record<string, Rect>,
  /** Free for the card of the program that runs. */
  card: { x: 0.2, y: 4.55, w: 4.8, h: 3 } as Rect,
}
