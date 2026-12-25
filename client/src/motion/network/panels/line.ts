/*
  Bars on one line of numbers, to scale: blocks of addresses, pieces of a
  datagram, a lease in hours. A bar with no room for its words shows its tag,
  or has them under it;
  an empty tag leaves it bare.
*/
import { textWidth } from '../../layout.ts'
import type { Bar, LinePanel } from '../picture.ts'
import { line, type Item, type Layout } from './item.ts'

const H = 28
const UNDER = 17
const words = (t: string) => textWidth(t, 12, false, 600)
const tick = (t: string) => textWidth(t, 11, true, 500)

export const layout: Layout<LinePanel> = (steps, width) => {
  const names = Math.max(0, ...steps.flatMap((s) => s.rows.map((r) => (r.name ? textWidth(r.name, 12, false) + 14 : 0))))
  // Names stand beside the bars where that costs less than a quarter of the width.
  const beside = names > 0 && names < width * 0.22
  const x0 = beside ? names : 0
  const room = width - x0
  const X = (v: number, max: number) => x0 + (v / max) * room
  const fits = (b: Bar, max: number, t: string) => words(t) + 8 <= ((b.to - b.from) / max) * room
  const cut = new Set<string>()

  /** Where the words of the bars of one row stand: in the bar, under it, or nowhere. */
  const say = (bars: Bar[], max: number, pointer?: number) => {
    let last = -Infinity
    return bars.map((b) => {
      if (!b.label) return undefined
      const t = [b.label, b.tag].find((x) => x && fits(b, max, x))
      const mid = (X(b.from, max) + X(b.to, max)) / 2
      if (t) {
        // The pointer does not run through the words when one side of it has room for them.
        const [a, z, half] = [X(b.from, max), X(b.to, max), words(t) / 2 + 4]
        const side = pointer === undefined || Math.abs(pointer - mid) >= half ? mid : [[a, pointer], [pointer, z]].filter(([l, r]) => r - l >= half * 2).map(([l, r]) => (l + r) / 2).sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid))[0]
        return { t, x: side ?? mid, under: false }
      }
      const short = b.tag ?? b.label
      if (!short) return undefined
      const half = words(short) / 2
      const x = Math.max(half, Math.min(width - half, mid))
      if (x - half < last + 6) {
        cut.add(b.label)
        return undefined
      }
      last = x + half
      return { t: short, x, under: true }
    })
  }
  const said = steps.map((s) => s.rows.map((r) => say(r.bars, s.max, s.pointer && X(s.pointer.at, s.max))))
  const order = [...new Set(steps.flatMap((s) => s.rows.map((r) => r.id)))]
  const under = new Set(steps.flatMap((s, i) => s.rows.filter((_, n) => said[i][n].some((w) => w?.under)).map((r) => r.id)))
  const top = steps.some((s) => s.pointer) ? 22 : 0
  const y: Record<string, number> = {}
  let bottom = top
  for (const id of order) {
    if (names && !beside) bottom += 18
    y[id] = bottom
    bottom += H + (under.has(id) ? UNDER : 0) + 8
  }
  const ticks = steps.some((s) => s.ticks?.length)

  return {
    need: 200, h: bottom + (ticks ? 20 : 0), cut: [...cut],
    steps: steps.map((s, i) => {
      const out: Item[] = []
      if (ticks) out.push({ k: 'path', id: 'axis', cls: 'nt-axis', d: line([x0, bottom], [width, bottom]) })
      let last = -Infinity
      for (const t of s.ticks ?? []) {
        const [x, half] = [X(t.at, s.max), tick(t.label) / 2]
        const at = Math.max(half, Math.min(width - half, x))
        out.push({ k: 'path', id: `tick.${t.at}`, cls: 'nt-axis', d: line([x, bottom], [x, bottom + 4]) })
        if (at - half < last + 6) continue
        last = at + half
        out.push({ k: 'text', id: `tick.${t.at}.t`, cls: 'nt-tick', x: at, y: bottom + 13, t: t.label, anchor: 'middle' })
      }
      s.rows.forEach((r, n) => {
        const at = y[r.id]
        if (r.name) out.push({ k: 'text', id: `${r.id}.name`, cls: 'nt-row-n', x: 0, y: beside ? at + H / 2 : at - 9, t: r.name })
        r.bars.forEach((b, k) => {
          const [a, z] = [X(b.from, s.max), X(b.to, s.max)]
          const id = `${r.id}.${b.id}`
          // A bar too thin to see still has its place: at least 2 px, less its gaps.
          const w = Math.max(2, z - a - 1.5)
          out.push({ k: 'rect', id, cls: 'nt-bar', x: Math.min(a + 0.75, width - w), y: at, w, h: H, r: Math.min(4, w / 2), tone: b.tone })
          const t = said[i][n][k]
          if (t) out.push({ k: 'text', id: `${id}.t`, cls: t.under ? 'nt-row-n' : 'nt-bar-t', x: t.x, y: t.under ? at + H + 10 : at + H / 2, t: t.t, anchor: 'middle', tone: b.tone })
        })
      })
      if (s.pointer) {
        const x = X(s.pointer.at, s.max)
        const half = tick(s.pointer.label) / 2 + 3
        out.push({ k: 'path', id: 'pointer', cls: 'nt-pointer', d: line([x, 14], [x, bottom - 4]) })
        out.push({ k: 'text', id: 'pointer.t', cls: 'nt-pointer-t', x: Math.max(half, Math.min(width - half, x)), y: 6, t: s.pointer.label, anchor: 'middle' })
      }
      return out
    }),
  }
}
