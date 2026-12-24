/*
  A header by bit position. 32 bits to a row where there is room; on a phone each
  row is folded in two, so every field keeps its width in bits.
*/
import { textWidth, wrapLines } from '../../layout.ts'
import type { HeaderField, HeaderPanel } from '../picture.ts'
import type { Item, Layout } from './item.ts'

const ROW = 42
const TOP = 16
const small = (t: string) => textWidth(t, 11, false, 500)
const mono = (t: string) => textWidth(t, 12, true)

export const layout: Layout<HeaderPanel> = (steps, width) => {
  const full = steps[0].width ?? 32
  const per = width < 500 && full >= 32 ? full / 2 : full
  const bit = Math.min(width / per, 34)
  const left = (width - bit * per) / 2
  const cut = new Set<string>()
  let rows = 1

  const draw = (s: HeaderPanel): Item[] => {
    const out: Item[] = []
    for (const b of new Set([0, 8, 16, 24, 31, per - 1])) if (b < per) out.push({ k: 'text', id: `bit.${b}`, cls: 'nt-tick', x: left + (b + 0.5) * bit, y: 6, t: String(b), anchor: 'middle' })
    let at = 0
    for (const f of s.fields) {
      out.push(...field(f, at))
      at += f.bits
    }
    rows = Math.max(rows, Math.ceil(at / per))
    return out

    function field(f: HeaderField, from: number): Item[] {
      const look = { tone: f.tone, layer: s.layer }
      // The pieces of the field, one for each row it touches; whole rows stand as one box.
      const parts: { x: number; y: number; w: number; h: number }[] = []
      for (let b = from; b < from + f.bits; ) {
        const col = b % per
        const n = Math.min(per - col, from + f.bits - b)
        const y = TOP + Math.floor(b / per) * ROW
        const last = parts.at(-1)
        if (last && col === 0 && n === per && last.w === per * bit) last.h += ROW
        else parts.push({ x: left + col * bit, y, w: n * bit, h: ROW })
        b += n
      }
      const items: Item[] = parts.map((p, i) => ({ k: 'rect', id: `${f.id}${i ? `.${i}` : ''}`, cls: 'nt-field', ...look, x: p.x + 1, y: p.y + 1, w: p.w - 2, h: p.h - 2, r: 4 }))
      const box = parts.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a))
      const room = box.w - 6
      const name = [f.name, f.short ?? f.name].find((t) => small(t) <= room)
      const two = !name && f.value === undefined ? wrapLines(f.name, 11, room, false, 500) : null
      const cx = box.x + box.w / 2
      const cy = box.y + box.h / 2
      const value = f.value !== undefined ? (f.was !== undefined && mono(`${f.was} → ${f.value}`) <= room ? `${f.was} → ${f.value}` : f.value) : undefined
      const at = value === undefined ? cy : cy - 8
      if (two && two.length === 2 && two.every((t) => small(t) <= room)) two.forEach((t, i) => items.push({ k: 'text', id: `${f.id}.name${i}`, cls: 'nt-field-n', ...look, x: cx, y: cy + (i ? 7 : -7), t, anchor: 'middle' }))
      else {
        if (!name) cut.add(f.name)
        items.push({ k: 'text', id: `${f.id}.name`, cls: 'nt-field-n', ...look, x: cx, y: at, t: name ?? f.short ?? f.name, anchor: 'middle' })
      }
      if (value !== undefined) {
        if (mono(value) > room) cut.add(value)
        items.push({ k: 'text', id: `${f.id}.value`, cls: 'nt-field-v', ...look, x: cx, y: cy + 9, t: value, anchor: 'middle' })
      }
      return items
    }
  }
  const out = steps.map(draw)
  return { need: per * 12, h: TOP + rows * ROW + 2, steps: out, cut: [...cut] }
}
