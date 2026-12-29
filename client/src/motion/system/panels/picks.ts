/* Results as rows the reader can tap: a name, what was found, a number, and a bar for its share. */
import { textWidth } from '../../layout.ts'
import type { Item, Layout } from '../../network/panels/item.ts'
import type { PicksPanel } from '../picture.ts'

const GAP = 6
const name = (t: string) => textWidth(t, 12.5, false, 600)
const small = (t: string) => textWidth(t, 11.5, false, 500)
const LINE = 15

const wrap = (t: string, w: number) => t.split(' ').reduce<string[]>((ls, x) => {
  const more = ls.length ? `${ls[ls.length - 1]} ${x}` : x
  if (ls.length && small(more) <= w) ls[ls.length - 1] = more
  else ls.push(x)
  return ls
}, [])

export const layout: Layout<PicksPanel> = (steps, width) => {
  const all = steps.flatMap((s) => s.rows)
  const right = Math.max(0, ...all.map((r) => (r.v ? small(r.v) + 10 : 0)))
  const names = Math.max(...all.map((r) => name(r.name)))
  const need = names + right + 24
  // Beside the name where there is room for the words, under it where there is not.
  const flat = width >= names + right + 24 + 16 + Math.max(...all.map((r) => small(r.say)))
  const lines = (say: string) => (flat || !say ? [say] : wrap(say, width - 24))
  const deep = Math.max(...all.map((r) => (flat || !r.say ? 0 : lines(r.say).length)))
  const rowH = 32 + deep * LINE
  return {
    need, h: steps[0].rows.length * (rowH + GAP) - GAP,
    steps: steps.map((s) => s.rows.flatMap((r, i): Item[] => {
      const y = i * (rowH + GAP)
      const mid = y + 16
      const out: Item[] = [{ k: 'rect', id: `b.${r.id}`, cls: 'sy-pick', x: 0, y, w: width, h: rowH, r: 7, tone: r.tone }]
      if (r.share !== undefined) out.push({ k: 'rect', id: `s.${r.id}`, cls: 'sy-share', x: 0, y: y + rowH - 3, w: Math.max(3, width * r.share), h: 3, r: 1.5, tone: r.tone })
      out.push({ k: 'text', id: `n.${r.id}`, cls: 'sy-pick-n', x: 12, y: mid, t: r.name, tone: r.tone })
      if (r.say) lines(r.say).forEach((t, k) => out.push({ k: 'text', id: `t.${r.id}.${k}`, cls: 'sy-pick-t', x: flat ? 12 + names + 16 : 12, y: flat ? mid : mid + LINE * (k + 1), t }))
      if (r.v) out.push({ k: 'text', id: `v.${r.id}`, cls: 'sy-pick-v', x: width - 12, y: mid, t: r.v, anchor: 'end', tone: r.vTone })
      if (r.set) out.push({ k: 'tap', id: `x.${r.id}`, x: 0, y, w: width, h: rowH, label: `${r.name}. ${r.say} ${r.v ?? ''} Play it`.replace(/\s+/g, ' '), set: r.set, pressed: r.tone === 'now' })
      return out
    })),
  }
}
