/* A family of processes: every child stands under its parent. Its place is kept free from the first step, so nobody moves when somebody is born. */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout } from '../../network/panels/item.ts'
import type { FamilyPanel } from '../picture.ts'

const GAP = 8
const IN = 22
const name = (t: string) => textWidth(t, 12.5, true, 600)
const small = (t: string) => textWidth(t, 11, false, 500)

export const layout: Layout<FamilyPanel> = (steps, width) => {
  // Everybody who is ever there, in the order of birth.
  const all = [...new Map(steps.flatMap((s) => s.members).map((m) => [m.id, m])).values()]
  const kids = (id?: string) => all.filter((m) => m.parent === id)
  const every = steps.flatMap((s) => s.members)
  const subs = every.some((m) => m.sub)
  const H = subs ? 38 : 27
  const w = Math.max(44, ...every.map((m) => Math.max(name(m.name), m.sub ? small(m.sub) : 0) + 16))
  const spot = new Map<string, { x: number; y: number }>()

  // Generations under each other, as an exam draws it, if there is room; else like a table of contents, one line each.
  let leaf = 0
  let deep = 0
  const cols = new Map<string, [number, number]>()
  const place = (id: string, d: number): number => {
    deep = Math.max(deep, d)
    const mine = kids(id).map((k) => place(k.id, d + 1))
    const at = mine.length ? (mine[0] + mine.at(-1)!) / 2 : leaf++
    cols.set(id, [at, d])
    return at
  }
  for (const r of kids(undefined)) place(r.id, 0)
  const flat = leaf * (w + GAP) - GAP <= width
  let h: number
  let need: number
  if (flat) {
    const pitch = Math.min(w + 40, leaf > 1 ? (width - w) / (leaf - 1) : 0)
    const x0 = (width - pitch * (leaf - 1) - w) / 2
    for (const [id, [c, d]] of cols) spot.set(id, { x: x0 + c * pitch, y: d * (H + 26) })
    h = (deep + 1) * (H + 26) - 26
    need = w
  } else {
    let row = 0
    const list = (id: string, d: number) => { spot.set(id, { x: d * IN, y: row++ * (H + 5) }); for (const k of kids(id)) list(k.id, d + 1) }
    for (const r of kids(undefined)) list(r.id, 0)
    h = row * (H + 5) - 5
    need = deep * IN + w
  }
  return {
    need, h: h + 2,
    steps: steps.map((s) => {
      const ways: Item[] = []
      const out: Item[] = []
      const taps: Item[] = []
      for (const m of s.members) {
        const { x, y } = spot.get(m.id)!
        const p = m.parent === undefined ? undefined : spot.get(m.parent)
        if (p) {
          const [px, py] = flat ? [p.x + w / 2, p.y + H] : [p.x + 10, p.y + H]
          const d = flat ? line([px, py + 1], [px, py + 13], [x + w / 2, py + 13], [x + w / 2, y - 1]) : line([px, py + 1], [px, y + H / 2], [x - 1, y + H / 2])
          ways.push({ k: 'path', id: `w.${m.id}`, cls: 'sy-kin', d, tone: m.cut ? 'gone' : m.tone === 'now' ? 'now' : undefined })
        }
        out.push({ k: 'rect', id: `m.${m.id}`, cls: 'sy-card', x, y, w, h: H, r: 7, tone: m.tone })
        out.push({ k: 'text', id: `m.${m.id}.n`, cls: 'sy-card-n', x: x + 8, y: y + 13.5, t: m.name, tone: m.tone })
        if (m.sub) out.push({ k: 'text', id: `m.${m.id}.s`, cls: 'sy-card-s', x: x + 8, y: y + 28, t: m.sub, tone: m.tone })
        if (m.tap) taps.push({ k: 'tap', id: `t.${m.id}`, x: x - 2, y: y - 2, w: w + 4, h: H + 4, label: m.tap.label, set: m.tap.set })
      }
      return [...ways, ...out, ...taps]
    }),
  }
}

export const problems = (s: FamilyPanel): string[] =>
  s.members.flatMap((m, i) => (m.parent !== undefined && !s.members.slice(0, i).some((p) => p.id === m.parent) ? [`${m.name} comes before its parent`] : []))
