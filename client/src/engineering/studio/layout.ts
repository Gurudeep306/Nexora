/*
  Where each block sits on the Studio's canvas. The system view places parts
  on a grid (Nexora Motion's `system` kind); the grid comes from ELK's
  layered layout (adapters/layout.ts, spike S7), with requests flowing left
  to right in the order they meet the parts. Before ELK has loaded (it is
  fetched with the first system view), and wherever it can't run, a simple
  layered placement stands in (`simpleGrid`), so the canvas never waits.
*/
import { layered, type LayoutResult } from '../adapters/layout.ts'
import type { StudioDesign } from './design.ts'

export type Grid = Record<string, [number, number]>

/** The size every part is laid out at (Nexora Motion's part shape, with its name). */
export const PART_BOX = { width: 120, height: 96 }

/** ELK positions as grid cells: one column per layer, rows in half steps. */
export function gridOf(pos: LayoutResult): Grid {
  const ids = Object.keys(pos)
  if (!ids.length) return {}
  const xs = [...new Set(ids.map((id) => Math.round(pos[id].x)))].sort((a, b) => a - b)
  const minY = Math.min(...ids.map((id) => pos[id].y))
  const rowH = PART_BOX.height + 40
  const out: Grid = {}
  for (const id of ids) out[id] = [xs.indexOf(Math.round(pos[id].x)), Math.round(((pos[id].y - minY) / rowH) * 2) / 2]
  return out
}

/** A quick layered placement: a block's column is its longest request path from the users; rows in the design's order. */
export function simpleGrid(d: StudioDesign): Grid {
  const col = new Map<string, number>()
  for (const b of d.blocks) col.set(b.id, 0)
  const known = new Set(d.blocks.map((b) => b.id))
  const links = d.links.filter((l) => known.has(l.from) && known.has(l.to))
  // longest path, at most as many rounds as blocks (the design has no loops once problems() passes; this stays bounded either way)
  for (let round = 0; round < d.blocks.length; round++) {
    let moved = false
    for (const l of links) {
      const c = (col.get(l.from) ?? 0) + 1
      if (c > (col.get(l.to) ?? 0) && c < d.blocks.length) {
        col.set(l.to, c)
        moved = true
      }
    }
    if (!moved) break
  }
  const rows = new Map<number, number>()
  const out: Grid = {}
  for (const b of d.blocks) {
    const c = col.get(b.id) ?? 0
    const r = rows.get(c) ?? 0
    rows.set(c, r + 1)
    out[b.id] = [c, r]
  }
  return out
}

/** The canvas grid from ELK. */
export async function elkGrid(d: StudioDesign): Promise<Grid> {
  const pos = await layered({
    nodes: d.blocks.map((b) => ({ id: b.id, ...PART_BOX })),
    edges: d.links.map((l, i) => ({ id: `e${i}`, from: l.from, to: l.to })),
  })
  return gridOf(pos)
}
