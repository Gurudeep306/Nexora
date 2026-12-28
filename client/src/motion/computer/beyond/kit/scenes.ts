/*
  Flat pictures of silicon on which a lab puts names, lights and tokens: which picture, seen from where, and which part
  lies where. Two of them are stops of the zoom; the others are plates of their own, rendered by
  scripts/coa/parts/models_gpu.py and models_mem.py from exactly these numbers (through scripts/coa/stops.mjs). No React here.
  x to the right, z towards the reader, in units of the plate.
*/
import { REST, type Cam } from '../zoom/camera.ts'
import { STOPS } from '../zoom/stops.ts'

export interface Field { id: string; x: number; z: number; w: number; d: number; h?: number; /** What it is made of: see faces.py. */ of?: [kind: 'logic' | 'sram' | 'analog', tint: string] }
export interface Scene { src: string; plate: [w: number, d: number]; cam: Cam; parts: Field[]; /** Only this piece of the picture is shown: left, top and width in percent of the stage. */ near?: [number, number, number] }

const times = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))
const stop = (id: string, near?: Scene['near']): Scene => {
  const i = STOPS.findIndex((s) => s.id === id)
  return { src: `/coa/zoom/rest-${i}.webp`, plate: STOPS[i].plate as [number, number], cam: REST[i], parts: STOPS[i].parts.map((p) => ({ ...p, h: p.y + p.h })), near }
}
const flat = (name: string, plate: Scene['plate'], cam: Partial<Cam>, parts: Field[], folder = 'gpu'): Scene => ({ src: `/coa/${folder}/${name}.webp`, plate, cam: { at: [0, 0, 0], far: 16.5, turn: -10, tip: 64, power: 0.5, ...cam }, parts })

/** Sixteen groups of lanes on one chip, eight on each side of the shared cache. */
export const GROUPS = 16
/** The lanes of one group, in rows of eight. */
export const LANES = 32

/** The rows of a memory bank that are drawn, the blocks of a flash chip and the pages in each. */
export const ROWS = 8
export const BLOCKS = 12
export const PAGES = 8

export const SCENES = {
  core: stop('core'),
  /** The camera goes near the CPU cores, at the upper left. */
  chip: stop('chip', [-4, -14, 152]),
  whole: stop('chip'),
  gpu: flat('gpu', [10, 8], {}, [
    ...times(GROUPS, (i): Field => ({ id: `g${i}`, x: [-3.6, -1.76, 1.76, 3.6][i % 4], z: -2.62 + Math.floor(i / 4) * 1.75, w: 1.68, d: 1.6, of: ['logic', 'gpu'] })),
    { id: 'front', x: 0, z: -2.75, w: 1.5, d: 1.35, of: ['logic', 'big'] },
    { id: 'cache', x: 0, z: 0.8, w: 1.5, d: 5.4, of: ['sram', 'sram'] },
    { id: 'mem0', x: -4.72, z: 0, w: 0.36, d: 7.2, of: ['analog', 'io'] }, { id: 'mem1', x: 4.72, z: 0, w: 0.36, d: 7.2, of: ['analog', 'io'] },
    { id: 'bus', x: 0, z: 3.74, w: 8.6, d: 0.32, of: ['analog', 'media'] }, { id: 'screen', x: 0, z: -3.72, w: 8.6, d: 0.32, of: ['analog', 'npu'] },
  ]),
  lanes: flat('lanes', [10, 8], {}, [
    { id: 'icache', x: -3.7, z: -3.15, w: 2.3, d: 1.25, of: ['sram', 'sram'] },
    { id: 'warps', x: 0, z: -3.15, w: 4.8, d: 1.25, of: ['logic', 'small'] },
    { id: 'order', x: 3.7, z: -3.15, w: 2.3, d: 1.25, of: ['logic', 'big'] },
    { id: 'regs', x: 0, z: -1.75, w: 9.7, d: 1.3, of: ['sram', 'npu'] },
    ...times(LANES, (i): Field => ({ id: `l${i}`, x: ((i % 8) - 3.5) * 1.22, z: -0.68 + Math.floor(i / 8) * 0.74, w: 1.14, d: 0.66, of: ['logic', 'gpu'] })),
    { id: 'load', x: 0, z: 2.27, w: 9.7, d: 0.5, of: ['logic', 'media'] },
    { id: 'near', x: -1.6, z: 3.2, w: 6.5, d: 1.15, of: ['sram', 'sram'] },
    { id: 'texture', x: 3.35, z: 3.2, w: 3, d: 1.15, of: ['logic', 'big'] },
  ]),
  grid: flat('grid', [10, 5.4], { at: [0, 0.1, 0], far: 14.3, turn: -6, tip: 66 }, [
    ...times(27, (i): Field => ({ id: `c${Math.floor(i / 9)}-${i % 9}`, x: -4.28 + (i % 9) * 0.94, z: -0.98 + Math.floor(i / 9) * 0.98, w: 0.86, d: 0.9, of: ['logic', 'gpu'] })),
    { id: 'in', x: -0.52, z: -2.05, w: 8.38, d: 0.8, of: ['sram', 'sram'] },
    { id: 'weights', x: -0.52, z: 2.06, w: 8.38, d: 0.8, of: ['sram', 'small'] },
    ...times(3, (i): Field => ({ id: `s${i}`, x: 4.3, z: -0.98 + i * 0.98, w: 1, d: 0.9, of: ['sram', 'npu'] })),
  ]),
  /** The processor in its package, with the main memory beside it. */
  board: stop('board'),
  package: stop('package'),
  /** One bank of a memory chip: rows of cells, and the row buffer below them. */
  bank: flat('bank', [10, 8], {}, [
    { id: 'pick', x: -4.52, z: -0.95, w: 0.6, d: 5.6, of: ['logic', 'big'] },
    ...times(ROWS, (i): Field => ({ id: `r${i}`, x: 0.36, z: -3.4 + i * 0.7, w: 8.9, d: 0.62, of: ['sram', 'sram'] })),
    { id: 'buffer', x: 0.36, z: 2.28, w: 8.9, d: 0.62, of: ['logic', 'npu'] },
    { id: 'choose', x: 0.36, z: 2.92, w: 8.9, d: 0.42, of: ['logic', 'gpu'] },
    { id: 'out', x: 0.36, z: 3.5, w: 8.9, d: 0.5, of: ['analog', 'media'] },
    { id: 'pump', x: -4.52, z: 2.9, w: 0.6, d: 1.7, of: ['analog', 'io'] },
  ], 'mem'),
  /** A flash chip: blocks of pages, and the page buffer below them. */
  flash: flat('flash', [10, 8], {}, [
    ...times(BLOCKS, (b): Field => ({ id: `b${b}`, x: -3.63 + (b % 4) * 2.42, z: -2.72 + Math.floor(b / 4) * 2.14, w: 2.3, d: 2.02, of: ['logic', 'sea'] })),
    ...times(BLOCKS * PAGES, (i): Field => {
      const [b, k] = [Math.floor(i / PAGES), i % PAGES]
      return { id: `p${b}-${k}`, x: -3.63 + (b % 4) * 2.42 + ((k % 4) - 1.5) * 0.55, z: -2.72 + Math.floor(b / 4) * 2.14 + (k < 4 ? -0.47 : 0.47), w: 0.5, d: 0.86, of: ['sram', 'gpu'] }
    }),
    { id: 'buffer', x: 0, z: 3.0, w: 9.6, d: 0.5, of: ['sram', 'npu'] },
    { id: 'control', x: 0, z: 3.58, w: 9.6, d: 0.44, of: ['logic', 'big'] },
  ], 'mem'),
  /** Four drives in a case, each with four chips; their pictures pulled out are in bay-out.webp. */
  bay: flat('bay', [10, 9], { at: [0.05, -0.7, 0], far: 16.2, turn: -6, tip: 57 }, times(4, (d): Field[] => [
    { id: `d${d}`, x: (d - 1.5) * 2.34, z: -0.5, w: 2.1, d: 5.1, h: 0.62 },
    ...times(4, (r): Field => ({ id: `d${d}r${r}`, x: (d - 1.5) * 2.34, z: -2.3 + r * 1.06, w: 1.42, d: 0.84, h: 0.6 })),
  ]).flat(), 'safe'),
  /** Two processors on one board, each with its own memory. */
  sockets: flat('sockets', [10, 7.5], { at: [0, 0, 0], far: 15.8, turn: -8, tip: 56 }, [
    { id: 'mem1', x: -3.95, z: 0, w: 1.75, d: 4.4, h: 0.95 },
    { id: 'cpu1', x: -1.5, z: 0, w: 1.9, d: 2.3, h: 0.32 },
    { id: 'link', x: 0, z: 0, w: 1.0, d: 0.9, h: 0.06 },
    { id: 'cpu2', x: 1.5, z: 0, w: 1.9, d: 2.3, h: 0.32 },
    { id: 'mem2', x: 3.95, z: 0, w: 1.75, d: 4.4, h: 0.95 },
  ], 'safe'),
} satisfies Record<string, Scene>
export type SceneId = keyof typeof SCENES
