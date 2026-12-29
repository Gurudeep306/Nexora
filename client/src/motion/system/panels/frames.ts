/* Main memory as a module with frames on it, and the disk: a page comes in as a copy, and a page that leaves is seen leaving. */
import { textWidth } from '../../layout.ts'
import type { Item, Layout } from '../../network/panels/item.ts'
import type { FramesPanel } from '../picture.ts'

const GAP = 8
const PAD = 12
/** Room above the frames for the page that leaves, and for the hand. */
const TOP = 34
const H = 58
const NAME = 20
/** The gold contacts at the lower edge of the rendered module, and how tall they are for its width. */
const MODULE = { href: '/coa/memory/module.webp', w: 1400, h: 387, y: 296, edge: 56 }
const DISK = { href: '/coa/memory/disk.webp', ratio: 1455 / 1000 }
const small = (t: string) => textWidth(t, 11, false, 500)
const big = (t: string) => textWidth(t, 17, true, 600)

export const layout: Layout<FramesPanel> = (steps, width) => {
  const s0 = steps[0]
  const n = s0.frames.length
  const disk = s0.disk
  const marks = steps.some((s) => s.frames.some((f) => f.mark))
  const least = Math.max(40, ...steps.flatMap((s) => [...s.pages.map((p) => Math.max(big(p.name) + 14, p.sub ? small(p.sub) + 8 : 0)), ...s.frames.map((f) => Math.max(small(f.name), f.mark ? small(f.mark) : 0) + 4)]))
  const room = (w: number) => n * (w + GAP) - GAP + PAD * 2
  const side = !!disk && width >= 560
  const per = disk ? (side ? 2 : Math.min(8, Math.max(4, Math.ceil(disk.length / 2)))) : 1
  const chip = disk ? Math.max(30, ...disk.map((d) => big(d.name) * 0.8 + 12)) : 0
  const diskW = side ? Math.max(150, per * (chip + GAP) + 40) : width
  const memW = side ? width - diskW - 34 : width
  const cw = Math.max(least, Math.min(96, (memW - PAD * 2 + GAP) / n - GAP))
  const left = (memW - (n * (cw + GAP) - GAP)) / 2
  const edge = Math.min(26, (memW * MODULE.edge) / MODULE.w)
  const bodyY = NAME
  const frameY = bodyY + TOP + 14
  const bodyH = TOP + 14 + H + (marks ? 20 : 8) + edge + 6
  const memH = bodyY + bodyH
  const rows = disk ? Math.ceil(disk.length / per) : 0
  const diskH = side ? bodyH : rows * 34 + 26
  const box = side ? { x: memW + 34, y: bodyY, w: diskW, h: diskH } : { x: 0, y: memH + 14 + NAME, w: width, h: diskH }
  const fx = (k: number) => left + k * (cw + GAP)
  const place = (i: number) => {
    const used = Math.min(per, disk!.length)
    const gap = side ? GAP + 6 : (box.w - 40 - used * chip) / Math.max(1, used - 1) > 26 ? 26 : GAP
    const wide = used * (chip + gap) - gap
    const tall = rows * 34 - 6
    return { x: box.x + (box.w - wide) / 2 + (i % per) * (chip + gap), y: box.y + (box.h - tall) / 2 + Math.floor(i / per) * 34, w: chip, h: 28 }
  }
  return {
    need: side ? room(least) + diskW + 34 : Math.max(room(least), disk ? per * (chip + GAP) + 20 : 0),
    h: disk && !side ? box.y + box.h : memH,
    steps: steps.map((s) => {
      const out: Item[] = [
        { k: 'text', id: 'mem.n', cls: 'sy-place-n', x: 2, y: 9, t: 'Memory' },
        { k: 'rect', id: 'mem', cls: 'sy-pcb', x: 0, y: bodyY, w: memW, h: bodyH, r: 7 },
        { k: 'window', id: 'mem.w', x: 3, y: bodyY + bodyH - edge - 3, w: memW - 6, h: edge },
        { k: 'img', id: 'mem.i', cls: 'sy-gold', x: 0, y: bodyY + bodyH - edge - 3 - (memW * MODULE.y) / MODULE.w, w: memW, h: (memW * MODULE.h) / MODULE.w, href: MODULE.href, clip: 'mem.w' },
      ]
      if (disk) {
        const iw = box.w + 20
        out.push(
          { k: 'text', id: 'disk.n', cls: 'sy-place-n', x: box.x + 2, y: box.y - 11, t: s.diskName ?? 'Disk' },
          { k: 'window', id: 'disk.w', x: box.x + 1, y: box.y + 1, w: box.w - 2, h: box.h - 2 },
          { k: 'img', id: 'disk.i', cls: 'sy-disk', x: box.x - 10, y: box.y + box.h / 2 - iw * 0.49, w: iw, h: iw * DISK.ratio, href: DISK.href, clip: 'disk.w' },
          { k: 'rect', id: 'disk.e', cls: 'sy-chip-edge', x: box.x, y: box.y, w: box.w, h: box.h, r: 9 },
        )
        s.disk!.forEach((d, i) => {
          const p = place(i)
          out.push({ k: 'rect', id: `d.${d.id}`, cls: 'sy-stored', ...p, r: 5, tone: d.tone }, { k: 'text', id: `d.${d.id}.n`, cls: 'sy-stored-n', x: p.x + p.w / 2, y: p.y + 14.5, t: d.name, anchor: 'middle', tone: d.tone })
          if (d.tap) out.push({ k: 'tap', id: `x.d.${d.id}`, x: p.x - 3, y: p.y - 3, w: p.w + 6, h: p.h + 6, label: d.tap.label, set: d.tap.set })
        })
      }
      s.frames.forEach((f, k) => {
        const [x, y] = [fx(k), frameY]
        out.push({ k: 'rect', id: `f.${f.id}`, cls: 'sy-frame', x, y, w: cw, h: H, r: 6, tone: f.tone })
        const gone = s.pages.some((p) => p.out && p.at === k)
        if (s.hand !== k && !gone) out.push({ k: 'text', id: `f.${f.id}.n`, cls: 'sy-frame-n', x: x + cw / 2, y: y - 10, t: f.name, anchor: 'middle' })
        if (f.mark) out.push({ k: 'text', id: `f.${f.id}.m`, cls: 'sy-mark-r', x: x + cw / 2, y: y + H + 11, t: f.mark, anchor: 'middle', tone: f.tone })
      })
      if (s.hand !== undefined) {
        const m = fx(s.hand) + cw / 2
        const y = frameY - 4
        out.push({ k: 'path', id: 'hand', cls: 'sy-hand', d: `M${m - 6} ${y - 11}L${m + 6} ${y - 11}L${m} ${y}Z` })
      }
      for (const p of s.pages) {
        const src = disk ? `d.${p.id}` : undefined
        const tag = Math.max(26, big(p.name) * 0.75 + 12)
        const b = p.out ? { x: fx(p.at) + (cw - tag) / 2, y: bodyY + 7, w: tag, h: 24 } : { x: fx(p.at) + 3, y: frameY + 3, w: cw - 6, h: H - 6 }
        out.push({ k: 'rect', id: `p.${p.id}`, cls: 'sy-page', ...b, r: 4.5, tone: p.tone, from: src })
        const lift = p.sub && !p.out ? -8 : 0.5
        out.push({ k: 'text', id: `p.${p.id}.n`, cls: p.out ? 'sy-stored-n' : 'sy-page-n', x: b.x + b.w / 2, y: b.y + b.h / 2 + lift, t: p.name, anchor: 'middle', tone: p.tone, from: src && `${src}.n` })
        if (p.sub && !p.out) out.push({ k: 'text', id: `p.${p.id}.s`, cls: 'sy-page-s', x: b.x + b.w / 2, y: b.y + b.h - 12, t: p.sub, anchor: 'middle', tone: p.tone })
        if (p.dirty) out.push({ k: 'path', id: `p.${p.id}.d`, cls: 'sy-dirty', d: `M${b.x + b.w - 13} ${b.y}L${b.x + b.w - 4.5} ${b.y}L${b.x + b.w} ${b.y + 4.5}L${b.x + b.w} ${b.y + 13}Z` })
      }
      s.frames.forEach((f, k) => { if (f.tap) out.push({ k: 'tap', id: `x.f.${f.id}`, x: fx(k), y: frameY, w: cw, h: H, label: f.tap.label, set: f.tap.set }) })
      return out
    }),
  }
}

export function problems(s: FramesPanel): string[] {
  const out: string[] = []
  const taken = new Set<string>()
  for (const p of s.pages) {
    if (p.at < 0 || p.at >= s.frames.length) out.push(`page ${p.name} lies in frame ${p.at}, which does not exist`)
    const key = `${p.at}${p.out ? 'out' : ''}`
    if (taken.has(key)) out.push(`two pages lie in frame ${p.at}`)
    taken.add(key)
    if (s.disk && !s.disk.some((d) => d.id === p.id)) out.push(`page ${p.name} is not on the disk`)
  }
  return out
}
