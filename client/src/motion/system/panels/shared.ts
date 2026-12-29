/* What the threads share: a box for every variable, a semaphore with the line of those who sleep at it, a buffer, the output. */
import { textWidth } from '../../layout.ts'
import type { Item, Layout } from '../../network/panels/item.ts'
import type { Cell, SharedPanel } from '../picture.ts'

const GAP = 14
const NAME = 20
const BOX = 38
const ROW = 14
const SLOT_GAP = 5
const value = (t: string) => textWidth(t, 16, true, 600)
const name = (t: string) => textWidth(t, 12, true, 600)
const small = (t: string) => textWidth(t, 11, false, 500)
const card = (t: string) => textWidth(t, 12.5, true, 600)

export const layout: Layout<SharedPanel> = (steps, width) => {
  const all = steps.flatMap((s) => s.cells)
  const cells = steps[0].cells
  const cardW = Math.max(30, ...all.flatMap((c) => [...(c.line?.who ?? []), ...(c.room?.items ?? [])].map((w) => card(w.name) + 12)))
  const tray = (n: number) => n * (cardW + SLOT_GAP) - SLOT_GAP + 14
  const size = (c: Cell) => {
    const mine = all.filter((x) => x.id === c.id)
    const box = c.room ? 0 : Math.max(44, ...mine.map((x) => value(x.v) + 18))
    const side = c.line ? tray(c.line.slots) + 6 : c.room ? tray(c.room.slots) : 0
    return { box, side, w: Math.max(box + side, ...mine.map((x) => name(x.name) + (x.note ? small(x.note) + 8 : 0) + 4)) }
  }
  const sizes = new Map(cells.map((c) => [c.id, size(c)]))
  const need = Math.max(...[...sizes.values()].map((s) => s.w))
  const rows: string[][] = [[]]
  let used = 0
  for (const c of cells) {
    const w = sizes.get(c.id)!.w
    if (rows[rows.length - 1].length && used + GAP + w > width) {
      rows.push([])
      used = 0
    }
    used += (rows[rows.length - 1].length ? GAP : 0) + w
    rows[rows.length - 1].push(c.id)
  }
  const at = new Map<string, { x: number; y: number }>()
  rows.forEach((r, i) => {
    let x = 0
    for (const id of r) {
      at.set(id, { x, y: i * (NAME + BOX + ROW) })
      x += sizes.get(id)!.w + GAP
    }
  })
  return {
    need, h: rows.length * (NAME + BOX + ROW) - ROW,
    steps: steps.map((s) => s.cells.flatMap((c): Item[] => {
      const { x, y } = at.get(c.id)!
      const { box, side } = sizes.get(c.id)!
      const top = y + NAME
      const out: Item[] = [{ k: 'text', id: `n.${c.id}`, cls: c.own ? 'sy-own-n' : 'sy-shared-n', x: x + 2, y: y + 9, t: c.name, tone: c.tone === 'bad' ? 'bad' : undefined }]
      if (c.note) out.push({ k: 'text', id: `n.${c.id}.note`, cls: 'nt-row-n', x: x + 2 + name(c.name) + 8, y: y + 9, t: c.note })
      if (box) {
        out.push({ k: 'rect', id: `b.${c.id}`, cls: c.own ? 'sy-own' : 'sy-var', x, y: top, w: box, h: BOX, r: 8, tone: c.tone })
        out.push({ k: 'text', id: `v.${c.id}`, cls: 'sy-var-v', x: x + box / 2, y: top + BOX / 2 + 0.5, t: c.v, anchor: 'middle', tone: c.tone })
      }
      const seats = c.line ?? c.room
      if (!seats) return out
      const left = x + (box ? box + 6 : 0)
      out.push({ k: 'rect', id: `t.${c.id}`, cls: 'sy-tray', x: left, y: top, w: box ? side - 6 : side, h: BOX, r: 8 })
      for (let i = 0; i < seats.slots; i++) out.push({ k: 'rect', id: `s.${c.id}.${i}`, cls: 'sy-slot', x: left + 7 + i * (cardW + SLOT_GAP), y: top + 7, w: cardW, h: BOX - 14, r: 5 })
      ;(c.line?.who ?? c.room!.items).forEach((w, i) => {
        const wx = left + 7 + i * (cardW + SLOT_GAP)
        out.push({ k: 'rect', id: `c.${c.id}.${w.id}`, cls: 'sy-card', x: wx, y: top + 7, w: cardW, h: BOX - 14, r: 5, tone: w.tone })
        out.push({ k: 'text', id: `c.${c.id}.${w.id}.t`, cls: 'sy-card-n', x: wx + (cardW - card(w.name)) / 2, y: top + BOX / 2 + 0.5, t: w.name, tone: w.tone })
      })
      return out
    })),
  }
}

export const problems = (s: SharedPanel): string[] =>
  s.cells.flatMap((c) => ((c.line && c.line.who.length > c.line.slots) || (c.room && c.room.items.length > c.room.slots) ? [`${c.name} holds more than it has places`] : []))
