/*
  Boards as photographs. A drawing whose picture has been rendered (scripts/coa/boards.mjs) is shown on it: the
  picture holds the board, the chips and the copper, and the layout writes names, values and what is lit over it.
  The picture is found by the drawing itself, so a drawing that is changed has none until it is rendered again.
*/
import type { Drawing } from '../picture.ts'
import { SHOTS } from './shots.gen.ts'

/** What the picture depends on: the places and shapes, not the names. */
export const outline = (d: Drawing, filled: Set<string>) => JSON.stringify([d.cols, d.rows, d.parts.map((p) => [p.shape, p.at, p.hue ?? 0, p.dir ?? 0, filled.has(p.id) ? 1 : 0, p.shape === 'reg' ? (p.name ?? '').length : 0]), d.wires.map((w) => [w.pts, w.bus ? 1 : 0])])

export function benchKey(d: Drawing, filled: Set<string>): string {
  // FNV-1a, twice with other starts: 64 bits in all.
  const s = outline(d, filled)
  return [0x811c9dc5, 0x1b873593].map((h) => {
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
    return (h >>> 0).toString(36)
  }).join('')
}

const known = new Set(SHOTS)
export const shotOf = (d: Drawing, filled: Set<string>): string | undefined => {
  const key = benchKey(d, filled)
  return known.has(key) ? `/coa/boards/${key}.webp` : undefined
}
