/*
  Boards as photographs. A drawing whose picture has been rendered (scripts/coa/boards.mjs) is shown on it: the
  picture holds the board, the chips and the copper, and the layout writes names, values and what is lit over it.
  The picture is found by the drawing itself, so a drawing that is changed has none until it is rendered again.
*/
import { textWidth } from '../../layout.ts'
import type { BoardPart, Drawing } from '../picture.ts'
import { SHOTS } from './shots.gen.ts'

/** A unit is UNIT px where a drawing just fits, and at most MAX where there is room. */
export const UNIT = 10
const MAX = 12.5
export const scale = (cols: number, width: number) => Math.max(UNIT, Math.min(MAX, width / cols))
/** The narrowest stage there is (PHONE in network/spec.ts). */
export const SMALLEST = 238
/** The board goes on this many units round the drawing; a narrow stage cuts it off at the sides. */
export const RIM = 0.6
/** Which way a value stands in a part, the same through the whole run: beside its name, under it, or alone. */
export type How = 'beside' | 'under' | 'alone' | 'none'

export const BIT = new Set(['switch', 'lamp'])
/** A short name is printed on the key or the lamp itself; a longer one stands beside it. */
export const onKey = (p: BoardPart) => textWidth(p.name ?? '', 10.5, false, 600) <= p.at[2] * UNIT - 8

/** How far the board goes on at the left and at the right: further where a name stands outside the drawing. */
export function rims(d: Drawing): [number, number] {
  let [l, r] = [RIM, RIM]
  for (const p of d.parts) {
    if (!BIT.has(p.shape) || !p.name || onKey(p)) continue
    const room = textWidth(p.name, 12, false, 600) / UNIT + 1.3
    if (p.shape === 'switch') l = Math.max(l, room - p.at[0])
    else r = Math.max(r, p.at[0] + p.at[2] + room - d.cols)
  }
  return [l, r]
}

/** FNV-1a, 32 bits. */
function hash(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(36)
}

/** What stands on the board while some parts are hidden. */
export const without = (d: Drawing, hide: string[] = []): Drawing => (hide.length ? { ...d, parts: d.parts.filter((p) => !hide.includes(p.id)), wires: d.wires.filter((w) => !hide.includes(w.id)) } : d)

/** The places and shapes, and then how the values stand: two drawings that differ only in the second share a board. */
export function benchKey(d: Drawing, how: Map<string, How>, rim = rims(d)): [string, string] {
  const shape = JSON.stringify([d.cols, d.rows, rim, d.parts.map((p) => [p.shape, p.at, p.hue ?? 0, p.dir ?? 0]), d.wires.map((w) => [w.pts, w.bus ? 1 : 0])])
  return [hash(shape) + hash(`${shape}#`), hash(d.parts.map((p) => how.get(p.id)?.[0] ?? '-').join(''))]
}

export function shotOf(d: Drawing, how: Map<string, How>, rim = rims(d)): string | undefined {
  const [shape, values] = benchKey(d, how, rim)
  const has = Object.hasOwn(SHOTS, shape) ? SHOTS[shape] : []
  // A run nobody has rendered, such as a reader's own program: the board with other displays still fits.
  const v = has.includes(values) ? values : has[0]
  return v && `/coa/boards/${shape}-${v}.webp`
}
