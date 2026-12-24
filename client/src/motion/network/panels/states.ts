/*
  A state diagram: named boxes on a grid, arrows between them, and a marker for each machine that runs through it. The boxes never
  move; a marker glides to the state its machine is in. On a narrow stage a box uses its short name.
*/
import { textWidth } from '../../layout.ts'
import type { StatesPanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from './item.ts'

const BOX_H = 28
const ROW = 54
const SIZE = 12
const MARK = 9
const wide = (t: string) => Math.ceil(textWidth(t, SIZE, false, 600)) + 16

interface Box { x: number; y: number; w: number }

/** Where the line from the middle of a box to a point leaves the box. */
function border(b: Box, to: Pt): Pt {
  const [dx, dy] = [to[0] - b.x, to[1] - b.y]
  const k = Math.min(dx ? (b.w / 2 + 2) / Math.abs(dx) : Infinity, dy ? (BOX_H / 2 + 2) / Math.abs(dy) : Infinity)
  return [b.x + dx * k, b.y + dy * k]
}
/** A closed arrow head with its point at `z`, coming from `a`. */
function head(a: Pt, z: Pt): string {
  const l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1
  const [ux, uy] = [(z[0] - a[0]) / l, (z[1] - a[1]) / l]
  const at = (s: number): Pt => [z[0] - ux * 8 - uy * s, z[1] - uy * 8 + ux * s]
  return `${line(at(4), z, at(-4))}Z`
}

export const layout: Layout<StatesPanel> = (steps, width) => {
  const p = steps[0]
  const cols = Math.max(...p.boxes.map((b) => b.at[0])) + 1
  const rows = Math.max(...p.boxes.map((b) => b.at[1])) + 1
  // Column centres so that no two boxes of a row come closer than a gap, and the markers have room beside them.
  const fit = (name: (b: StatesPanel['boxes'][number]) => string) => {
    const half = Array.from({ length: cols }, (_, c) => Math.max(0, ...p.boxes.filter((b) => b.at[0] === c).map((b) => wide(name(b)) / 2)))
    let pitch = 0
    for (let r = 0; r < rows; r++) {
      const row = p.boxes.filter((b) => b.at[1] === r).sort((a, b) => a.at[0] - b.at[0])
      for (let i = 1; i < row.length; i++) pitch = Math.max(pitch, (wide(name(row[i - 1])) / 2 + wide(name(row[i])) / 2 + 12) / (row[i].at[0] - row[i - 1].at[0]))
    }
    return { least: half[0] + half[cols - 1] + pitch * (cols - 1) + 2 * MARK, half, pitch, name }
  }
  const long = fit((b) => b.id)
  const use = long.least <= width ? long : fit((b) => b.short ?? b.id)
  const pitch = cols > 1 ? Math.min(150, Math.max(use.pitch, (width - use.half[0] - use.half[cols - 1] - 2 * MARK) / (cols - 1))) : 0
  const w = use.half[0] + use.half[cols - 1] + pitch * (cols - 1) + 2 * MARK
  const x0 = Math.max(0, (width - w) / 2) + MARK + use.half[0]
  const box = new Map<string, Box>(p.boxes.map((b) => [b.id, { x: x0 + b.at[0] * pitch, y: MARK + BOX_H / 2 + b.at[1] * ROW, w: wide(use.name(b)) }]))

  return {
    need: Math.ceil(use.least),
    h: MARK + BOX_H + (rows - 1) * ROW + 4,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const a of s.arrows) {
        const [f, t] = [box.get(a.a)!, box.get(a.b)!]
        const id = `${a.a}>${a.b}`
        let from: Pt
        let to: Pt
        if (a.bend) {
          // Round the boxes in between, on the outer side.
          const side = f.x < x0 + ((cols - 1) * pitch) / 2 ? -1 : 1
          const [ax, tx] = [f.x + (side * f.w) / 2 + side * 2, t.x + (side * t.w) / 2 + side * 2]
          const out_ = side < 0 ? Math.min(ax, tx) - 16 : Math.max(ax, tx) + 16
          const edge = Math.max(4, Math.min(width - 4, out_))
          from = [edge, t.y]
          to = [tx, t.y]
          out.push({ k: 'path', id, cls: 'nt-state-way', tone: a.tone, d: `M${ax} ${f.y}C${edge} ${f.y} ${edge} ${t.y} ${tx} ${t.y}` })
        } else {
          from = border(f, [t.x, t.y])
          to = border(t, [f.x, f.y])
          out.push({ k: 'path', id, cls: 'nt-state-way', tone: a.tone, d: line(from, to) })
        }
        out.push({ k: 'path', id: `${id}.head`, cls: 'nt-state-head', tone: a.tone, d: head(from, to) })
      }
      for (const b of s.boxes) {
        const at = box.get(b.id)!
        out.push({ k: 'rect', id: b.id, cls: 'nt-state-box', tone: b.tone, x: at.x - at.w / 2, y: at.y - BOX_H / 2, w: at.w, h: BOX_H, r: 5 })
        out.push({ k: 'text', id: `${b.id}.name`, cls: 'nt-state-name', tone: b.tone, x: at.x, y: at.y, t: use.name(p.boxes.find((x) => x.id === b.id)!), anchor: 'middle' })
      }
      // Two markers in one state stand side by side on its upper edge.
      s.markers.forEach((m) => {
        const at = box.get(m.at)!
        const mates = s.markers.filter((o) => o.at === m.at)
        const x = at.x + (mates.length > 1 ? (mates.indexOf(m) ? 1 : -1) * (at.w / 2 - MARK / 2) : (m.side === 'right' ? 1 : -1) * (at.w / 2 - MARK / 2))
        const y = at.y - BOX_H / 2
        out.push({ k: 'rect', id: `at.${m.id}`, cls: 'nt-state-mark', tone: m.tone, x: x - MARK, y: y - MARK, w: 2 * MARK, h: 2 * MARK, r: MARK })
        out.push({ k: 'text', id: `at.${m.id}.name`, cls: 'nt-state-mark-t', tone: m.tone, x, y, t: m.name, anchor: 'middle' })
      })
      return out
    }),
  }
}

export function stateProblems(p: StatesPanel): string[] {
  const ids = new Set(p.boxes.map((b) => b.id))
  return [...p.arrows.flatMap((a) => [a.a, a.b]), ...p.markers.map((m) => m.at)].filter((n) => !ids.has(n)).map((n) => `${p.id}: there is no state ${n}`)
}
