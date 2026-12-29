/*
  Pages of equal size in named places: blocks on a disk, frames of the buffer, buckets, sorted runs. Pages of a place flow into the
  next line where there is no room; a page or a record that is copied starts at the one it was copied from.
*/
import type { PagesPanel, Value } from '../picture.ts'
import type { Item, Layout } from '../../network/panels/item.ts'
import { mono, sans, union } from './shape.ts'

const H = 26
const show = (v: Value) => (v === null ? '' : String(v))

export const layout: Layout<PagesPanel> = (steps, width) => {
  const places = union(steps.map((s) => s.places), (p) => p.id)
  const seen = (id: string) => steps.flatMap((s) => s.places.filter((p) => p.id === id))
  const size = Math.max(...steps.map((s) => s.size))
  const text = Math.max(12, ...steps.flatMap((s) => s.places.flatMap((p) => p.pages.flatMap((g) => g.cells.map((c) => mono(show(c.v), 12))))))
  const words = Math.max(0, ...steps.flatMap((s) => s.places.flatMap((p) => p.pages.map((g) => Math.max(sans(g.name ?? '', 11, 500), sans(g.note ?? '', 11, 500))))))
  const least = Math.max(size * (Math.ceil(text) + 6), words + 2)
  const cell = Math.max(least / size, Math.min(34, Math.ceil(text) + 12))
  const page = Math.min(Math.max(cell * size, least), Math.max(least, width))
  const cw = page / size
  const GAP = 12
  const per = Math.max(1, Math.floor((width + GAP) / (page + GAP)))
  const named = steps.some((s) => s.places.some((p) => p.pages.some((g) => g.name)))
  const noted = steps.some((s) => s.places.some((p) => p.pages.some((g) => g.note)))
  const above = named ? 16 : 0
  const line = above + H + (noted ? 16 : 0) + 10
  const top = new Map<string, number>()
  let y = 0
  for (const id of places) {
    top.set(id, y + 20)
    const most = Math.max(1, ...seen(id).map((p) => Math.max(p.frames ?? 0, p.pages.length)))
    y += 20 + Math.ceil(most / per) * line + 10
  }
  const cols = Math.min(per, Math.max(1, ...steps.flatMap((s) => s.places.map((p) => Math.max(p.frames ?? 0, p.pages.length)))))
  const left = Math.max(0, (width - cols * page - (cols - 1) * GAP) / 2)
  const spot = (place: string, i: number): [number, number] => [left + (i % per) * (page + GAP), top.get(place)! + Math.floor(i / per) * line + above]
  return {
    need: Math.ceil(least), h: y - 10,
    steps: steps.map((s) => {
      const out: Item[] = []
      const texts: Item[] = []
      for (const p of s.places) {
        out.push({ k: 'text', id: `${p.id}.name`, cls: 'db-place', x: left, y: top.get(p.id)! - 12, t: p.name })
        for (let i = 0; i < (p.frames ?? 0); i++) {
          const [x, py] = spot(p.id, i)
          out.push({ k: 'rect', id: `${p.id}.frame${i}`, cls: 'db-frame', x: x - 2, y: py - 2, w: page + 4, h: H + 4, r: 7 })
        }
        p.pages.forEach((g, i) => {
          const [x, py] = spot(p.id, i)
          const id = `${p.id}.${g.id}`
          const from = g.from && `${s.id}.${g.from}`
          out.push({ k: 'rect', id, cls: 'db-page', x, y: py, w: page, h: H, r: 5, tone: g.tone, from })
          for (let c = 1; c < s.size; c++) out.push({ k: 'path', id: `${id}.s${c}`, cls: 'db-slot', d: `M${Math.round((x + c * cw) * 10) / 10} ${py + 6}L${Math.round((x + c * cw) * 10) / 10} ${py + H - 6}` })
          g.cells.forEach((c, k) => {
            const at = c.from ? `${s.id}.${c.from}` : from && `${from}.${c.id}`
            if (c.tone) texts.push({ k: 'rect', id: `${id}.${c.id}.box`, cls: 'db-key', x: x + k * cw + 2, y: py + 3, w: cw - 4, h: H - 6, r: 4, tone: c.tone })
            texts.push({ k: 'text', id: `${id}.${c.id}`, cls: 'db-key-t', x: x + (k + 0.5) * cw, y: py + H / 2, t: show(c.v), anchor: 'middle', tone: c.tone, from: at })
          })
          if (g.name) out.push({ k: 'text', id: `${id}.label`, cls: 'db-note', x: x + 1, y: py - 9, t: g.name, tone: g.tone })
          if (g.note) out.push({ k: 'text', id: `${id}.note`, cls: 'db-note', x: x + 1, y: py + H + 9, t: g.note, tone: g.tone })
        })
      }
      return [...out, ...texts]
    }),
  }
}

export function pagesProblems(p: PagesPanel): string[] {
  const out: string[] = []
  for (const a of p.places) {
    if (a.frames !== undefined && a.pages.length > a.frames) out.push(`${p.id}: ${a.name} has ${a.pages.length} pages for ${a.frames} frames`)
    if (new Set(a.pages.map((g) => g.id)).size < a.pages.length) out.push(`${p.id}: ${a.name} has two pages with one id`)
    for (const g of a.pages) {
      if (g.cells.length > p.size) out.push(`${p.id}: page ${g.id} holds ${g.cells.length} of at most ${p.size}`)
      if (new Set(g.cells.map((c) => c.id)).size < g.cells.length) out.push(`${p.id}: page ${g.id} has two records with one id`)
    }
  }
  return out
}
