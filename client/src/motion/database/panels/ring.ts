/* Consistent hashing: positions from 0 to `max` on a circle, clockwise from the top. Machines stand outside, keys are dots with their names inside. */
import type { RingPanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import { mono, sans } from './shape.ts'

const PARTS = 30

export const layout: Layout<RingPanel> = (steps, width) => {
  const names = Math.max(...steps.flatMap((s) => s.machines.map((m) => sans(m.name) + 14)))
  const R = Math.min(92, Math.max(56, width / 2 - names - 14))
  const top = 34
  const mid: Pt = [width / 2, top + R]
  const at = (v: number, max: number, r: number): Pt => {
    const a = (2 * Math.PI * v) / max - Math.PI / 2
    return [mid[0] + r * Math.cos(a), mid[1] + r * Math.sin(a)]
  }
  /** Always the same number of points, so that an arc can grow. */
  const arc = (from: number, to: number, max: number, r: number) => {
    const len = (to - from + max) % max || max
    return line(...Array.from({ length: PARTS + 1 }, (_, i) => at(from + (len * i) / PARTS, max, r)))
  }
  return {
    need: 2 * (R + names + 12), h: 2 * R + top * 2,
    steps: steps.map((s) => {
      const out: Item[] = []
      out.push({ k: 'path', id: 'ring', cls: 'db-ring', d: arc(0, s.max, s.max, R) })
      for (const a of s.arcs ?? []) out.push({ k: 'path', id: `arc.${a.id}`, cls: 'db-arc', d: arc(a.from, a.to, s.max, R), tone: a.tone })
      for (const m of s.machines) {
        const [x, y] = at(m.at, s.max, R)
        const w = sans(m.name) + 14
        const [ox, oy] = at(m.at, s.max, R + 18)
        const c = Math.cos((2 * Math.PI * m.at) / s.max - Math.PI / 2)
        const bx = ox + (c * w) / 2
        out.push({ k: 'path', id: `m.${m.id}.pin`, cls: 'db-link', d: line([x, y], [ox, oy]), tone: m.tone === 'seen' ? undefined : m.tone })
        out.push({ k: 'rect', id: `m.${m.id}`, cls: 'db-op', x: bx - w / 2, y: oy - 12, w, h: 24, r: 6, tone: m.tone })
        out.push({ k: 'text', id: `m.${m.id}.t`, cls: 'db-op-t', x: bx, y: oy, t: m.name, anchor: 'middle', tone: m.tone })
      }
      for (const k of s.keys) {
        const [x, y] = at(k.at, s.max, R)
        const [tx, ty] = at(k.at, s.max, R - 11 - mono(k.name, 11) / 2)
        out.push({ k: 'point', id: `k.${k.id}`, x, y, tone: k.tone })
        out.push({ k: 'text', id: `k.${k.id}.t`, cls: 'nt-tick', x: tx, y: ty, t: k.name, anchor: 'middle', tone: k.tone })
      }
      return out
    }),
  }
}

export function ringProblems(p: RingPanel): string[] {
  const all = [...p.machines, ...p.keys]
  return [
    ...all.filter((m) => m.at < 0 || m.at >= p.max).map((m) => `${p.id}: ${m.id} stands outside 0 to ${p.max}`),
    ...(new Set(p.machines.map((m) => m.at)).size < p.machines.length ? [`${p.id}: two machines stand at one place`] : []),
  ]
}
