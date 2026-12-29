/* Nodes on a ring, or at given places, with arrows. Two arrows between the same two nodes bend away from each other. */
import type { GraphPanel } from '../picture.ts'
import type { Item, Layout, Pt } from '../../network/panels/item.ts'
import { curve, head, missing, sans } from './shape.ts'

const R = 17

export const layout: Layout<GraphPanel> = (steps, width) => {
  const nodes = new Map(steps.flatMap((s) => s.nodes).map((n) => [n.id, n]))
  const all = [...nodes.values()]
  const r = Math.max(R, ...all.map((n) => sans(n.name ?? n.id) / 2 + 7))
  const spots = new Map<string, Pt>()
  const label = Math.max(0, ...steps.flatMap((s) => s.edges.map((e) => sans(e.label ?? '', 11.5))))
  let h: number
  let need: number
  if (all.every((n) => n.at)) {
    const cols = Math.max(...all.map((n) => n.at![0]))
    const rows = Math.max(...all.map((n) => n.at![1]))
    need = 2 * r + cols * (2 * r + Math.max(26, label + 14)) + 4
    const dx = cols ? Math.min(130, (width - 2 * r - 4) / cols) : 0
    const x0 = (width - cols * dx) / 2
    all.forEach((n) => spots.set(n.id, [x0 + n.at![0] * dx, r + 14 + n.at![1] * 74]))
    h = 2 * r + rows * 74 + 28
  } else {
    const n = all.length
    const ring = n < 2 ? 0 : Math.max(46, Math.min(84, (r * 2 + 34) / (2 * Math.sin(Math.PI / n)), width / 2 - r - 10))
    need = 2 * (Math.max(46, Math.min(84, (r * 2 + 20) / (2 * Math.sin(Math.PI / Math.max(2, n))))) + r)
    // Two nodes stand beside each other, three and more start at the top.
    const start = n === 2 ? Math.PI : -Math.PI / 2
    const pts = all.map((_, i): Pt => [ring * Math.cos(start + (2 * Math.PI * i) / n), ring * Math.sin(start + (2 * Math.PI * i) / n)])
    const [y0, y1] = [Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))]
    all.forEach((m, i) => spots.set(m.id, [width / 2 + pts[i][0], pts[i][1] - y0 + r + 20]))
    h = y1 - y0 + 2 * r + 40
  }
  const mid: Pt = [width / 2, h / 2]
  return {
    need, h,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const e of s.edges) {
        const [a, b] = [spots.get(e.a)!, spots.get(e.b)!]
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
        const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]
        // The bend is there from the start when the other direction comes later, so that nothing moves then.
        const both = steps.some((t) => t.edges.some((o) => o.a === e.b && o.b === e.a))
        const bow = both ? 0.42 : 0
        const turn = (sign: number): Pt => {
          const c = Math.cos(bow)
          const d = Math.sin(bow) * sign
          return [ux * c + uy * d, uy * c - ux * d]
        }
        const [go, come] = [turn(1), turn(-1)]
        const p: Pt = [a[0] + go[0] * (r + 1), a[1] + go[1] * (r + 1)]
        const q: Pt = [b[0] - come[0] * (r + 2), b[1] - come[1] * (r + 2)]
        const m = Math.hypot(q[0] - p[0], q[1] - p[1]) / 3
        const [c1, c2]: Pt[] = [[p[0] + go[0] * m, p[1] + go[1] * m], [q[0] - come[0] * m, q[1] - come[1] * m]]
        const id = `e.${e.a}>${e.b}`
        out.push({ k: 'path', id, cls: 'db-arrow db-strong', tone: e.tone, d: curve(p, c1, c2, q) }, { k: 'path', id: `${id}.head`, cls: 'db-head', tone: e.tone, d: head(c2, q, 8) })
        if (e.label) {
          const at: Pt = [(p[0] + 3 * c1[0] + 3 * c2[0] + q[0]) / 8, (p[1] + 3 * c1[1] + 3 * c2[1] + q[1]) / 8]
          // Outside the ring, or on the outer side of its own bend.
          let [nx, ny] = [uy, -ux]
          if (!both && nx * (at[0] - mid[0]) + ny * (at[1] - mid[1]) < 0) [nx, ny] = [-nx, -ny]
          const off = 9 + (Math.abs(nx) * sans(e.label, 11.5)) / 2
          out.push({ k: 'text', id: `${id}.label`, cls: 'nt-label', tone: e.tone, x: Math.max(sans(e.label, 11.5) / 2, Math.min(width - sans(e.label, 11.5) / 2, at[0] + nx * off)), y: at[1] + ny * 10, t: e.label, anchor: 'middle' })
        }
      }
      for (const n of s.nodes) {
        const [x, y] = spots.get(n.id)!
        out.push({ k: 'rect', id: `n.${n.id}`, cls: 'db-round', x: x - r, y: y - r, w: 2 * r, h: 2 * r, r, tone: n.tone }, { k: 'text', id: `n.${n.id}.name`, cls: 'db-round-t', x, y, t: n.name ?? n.id, anchor: 'middle', tone: n.tone })
      }
      return out
    }),
  }
}

export const graphProblems = (p: GraphPanel): string[] => missing(p.edges.flatMap((e) => [e.a, e.b]), p.nodes.map((n) => n.id)).map((m) => `${p.id}: an arrow names ${m}, which is not a node`)
