/*
  An ER diagram in Chen's notation. Places are columns and rows; the panel finds the distances. Where the stage is too narrow it uses
  the `small` places, or lets columns and rows change places.
*/
import type { ErLink, ErNode, ErPanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import { missing, oval, sans } from './shape.ts'

const box = (p: ErNode['part']) => p === 'entity' || p === 'weak'
const diamond = (p: ErNode['part']) => p === 'rel' || p === 'idrel'
/** Half the width and half the height of a symbol. */
function half(n: ErNode): Pt {
  const w = sans(n.name, box(n.part) ? 12.5 : 12, box(n.part) ? 600 : 500)
  if (box(n.part)) return [Math.max(26, w / 2 + 11), 16]
  if (diamond(n.part)) return [Math.max(30, w / 2 + 20), 23]
  if (n.part === 'isa') return [22, 16]
  return [Math.max(18, w / 2 + 10), 14]
}
interface Spot { x: number; y: number; hw: number; hh: number; n: ErNode }

/** Where the line towards a point leaves the symbol. */
function edge(s: Spot, to: Pt): Pt {
  const [dx, dy] = [to[0] - s.x, to[1] - s.y]
  if (!dx && !dy) return [s.x, s.y]
  let k: number
  if (box(s.n.part) || s.n.part === 'isa') k = Math.min(dx ? s.hw / Math.abs(dx) : Infinity, dy ? s.hh / Math.abs(dy) : Infinity)
  else if (diamond(s.n.part)) k = 1 / (Math.abs(dx) / s.hw + Math.abs(dy) / s.hh)
  else k = 1 / Math.hypot(dx / s.hw, dy / s.hh)
  return [s.x + dx * Math.min(1, k), s.y + dy * Math.min(1, k)]
}

function plan(nodes: ErNode[], links: ErLink[], width: number, at: (n: ErNode) => Pt) {
  const cols = [...new Set(nodes.map((n) => at(n)[0]))].sort((a, b) => a - b)
  const rows = [...new Set(nodes.map((n) => at(n)[1]))].sort((a, b) => a - b)
  const label = Math.max(0, ...links.map((l) => (l.label ? sans(l.label) : 0)))
  // Two symbols of one row keep a gap; the unit is the distance of two whole columns.
  const units = (gap: number) => {
    let unit = 0
    for (const r of rows) {
      const row = nodes.filter((n) => at(n)[1] === r).sort((a, b) => at(a)[0] - at(b)[0])
      for (let i = 1; i < row.length; i++) {
        const linked = links.some((l) => [l.a, l.b].includes(row[i].id) && [l.a, l.b].includes(row[i - 1].id))
        unit = Math.max(unit, (half(row[i])[0] + half(row[i - 1])[0] + (linked ? Math.max(gap, label + 12) : 8)) / (at(row[i])[0] - at(row[i - 1])[0]))
      }
    }
    return unit
  }
  const span = cols[cols.length - 1] - cols[0]
  // The outer edges, seen from the first and the last column.
  const reach = (unit: number) => {
    const xs = nodes.map((n) => [(at(n)[0] - cols[0]) * unit - half(n)[0], (at(n)[0] - cols[0]) * unit + half(n)[0]])
    return [Math.min(...xs.map((x) => x[0])), Math.max(...xs.map((x) => x[1]))]
  }
  const least = units(16)
  const [l0, r0] = reach(least)
  const need = r0 - l0
  const unit = span ? Math.max(least, Math.min(least * 1.5, least + (width - need) / span)) : 0
  const [l, r] = reach(unit)
  const left = Math.max(0, (width - (r - l)) / 2) - l
  let pitch = 46
  for (let i = 1; i < rows.length; i++) {
    const tall = (v: number) => Math.max(...nodes.filter((n) => at(n)[1] === rows[i - 1 + v]).map((n) => half(n)[1]))
    const upright = links.some((k) => k.label && nodes.some((n) => n.id === k.a && [rows[i], rows[i - 1]].includes(at(n)[1])) && nodes.some((n) => n.id === k.b && [rows[i], rows[i - 1]].includes(at(n)[1])))
    pitch = Math.max(pitch, (tall(0) + tall(1) + (upright ? 30 : 16)) / (rows[i] - rows[i - 1]))
  }
  const up = Math.max(...nodes.map((n) => half(n)[1] - (at(n)[1] - rows[0]) * pitch))
  const down = Math.max(...nodes.map((n) => (at(n)[1] - rows[0]) * pitch + half(n)[1]))
  const spots = new Map<string, Spot>(nodes.map((n) => [n.id, { x: left + (at(n)[0] - cols[0]) * unit, y: up + 2 + (at(n)[1] - rows[0]) * pitch, hw: half(n)[0], hh: half(n)[1], n }]))
  return { need, spots, h: up + down + 4 }
}

const rect = (s: Spot, d: number) => `${line([s.x - s.hw + d, s.y - s.hh + d], [s.x + s.hw - d, s.y - s.hh + d], [s.x + s.hw - d, s.y + s.hh - d], [s.x - s.hw + d, s.y + s.hh - d])}Z`
const rhomb = (s: Spot, d: number) => `${line([s.x - s.hw + d * 1.7, s.y], [s.x, s.y - s.hh + d * 1.2], [s.x + s.hw - d * 1.7, s.y], [s.x, s.y + s.hh - d * 1.2])}Z`

export const layout: Layout<ErPanel> = (steps, width) => {
  // Every node of the run has its place from the first step on; a longer name later keeps the room it needs.
  const nodes = new Map<string, ErNode>()
  for (const n of steps.flatMap((s) => s.nodes)) if (!nodes.has(n.id) || half(n)[0] > half(nodes.get(n.id)!)[0]) nodes.set(n.id, n)
  const all = [...nodes.values()]
  const links = steps.flatMap((s) => s.links)
  const flat = plan(all, links, width, (n) => n.at)
  const { need, spots, h } = flat.need <= width ? flat : plan(all, links, width, all.some((n) => n.small) ? (n) => n.small ?? n.at : (n) => [n.at[1], n.at[0]])

  return {
    need: Math.ceil(need), h,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const l of s.links) {
        const [a, b] = [spots.get(l.a)!, spots.get(l.b)!]
        const [p, q] = [edge(a, [b.x, b.y]), edge(b, [a.x, a.y])]
        const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
        const [ux, uy] = [(q[0] - p[0]) / len, (q[1] - p[1]) / len]
        const id = `l.${l.a}.${l.b}`
        const by = (d: number): string => line([p[0] - uy * d, p[1] + ux * d], [q[0] - uy * d, q[1] + ux * d])
        if (l.total) out.push({ k: 'path', id, cls: 'db-link', tone: l.tone, d: by(-2) }, { k: 'path', id: `${id}.2`, cls: 'db-link', tone: l.tone, d: by(2) })
        else out.push({ k: 'path', id, cls: 'db-link', tone: l.tone, d: by(0) })
        if (l.label) {
          const w = sans(l.label)
          const far = Math.min(len / 2, 9 + Math.abs(ux) * (w / 2))
          const off = 10 + Math.abs(uy) * (w / 2 - 3)
          const c: Pt = [p[0] + ux * far - Math.abs(uy) * -off, p[1] + uy * far - Math.abs(ux) * 10]
          out.push({ k: 'text', id: `${id}.label`, cls: 'db-card', tone: l.tone, x: Math.min(width - w / 2, c[0]), y: c[1], t: l.label, anchor: 'middle' })
        }
      }
      for (const n of s.nodes) {
        const at = { ...spots.get(n.id)!, n }
        const id = `n.${n.id}`
        const from = n.from && `n.${n.from}`
        const cls = `db-er db-er-${box(n.part) ? 'entity' : diamond(n.part) ? 'rel' : n.part === 'isa' ? 'isa' : 'attr'}${n.part === 'derived' ? ' db-dashed' : ''}`
        const shape = (d: number) => (box(n.part) ? rect(at, d) : diamond(n.part) ? rhomb(at, d) : n.part === 'isa' ? `${line([at.x, at.y - at.hh], [at.x + at.hw, at.y + at.hh], [at.x - at.hw, at.y + at.hh])}Z` : oval(at.x, at.y, at.hw - d, at.hh - d))
        out.push({ k: 'path', id, cls, tone: n.tone, d: shape(0) })
        if (['weak', 'idrel', 'multi'].includes(n.part)) out.push({ k: 'path', id: `${id}.in`, cls: 'db-er-in', tone: n.tone, d: shape(3.5) })
        const y = n.part === 'isa' ? at.y + 5 : at.y
        out.push({ k: 'text', id: `${id}.name`, cls: box(n.part) ? 'db-er-name' : 'db-er-word', tone: n.tone, x: at.x, y, t: n.name, anchor: 'middle', from: from && `${s.id}.${from}.name` })
        if (n.part === 'key' || n.part === 'partial') {
          const w = sans(n.name, 12, 500) / 2
          out.push({ k: 'path', id: `${id}.under`, cls: n.part === 'key' ? 'db-under' : 'db-under db-dots', tone: n.tone, d: line([at.x - w, at.y + 7.5], [at.x + w, at.y + 7.5]) })
        }
      }
      return out
    }),
  }
}

export function erProblems(p: ErPanel): string[] {
  const out = missing(p.links.flatMap((l) => [l.a, l.b]), p.nodes.map((n) => n.id)).map((m) => `${p.id}: a line goes to “${m}”, which is not in the diagram`)
  const places = p.nodes.map((n) => n.at.join())
  if (new Set(places).size < places.length) out.push(`${p.id}: two symbols stand at one place`)
  return out
}
