/* Queues, the processor, devices: trays with numbered room, and the cards of the processes that move between them. */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout } from '../../network/panels/item.ts'
import type { Place, PlacesPanel } from '../picture.ts'

const GAP = 6
const PAD = 8
const BETWEEN = 26
const NAME = 20
const ROW = 14
const CARD_MAX = 78
const CPU_W = 128
const CPU_WIDE = 156
/** The picture under the processor's card and its shape. */
const CHIP = { href: '/coa/home/cpu.webp', ratio: 500 / 800 }
const bold = (t: string) => textWidth(t, 12.5, true, 600)
const mono = (t: string) => textWidth(t, 11, true, 600)
const small = (t: string) => textWidth(t, 11, false, 500)
const head = (t: string) => textWidth(t, 12, false, 600)

export const layout: Layout<PlacesPanel> = (steps, width) => {
  const s0 = steps[0]
  const rows = width < 480 ? s0.narrow : s0.wide
  const byId = new Map(s0.places.map((p) => [p.id, p]))
  const jobs = steps.flatMap((s) => s.jobs)
  const subs = jobs.some((j) => j.sub)
  const bars = jobs.some((j) => j.left !== undefined)
  const says = (j: (typeof jobs)[number]) => j.v ?? (j.left === undefined ? '' : String(j.left))
  // The narrowest card that holds its words, and the narrowest small one.
  const least = Math.max(34, ...jobs.map((j) => Math.max(bold(j.name) + (says(j) ? mono(says(j)) + 6 : 0), j.sub ? small(j.sub) : 0) + 12))
  const pile = Math.max(28, ...jobs.map((j) => bold(j.name) + 10))
  const cardH = 26 + (subs ? 14 : 0) + (bars ? 10 : 0)
  const chip = width < 480 ? CPU_W : CPU_WIDE
  const inner = (p: Place, cw: number) => (p.look === 'cpu' ? Math.max(chip, p.slots * (cw + GAP) - GAP + PAD * 2) : p.slots * ((p.look === 'pile' ? pile : cw) + GAP) - GAP + PAD * 2)
  // A tray is never narrower than its own name and note.
  const words = (p: Place) => head(p.name) + Math.max(0, ...steps.map((s) => small(s.places.find((q) => q.id === p.id)?.note ?? ''))) + 14
  const rowW = (r: string[], cw: number) => r.reduce((a, id) => a + Math.max(words(byId.get(id)!), inner(byId.get(id)!, cw)), 0) + BETWEEN * (r.length - 1)
  let cw = CARD_MAX
  while (cw > least && rows.some((r) => rowW(r, cw) > width)) cw--
  cw = Math.max(cw, least)
  const need = Math.max(...rows.map((r) => rowW(r, cw)))

  const box = new Map<string, { x: number; y: number; w: number; h: number }>()
  let y = 0
  const wide = Math.min(width, need)
  rows.forEach((r) => {
    const tall = Math.max(...r.map((id) => (byId.get(id)!.look === 'cpu' ? cardH + (width < 480 ? 30 : 46) : cardH + PAD * 2)))
    const w = rowW(r, cw)
    // A short row stands under the right end of the long one, where the processor is.
    let x = (width - wide) / 2 + (wide - w) * (rows.length < 2 ? 0.5 : s0.left ? 0 : 1)
    for (const id of r) {
      const p = byId.get(id)!
      const bw = Math.max(words(p), inner(p, cw))
      const bh = p.look === 'cpu' ? tall : cardH + PAD * 2
      box.set(id, { x, y: y + NAME + (tall - bh) / 2, w: bw, h: bh })
      x += bw + BETWEEN
    }
    y += NAME + tall + ROW
  })

  return {
    need, h: y - ROW,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const p of s.places) {
        const b = box.get(p.id)!
        out.push({ k: 'text', id: `n.${p.id}`, cls: 'sy-place-n', x: b.x + 2, y: b.y - 10, t: p.name, tone: p.tone })
        if (p.note) out.push({ k: 'text', id: `n.${p.id}.note`, cls: 'nt-row-n', x: b.x + b.w - 2, y: b.y - 10, t: p.note, anchor: 'end' })
        out.push({ k: 'rect', id: `b.${p.id}`, cls: 'sy-tray', x: b.x, y: b.y, w: b.w, h: b.h, r: 9, tone: p.tone })
        if (p.look === 'cpu') {
          const h = b.w * CHIP.ratio
          out.push({ k: 'window', id: `w.${p.id}`, x: b.x + 2, y: b.y + 2, w: b.w - 4, h: b.h - 4 })
          out.push({ k: 'img', id: `i.${p.id}`, cls: 'sy-chip', x: b.x, y: b.y + (b.h - h) / 2, w: b.w, h, href: CHIP.href, clip: `w.${p.id}` })
          out.push({ k: 'rect', id: `e.${p.id}`, cls: 'sy-chip-edge', x: b.x, y: b.y, w: b.w, h: b.h, r: 9, tone: p.tone })
        }
      }
      for (const r of rows) r.slice(1).forEach((id, i) => {
        const [a, b] = [box.get(r[i])!, box.get(id)!]
        const [x0, x1, m] = [a.x + a.w + 5, b.x - 5, a.y + a.h / 2]
        out.push({ k: 'path', id: `a.${id}`, cls: 'sy-way', d: line([x0, m], [x1, m]) + line([x1 - 5, m - 4], [x1, m], [x1 - 5, m + 4]) })
      })
      for (const j of s.jobs) {
        const p = byId.get(j.at)!
        const b = box.get(j.at)!
        const tiny = p.look === 'pile'
        const w = tiny ? pile : cw
        const h = tiny ? 26 : cardH
        // Finished ones line up from the left, those who wait stand with the front at the right.
        const x = p.look === 'cpu' ? b.x + (b.w - p.slots * (cw + GAP) + GAP) / 2 + j.slot * (cw + GAP) : tiny ? b.x + PAD + j.slot * (w + GAP) : b.x + b.w - PAD - w - j.slot * (w + GAP)
        const top = b.y + (b.h - h) / 2
        const v = tiny ? '' : says(j)
        out.push({ k: 'rect', id: `j.${j.id}`, cls: 'sy-card', x, y: top, w, h, r: 6, tone: j.tone })
        out.push({ k: 'text', id: `j.${j.id}.n`, cls: 'sy-card-n', x: v ? x + 7 : x + (w - bold(j.name)) / 2, y: top + 13.5, t: j.name, tone: j.tone })
        if (v) out.push({ k: 'text', id: `j.${j.id}.v`, cls: 'sy-card-v', x: x + w - 7, y: top + 13.5, t: v, anchor: 'end', tone: j.tone })
        if (j.sub && !tiny) out.push({ k: 'text', id: `j.${j.id}.s`, cls: 'sy-card-s', x: x + 7, y: top + 28, t: j.sub, tone: j.tone })
        if (j.left !== undefined && j.total && !tiny) {
          out.push({ k: 'rect', id: `j.${j.id}.t`, cls: 'sy-track', x: x + 7, y: top + h - 10, w: w - 14, h: 4, r: 2, tone: j.tone })
          out.push({ k: 'rect', id: `j.${j.id}.f`, cls: 'sy-fill', x: x + 7, y: top + h - 10, w: ((w - 14) * j.left) / j.total, h: 4, r: 2, tone: j.tone })
        }
      }
      return out
    }),
  }
}

export function problems(s: PlacesPanel): string[] {
  const out: string[] = []
  const ids = s.places.map((p) => p.id)
  for (const r of [s.wide, s.narrow]) if ([...r.flat()].sort().join() !== [...ids].sort().join()) out.push('the rows must name every place once')
  const taken = new Set<string>()
  for (const j of s.jobs) {
    const p = s.places.find((q) => q.id === j.at)
    if (!p) out.push(`${j.name} is at “${j.at}”, which does not exist`)
    else if (j.slot >= p.slots) out.push(`${p.name} has room for ${p.slots}; ${j.name} is number ${j.slot + 1}`)
    if (taken.has(`${j.at}.${j.slot}`)) out.push(`two cards stand in one slot of ${j.at}`)
    taken.add(`${j.at}.${j.slot}`)
  }
  return out
}
