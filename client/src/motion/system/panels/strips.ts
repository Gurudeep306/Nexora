/* Memory standing upright and true to scale: blocks, holes, one address, and something that waits outside for a place. */
import { textWidth } from '../../layout.ts'
import type { Item, Layout } from '../../network/panels/item.ts'
import type { StripsPanel, Tone } from '../picture.ts'

const H = 324
const HEAD = 20
const SIDE = 46
const BETWEEN = 40
const PAD = 4
const word = (t: string) => textWidth(t, 13, true, 600)
const small = (t: string) => textWidth(t, 11, false, 500)

export const layout: Layout<StripsPanel> = (steps, width) => {
  const n = steps[0].cols.length
  const outside = steps.some((s) => s.waits)
  const every = steps.flatMap((s) => [...s.cols.flatMap((c) => c.blocks), ...(s.waits ? [s.waits] : [])])
  const least = Math.max(84, ...every.map((b) => word(b.name) + 26), ...steps.flatMap((s) => s.cols.map((c) => word(c.name))))
  const wide = n + (outside ? 1 : 0)
  // Addresses stand left of the first strip and right of the second.
  const rest = SIDE + (n > 1 ? SIDE + BETWEEN : outside ? 26 : 4)
  const w = Math.max(least, Math.min(190, (width - rest) / wide))
  const left = Math.max(0, (width - rest - w * wide) / 2) + SIDE
  const x = (k: number) => left + k * (w + BETWEEN)
  const top = HEAD + PAD
  const y = (c: { max: number; up?: boolean }, at: number) => top + (c.up ? 1 - at / c.max : at / c.max) * H
  const ends = (c: { max: number; up?: boolean }, p: { from: number; to: number }) => (c.up ? [y(c, p.to), y(c, p.from)] : [y(c, p.from), y(c, p.to)])
  return {
    need: rest + least * wide, h: HEAD + H + PAD * 2 + 6,
    steps: steps.map((s) => {
      const out: Item[] = []
      const taps: Item[] = []
      const spot = new Map<string, [k: number, y0: number, y1: number]>()
      const block = (b: { id: string; name: string; note?: string; tone?: Tone }, bx: number, by: number, bh: number) => {
        out.push({ k: 'rect', id: `b.${b.id}`, cls: 'sy-page', x: bx, y: by, w: w - PAD * 2, h: bh, r: Math.min(5, bh / 3), tone: b.tone })
        if (bh < 12) return
        out.push({ k: 'text', id: `b.${b.id}.n`, cls: bh < 17 ? 'sy-strip-s' : 'sy-strip-n', x: bx + 9, y: by + bh / 2 + 0.5, t: b.name, tone: b.tone })
        if (b.note && word(b.name) + small(b.note) + 36 <= w) out.push({ k: 'text', id: `b.${b.id}.v`, cls: 'sy-strip-v', x: bx + w - PAD * 2 - 8, y: by + bh / 2 + 0.5, t: b.note, anchor: 'end', tone: b.tone })
      }
      s.cols.forEach((c, k) => {
        const cx = x(k)
        out.push({ k: 'text', id: `${c.id}.name`, cls: 'sy-place-n', x: cx + 2, y: 9, t: c.name })
        out.push({ k: 'rect', id: `${c.id}.pcb`, cls: 'sy-pcb', x: cx, y: HEAD, w, h: H + PAD * 2, r: 7 })
        out.push({ k: 'rect', id: `${c.id}.in`, cls: 'sy-frame', x: cx + PAD - 1, y: top - 1, w: w - PAD * 2 + 2, h: H + 2, r: 5 })
        for (const h of c.holes ?? []) {
          const [a, b] = [ends(c, h)[0] + 1, ends(c, h)[1] - 1]
          out.push({ k: 'rect', id: `h.${h.id}`, cls: 'sy-hole', x: cx + PAD, y: a, w: w - PAD * 2, h: b - a, r: Math.min(5, (b - a) / 3), tone: h.tone })
          if (h.note && b - a >= 12) out.push({ k: 'text', id: `h.${h.id}.n`, cls: 'sy-strip-v', x: cx + w - PAD - 8, y: (a + b) / 2 + 0.5, t: h.note, anchor: 'end' })
          if (h.tap) taps.push({ k: 'tap', id: `x.h.${h.id}`, x: cx, y: Math.min(a, (a + b) / 2 - 12), w, h: Math.max(24, b - a), label: h.tap.label, set: h.tap.set })
        }
        for (const b of c.blocks) {
          const [a, z] = [ends(c, b)[0] + 0.75, ends(c, b)[1] - 0.75]
          spot.set(b.id, [k, a, z])
          block(b, cx + PAD, a, z - a)
          if (b.tap) taps.push({ k: 'tap', id: `x.b.${b.id}`, x: cx, y: Math.min(a, (a + z) / 2 - 12), w, h: Math.max(24, z - a), label: b.tap.label, set: b.tap.set })
        }
        // Addresses where something begins or ends; those that would touch are left out, the pointer never.
        const right = k > 0
        const [ax, anchor] = right ? [cx + w + 8, undefined] : [cx - 8, 'end' as const]
        const put: number[] = []
        const tick = (at: number, id: string, t: string, cls: string, tone?: Tone) => {
          const ty = Math.max(top + 2, Math.min(top + H - 2, y(c, at)))
          if (put.some((p) => Math.abs(p - ty) < 13)) return
          put.push(ty)
          out.push({ k: 'text', id, cls, x: ax, y: ty, t, anchor, tone })
        }
        if (c.pointer) {
          const py = y(c, c.pointer.at)
          out.push({ k: 'path', id: `${c.id}.ptr`, cls: 'sy-point', tone: c.pointer.tone, d: `M${cx - 3} ${py}L${cx + w + 3} ${py}` })
          tick(c.pointer.at, `${c.id}.ptr.t`, c.pointer.label, 'sy-point-t', c.pointer.tone)
        }
        for (const at of [0, c.max, ...c.blocks.flatMap((b) => [b.from, b.to])]) if (!out.some((o) => o.id === `${c.id}.a.${at}`)) tick(at, `${c.id}.a.${at}`, String(at), 'nt-tick')
      })
      if (s.waits) {
        const h = Math.max(13, (s.waits.size / s.cols[0].max) * H)
        const wx = x(0) + w + 26
        out.push({ k: 'text', id: 'waits', cls: 'sy-place-n', x: wx + 2, y: 9, t: 'Wants to come in' })
        block(s.waits, wx, top, h)
      }
      for (const l of s.links ?? []) {
        const [a, b] = [spot.get(l.a), spot.get(l.b)]
        if (!a || !b) continue
        const [x0, x1] = [x(a[0]) + w - PAD, x(b[0]) + PAD]
        const m = (x0 + x1) / 2
        const n1 = (v: number) => v.toFixed(1)
        out.push({ k: 'path', id: `l.${l.a}`, cls: 'sy-band', tone: l.tone, d: `M${n1(x0)} ${n1(a[1])}C${n1(m)} ${n1(a[1])} ${n1(m)} ${n1(b[1])} ${n1(x1)} ${n1(b[1])}L${n1(x1)} ${n1(b[2])}C${n1(m)} ${n1(b[2])} ${n1(m)} ${n1(a[2])} ${n1(x0)} ${n1(a[2])}Z` })
      }
      return [...out, ...taps]
    }),
  }
}

export function problems(s: StripsPanel): string[] {
  const out: string[] = []
  for (const c of s.cols) {
    const all = [...c.blocks].sort((a, b) => a.from - b.from)
    all.forEach((b, i) => {
      if (b.from < 0 || b.to > c.max || b.to <= b.from) out.push(`${b.name} does not lie inside ${c.name}`)
      if (i && all[i - 1].to > b.from) out.push(`${all[i - 1].name} and ${b.name} lie on each other`)
    })
  }
  for (const l of s.links ?? []) for (const id of [l.a, l.b]) if (!s.cols.some((c) => c.blocks.some((b) => b.id === id))) out.push(`a line leads to ${id}, which is not there`)
  return out
}
