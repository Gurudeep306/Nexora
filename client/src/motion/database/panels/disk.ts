/* A platter from above: tracks, the arm on its pivot, and one block that comes round to the head. Everything stands where the geometry says. */
import type { DiskPanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import { oval, sans } from './shape.ts'

const TAU = Math.PI * 2

export const layout: Layout<DiskPanel> = (steps, width) => {
  const R = Math.min(96, (width - 30) / 2.36)
  const c: Pt = [Math.max(R + 4, width / 2 - R * 0.18), R + 4]
  const pivot: Pt = [c[0] + R * 1.05, c[1] + R * 1.05]
  const arm = R * 1.2
  const n = steps[0].tracks
  const radius = (t: number) => R * (0.9 - (t * 0.52) / Math.max(1, n - 1))
  /** Where the head stands: at the arm's length from the pivot and on the track. */
  const on = (t: number): Pt => {
    const [r, d] = [radius(t), Math.hypot(pivot[0] - c[0], pivot[1] - c[1])]
    const a = (r * r - arm * arm + d * d) / (2 * d)
    const h = Math.sqrt(Math.max(0, r * r - a * a))
    const [ux, uy] = [(pivot[0] - c[0]) / d, (pivot[1] - c[1]) / d]
    return [c[0] + ux * a + uy * h, c[1] + uy * a - ux * h]
  }
  const spot = (track: number, away: number): Pt => {
    const [x, y] = on(track)
    const at = Math.atan2(y - c[1], x - c[0]) - away * TAU
    return [c[0] + radius(track) * Math.cos(at), c[1] + radius(track) * Math.sin(at)]
  }
  return {
    need: 200, h: R * 2 + 14,
    steps: steps.map((s, i) => {
      const out: Item[] = [{ k: 'path', id: 'rim', cls: 'db-er', d: oval(c[0], c[1], R, R) }]
      for (let t = 0; t < n; t++) out.push({ k: 'path', id: `track${t}`, cls: 'db-slot', tone: t === s.head ? 'now' : undefined, d: oval(c[0], c[1], radius(t), radius(t)) })
      out.push({ k: 'path', id: 'hub', cls: 'db-dot', d: oval(c[0], c[1], 5, 5) })
      const [x, y] = spot(s.block.track, s.block.away)
      const was = steps[i - 1]?.block.away ?? s.block.away
      const parts = Math.max(1, Math.ceil(Math.abs(was - s.block.away) * 24))
      const route = was === s.block.away ? undefined : Array.from({ length: parts + 1 }, (_, k) => spot(s.block.track, was + ((s.block.away - was) * k) / parts))
      out.push({ k: 'rect', id: 'p.block', cls: 'db-key', x: x - 7, y: y - 7, w: 14, h: 14, r: 7, tone: s.block.tone ?? 'done', route: route?.map(([a, b]): Pt => [a - 7, b - 7]) })
      const tip = on(s.head)
      out.push({ k: 'path', id: 'arm', cls: 'db-arm', d: line(pivot, tip) })
      out.push({ k: 'path', id: 'pivot', cls: 'db-dot', d: oval(pivot[0], pivot[1], 6, 6) })
      out.push({ k: 'path', id: 'head', cls: 'db-arm db-tip', d: line([tip[0] - 5, tip[1] - 5], [tip[0] + 5, tip[1] - 5], [tip[0] + 5, tip[1] + 5], [tip[0] - 5, tip[1] + 5], [tip[0] - 5, tip[1] - 5]) })
      if (s.block.name) out.push({ k: 'text', id: 'name', cls: 'db-note', x: Math.max(0, c[0] - R - 2), y: c[1] + R + 4, t: s.block.name })
      return out
    }),
  }
}

export const diskProblems = (p: DiskPanel): string[] => [
  ...(p.head < 0 || p.head >= p.tracks || p.block.track < 0 || p.block.track >= p.tracks ? [`${p.id}: there are only ${p.tracks} tracks`] : []),
  ...(sans(p.block.name ?? '', 11, 500) > 200 ? [`${p.id}: the name of the block is too long`] : []),
]
