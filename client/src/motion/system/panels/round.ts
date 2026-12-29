/*
  The dinner table, flat: pictures rendered by scripts/coa/parts/table.py, put at their angles. It stands there until the
  live table (live/Table3D.tsx) draws, and stays where there is no 3D.
*/
import type { Item, Layout } from '../../network/panels/item.ts'
import type { RoundPanel } from '../picture.ts'

const SIZE = 340
const CHIP = { w: 34, h: 22 }
/** Of the table's radius: where the plates' middles stand, a plate's radius, a fork's length. */
const RING = 0.66
const PLATE = 0.25
const FORK = 0.4
/** What a picture holds, in cm: the table is 119.6 of 124 wide, the plate 26.4 of 30, the fork 19.95 of 23 high and 4 wide. */
const BIG = { table: 124 / 119.6, plate: 30 / 26.4, fork: 23 / 19.95, wide: 4 / 23 }

export const layout: Layout<RoundPanel> = (steps, width) => {
  const n = steps[0].seats.length
  const size = Math.min(SIZE, width)
  const R = size / 2 - CHIP.h * 0.75
  const [cx, cy] = [width / 2, size / 2]
  const p = R * PLATE
  const spot = (deg: number, r: number) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)]
  const seat = (i: number) => (360 * i) / n
  const aside = (Math.asin((p * 0.5) / (R * RING)) * 180) / Math.PI
  return {
    need: 250, h: size,
    steps: steps.map((s) => {
      const t = R * 2 * BIG.table
      const out: Item[] = [{ k: 'img', id: 'table', cls: 'sy-img', x: cx - t / 2, y: cy - t / 2, w: t, h: t, href: '/coa/table/table.webp' }]
      s.seats.forEach((q, i) => {
        const [x, y] = spot(seat(i), R * RING)
        const w = p * 2 * BIG.plate
        const href = `/coa/table/${q.eats ? 'meal' : 'plate'}.webp`
        out.push({ k: 'img', id: `p.${q.id}.${q.eats ? 'full' : 'empty'}`, cls: 'sy-img', x: x - w / 2, y: y - w / 2, w, h: w, href })
        out.push({ k: 'rect', id: `r.${q.id}`, cls: 'sy-ring', x: x - p - 2, y: y - p - 2, w: p * 2 + 4, h: p * 2 + 4, r: p + 2, tone: q.tone })
      })
      s.forks.forEach((f, i) => {
        // The tines point to the middle. By seat i it lies left of the plate, by the seat before at its right side.
        const free = seat(i) - 180 / n
        const deg = f.by === undefined ? free : f.by === i ? seat(i) - aside : seat(i) - 360 / n + aside
        const h = R * FORK * BIG.fork
        const w = h * BIG.wide
        out.push({ k: 'img', id: `f.${i}`, cls: 'sy-img', x: cx - w / 2, y: cy + R * RING - h / 2, w, h, href: '/coa/table/fork.webp', spin: [deg + 180, cx, cy] })
        const [x, y] = spot(free, R * (RING - FORK / 2) - 9)
        out.push({ k: 'text', id: `f.${i}.n`, cls: 'sy-fork-n', x, y, t: f.name, anchor: 'middle' })
      })
      s.seats.forEach((q, i) => {
        const [x, y] = spot(seat(i), R)
        out.push({ k: 'rect', id: `c.${q.id}`, cls: 'sy-card', x: x - CHIP.w / 2, y: y - CHIP.h / 2, w: CHIP.w, h: CHIP.h, r: 6, tone: q.tone })
        out.push({ k: 'text', id: `c.${q.id}.n`, cls: 'sy-tag-t', x, y: y + 0.5, t: q.name, anchor: 'middle', tone: q.tone })
        if (!q.tap) return
        const [mx, my] = spot(seat(i), R * RING + p * 0.25)
        const w = p * 2.5
        out.push({ k: 'tap', id: `t.${q.id}`, x: mx - w / 2, y: my - w / 2, w, h: w, label: q.tap.label, set: q.tap.set })
      })
      out.push({ k: 'live', id: 'live', x: 0, y: 0, w: width, h: size, show: 'table', data: s })
      return out
    }),
  }
}
