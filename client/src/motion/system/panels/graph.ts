/* Things with arrows between them. The things never move; an arrow that would run through one of them goes round it. */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import type { GraphPanel } from '../picture.ts'

const H = 30
const TAG = 18
const name = (t: string) => Math.max(38, textWidth(t, 13, true, 600) + 18)
const tag = (t: string) => textWidth(t, 11, true, 600) + 10
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** A point of the curve with one control point. */
const on = (a: Pt, c: Pt, b: Pt, t: number): Pt => [mix(mix(a[0], c[0], t), mix(c[0], b[0], t), t), mix(mix(a[1], c[1], t), mix(c[1], b[1], t), t)]

export const layout: Layout<GraphPanel> = (steps, width) => {
  const g = steps[0]
  const tags = new Map<string, number>()
  for (const s of steps) for (const e of s.edges) if (e.label) tags.set(e.id, Math.max(tags.get(e.id) ?? 0, tag(e.label)))
  const plan = (turned: boolean) => {
    const says = (n: GraphPanel['nodes'][number]) => (turned ? n.short ?? n.name : n.name)
    const w = new Map(g.nodes.map((n) => [n.id, name(says(n))]))
    const at = g.nodes.map((n): Pt => (turned ? [n.at[1], n.at[0]] : n.at))
    const [cols, rows] = [0, 1].map((k) => Math.max(...at.map((p) => p[k])) + 1)
    // Neighbours in a row need room for both and for the word on the arrow between them.
    const word = (a: string, b: string) => Math.max(0, ...steps.flatMap((s) => s.edges).filter((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a)).map((e) => tags.get(e.id) ?? 0))
    const least = Math.max(0, ...g.nodes.flatMap((n, i) => g.nodes.flatMap((m, k) => {
      if (at[i][1] !== at[k][1] || at[k][0] <= at[i][0] || at.some((p) => p[1] === at[i][1] && p[0] > at[i][0] && p[0] < at[k][0])) return []
      const l = word(n.id, m.id)
      return [((w.get(n.id)! + w.get(m.id)!) / 2 + (turned ? Math.max(14, l + 6) : l + 34)) / (at[k][0] - at[i][0])]
    })))
    const end = (c: number) => Math.max(...g.nodes.filter((_, i) => at[i][0] === c).map((n) => w.get(n.id)!), 38) / 2
    const [l, r] = [end(0), end(cols - 1)]
    const need = l + r + least * (cols - 1) + 8
    const px = cols > 1 ? Math.max(least, Math.min(150, (width - l - r - 8) / (cols - 1))) : 0
    const both = steps.some((s) => s.edges.some((e) => s.edges.some((x) => x.a === e.b && x.b === e.a && (e.label || x.label))))
    const py = turned ? H + (both ? 74 : 50) : H + (tags.size ? 52 : 36)
    const x0 = Math.max(l + 4, (width - px * (cols - 1) + l - r) / 2)
    return { need, h: py * (rows - 1) + H + 28, w, says, spots: new Map(g.nodes.map((n, i): [string, Pt] => [n.id, [x0 + at[i][0] * px, 14 + H / 2 + at[i][1] * py]])) }
  }
  const flat = plan(false)
  const { need, h, w: sizes, says, spots } = flat.need <= width ? flat : plan(true)
  const half = (id: string) => sizes.get(id)! / 2
  const hits = (p: Pt, but: string[], pad: number) => g.nodes.some((n) => !but.includes(n.id) && Math.abs(spots.get(n.id)![0] - p[0]) < half(n.id) + pad && Math.abs(spots.get(n.id)![1] - p[1]) < H / 2 + pad)
  const taken: { x: number; y: number; w: number }[] = []
  // Every arrow once for the whole run, so that nothing shifts from step to step.
  const ways = new Map([...new Map(steps.flatMap((s) => s.edges).map((e) => [e.id, e])).values()].map((e) => {
    const [a, b] = [spots.get(e.a)!, spots.get(e.b)!]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const [nx, ny] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]
    // Straight if it can be, else the smallest bend that passes everything.
    // Two arrows between the same two things, one each way, keep apart.
    const pair = steps.some((s) => s.edges.some((x) => x.a === e.b && x.b === e.a))
    const bend = [...(pair ? [9] : [0]), 22, -22, 40, -40, 60, -60, 84, -84].find((k) => {
      const c: Pt = [(a[0] + b[0]) / 2 + nx * k * 2, (a[1] + b[1]) / 2 + ny * k * 2]
      return Array.from({ length: 21 }, (_, i) => on(a, c, b, i / 20)).every((p) => !hits(p, [e.a, e.b], 5) && p[1] > 0 && p[1] < h && p[0] > 0 && p[0] < width)
    }) ?? 0
    const c: Pt = [(a[0] + b[0]) / 2 + nx * bend * 2, (a[1] + b[1]) / 2 + ny * bend * 2]
    // Cut where it leaves the boxes.
    const out = (id: string, p: Pt, pad: number) => Math.abs(spots.get(id)![0] - p[0]) > half(id) + pad || Math.abs(spots.get(id)![1] - p[1]) > H / 2 + pad
    let [t0, t1] = [0, 1]
    while (t0 < 0.5 && !out(e.a, on(a, c, b, t0), 2)) t0 += 0.005
    while (t1 > 0.5 && !out(e.b, on(a, c, b, t1), 3)) t1 -= 0.005
    const pts = bend ? Array.from({ length: 13 }, (_, i) => on(a, c, b, mix(t0, t1, i / 12))) : [on(a, c, b, t0), on(a, c, b, t1)]
    const [z, y] = [pts.at(-1)!, pts.at(-2)!]
    const l = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1
    const [ux, uy] = [(z[0] - y[0]) / l, (z[1] - y[1]) / l]
    const tip = (s: number): Pt => [z[0] - ux * 9 - uy * s, z[1] - uy * 9 + ux * s]
    const w = tags.get(e.id) ?? 0
    let m = on(a, c, b, 0.5)
    if (w) {
      const cost = (p: Pt) => taken.filter((q) => Math.abs(q.x - p[0]) < (q.w + w) / 2 + 3 && Math.abs(q.y - p[1]) < TAG + 3).length * 2 + Number(hits(p, [], w / 2 - 4)) * 3
      m = (pair ? [0.26, 0.4, 0.2] : [0.45, 0.36, 0.55, 0.28, 0.64, 0.2, 0.72]).map((t) => on(a, c, b, mix(t0, t1, t))).reduce((x, p) => (cost(p) < cost(x) ? p : x))
      m = [Math.max(w / 2 + 1, Math.min(width - w / 2 - 1, m[0])), m[1]]
      taken.push({ x: m[0], y: m[1], w })
    }
    return [e.id, { d: line(...pts), head: `${line(tip(4.5), z, tip(-4.5))}Z`, m, w }] as const
  }))
  return {
    need, h,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const e of s.edges) {
        const w = ways.get(e.id)!
        out.push({ k: 'path', id: `e.${e.id}`, cls: 'sy-edge', d: w.d, tone: e.tone }, { k: 'path', id: `e.${e.id}.h`, cls: 'sy-edge-head', d: w.head, tone: e.tone })
      }
      for (const n of s.nodes) {
        const [x, y] = spots.get(n.id)!
        const w = sizes.get(n.id)!
        out.push({ k: 'rect', id: `n.${n.id}`, cls: 'sy-node', x: x - w / 2, y: y - H / 2, w, h: H, r: 9, tone: n.tone })
        out.push({ k: 'text', id: `n.${n.id}.t`, cls: 'sy-node-n', x, y: y + 0.5, t: says(n), anchor: 'middle', tone: n.tone })
      }
      for (const e of s.edges) {
        const { m, w } = ways.get(e.id)!
        if (!e.label) continue
        out.push({ k: 'rect', id: `m.${e.id}`, cls: 'sy-mark', x: m[0] - w / 2, y: m[1] - TAG / 2, w, h: TAG, r: 5, tone: e.mark })
        out.push({ k: 'text', id: `m.${e.id}.t`, cls: 'sy-mark-t', x: m[0], y: m[1] + 0.5, t: e.label, anchor: 'middle', tone: e.mark })
      }
      for (const n of s.nodes) if (n.tap) {
        const [x, y] = spots.get(n.id)!
        const w = sizes.get(n.id)! + 10
        out.push({ k: 'tap', id: `t.${n.id}`, x: x - w / 2, y: y - H / 2 - 5, w, h: H + 10, label: n.tap.label, set: n.tap.set })
      }
      return out
    }),
  }
}

export function problems(s: GraphPanel): string[] {
  const ids = new Set(s.nodes.map((n) => n.id))
  return [...s.edges.filter((e) => !ids.has(e.a) || !ids.has(e.b)).map((e) => `the arrow ${e.id} ends at nothing`), ...(new Set(s.nodes.map((n) => n.at.join())).size < s.nodes.length ? ['two things of the graph stand at one place'] : [])]
}
