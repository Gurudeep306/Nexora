/*
  Computer Organisation, beyond: how a chip is made (chapter 17). How well a gate holds its channel, what a shifted mask
  does to a connection, what a printer can still resolve, and how many chips of a wafer work. No drawing here.
*/

/* ------------------------------------------------------------- the transistor */

export type Shape = 'flat' | 'fin' | 'sheets'
/** Sides from which the gate holds the channel, and how thick the silicon is that it must hold, in nm. */
export const SHAPES: Record<Shape, { name: string; sides: number; thick: number }> = {
  flat: { name: 'Flat', sides: 1, thick: 8 },
  fin: { name: 'Fin', sides: 3, thick: 8 },
  sheets: { name: 'Sheets', sides: 4, thick: 5 },
}
const [SILICON, OXIDE, SKIN] = [11.7, 3.9, 1]
/** Millivolts below the opening point at which the closed gate stands. */
export const BELOW = 350

/**
 * How far the drain reaches into the channel, in nm (the "natural length"): thin silicon, a thin insulator and more
 * sides make it short. After J.-P. Colinge, Multiple-gate SOI MOSFETs, 2004.
 */
export const reach = (s: Shape) => Math.sqrt((SILICON / (SHAPES[s].sides * OXIDE)) * SHAPES[s].thick * SKIN)
/** Millivolts at the gate for ten times less current. No transistor of this kind does better than 60 at room temperature. */
export const swing = (s: Shape, length: number) => 60 / (1 - 2 * Math.exp(-length / (2 * reach(s))))
/** The share of the open current that still flows when the gate is closed. */
export const leak = (s: Shape, length: number) => 10 ** (-BELOW / swing(s, length))

/** Width that carries current, in nm: the outline of the channel that the gate touches. */
export const finWidth = (fins: number, height: number, thick: number) => fins * (2 * height + thick)
export const sheetWidth = (sheets: number, wide: number, thick: number) => sheets * 2 * (wide + thick)

/* --------------------------------------------------------------- the printing */

/** The finest half pitch in nm: k · wavelength / opening of the optics. */
export const finest = (wavelength: number, opening: number, k = 0.3) => (k * wavelength) / opening

/** The model of scripts/coa/parts/models_fab.py: lines of WIDTH every PITCH, posts of HOLE that should stand on them. */
export const [PITCH, WIDTH, HOLE] = [2, 0.9, 0.8]
export const SHIFTS = [0, 0.5, 1] as const
/** The share of a post that stands on its line when the mask is off by `by`. */
export function touch(by: number): number {
  const over = Math.min(by + HOLE / 2, WIDTH / 2) - Math.max(by - HOLE / 2, -WIDTH / 2)
  return Math.max(0, over) / HOLE
}

/* ------------------------------------------------------------------ the wafer */

export const RADIUS = 150
/** Nothing works in the last millimetres before the rim. */
export const USED = 147
export interface Die { x: number; y: number; w: number; h: number }
/** Chips that lie wholly on the wafer; x and y are the corner in mm from the middle. */
export function dies(w: number, h: number, radius = USED): Die[] {
  const [n, m] = [Math.floor(radius / w) + 1, Math.floor(radius / h) + 1]
  const out: Die[] = []
  for (let j = -m; j < m; j++) for (let i = -n; i < n; i++) {
    const far = Math.max(...[i * w, (i + 1) * w].flatMap((x) => [j * h, (j + 1) * h].map((y) => Math.hypot(x, y))))
    if (far <= radius) out.push({ x: i * w, y: j * h, w, h })
  }
  return out
}

/** A repeatable stream of numbers from 0 to 1. */
export function stream(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Faults spread evenly over the wafer. The first ones stay where they are when more are added. */
export function faults(perCm2: number, seed: number): [x: number, y: number][] {
  const r = stream(seed)
  const n = Math.round(perCm2 * Math.PI * (RADIUS / 10) ** 2)
  return Array.from({ length: n }, () => { const [d, a] = [RADIUS * Math.sqrt(r()), 2 * Math.PI * r()]; return [d * Math.cos(a), d * Math.sin(a)] })
}
export const hit = (d: Die, at: [number, number][]) => at.some(([x, y]) => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h)
/** The share that works when faults fall like rain: e^(−area · density), area in mm². */
export const good = (area: number, perCm2: number) => Math.exp((-area / 100) * perCm2)
/** Murphy's rule: faults come in clusters, so large chips do a little better than e^(−A·D). */
export const clustered = (area: number, perCm2: number) => { const x = (area / 100) * perCm2; return x ? ((1 - Math.exp(-x)) / x) ** 2 : 1 }
/** Contacts on a square millimetre when they stand `pitch` µm apart in both directions. */
export const contacts = (pitch: number) => (1000 / pitch) ** 2
