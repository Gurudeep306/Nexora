/*
  Nexora Motion, compiler: places the pictures of a run. Every record keeps one
  place and one size for the whole run, as large as it ever gets, and the stack
  stands on its lowest record, so nothing moves when a call comes or goes.
  Arrows run in lanes beside the column, the shortest ones nearest to it.
*/
import type { Arrow, Area, Box, Call, Picture, Rec, Tone } from './picture.ts'

export const HEAD = 30
export const ROW = 22
const PAD = 6
const GAP = 8
const LANE = 11
const TITLE = 22
const COL = 44
const OUT = 30
/** Advance widths of the two faces, a little on the wide side, so a text measured here fits in every browser. */
const wide = (s: string, size: number, mono: boolean) => [...s].length * size * (mono ? 0.61 : 0.56)
const NAME = 13, CELL = 12.5, SMALL = 11

export type Item =
  | { id: string; k: 'rect'; cls: string; tone?: Tone; x: number; y: number; w: number; h: number; r: number }
  | { id: string; k: 'text'; cls: string; tone?: Tone; x: number; y: number; t: string }
  | { id: string; k: 'path'; cls: string; tone?: Tone; d: string; dash?: boolean }
  | { id: string; k: 'tip'; cls: string; tone?: Tone; d: string }
export interface Laid {
  w: number
  h: number
  /** The narrowest column in which every name and value fits whole. */
  need: number
  steps: Item[][]
}

const recNeed = (r: Rec) => Math.max(wide(r.name, NAME, true) + (r.note ? wide(r.note, SMALL, false) + 12 : 0) + 20, ...r.rows.map((x) => wide(x.name, CELL, true) + wide(x.value, CELL, true) + 34))

interface Span {
  a: Arrow
  y0: number
  y1: number
}
/** The lane of each arrow on one side: arrows that overlap never share one. */
function lanes(spans: Span[]): Map<string, number> {
  const out = new Map<string, number>()
  const taken: [number, number][][] = []
  for (const s of [...spans].sort((p, q) => Math.abs(p.y1 - p.y0) - Math.abs(q.y1 - q.y0))) {
    const [lo, hi] = [Math.min(s.y0, s.y1) - 5, Math.max(s.y0, s.y1) + 5]
    let n = taken.findIndex((l) => l.every(([a, b]) => hi < a || lo > b))
    if (n < 0) n = taken.push([]) - 1
    taken[n].push([lo, hi])
    out.set(s.a.id, n)
  }
  return out
}

/** Procedures drawn as boxes inside boxes: what a box holds, and where each one stands. */
function layoutBoxes(pics: Picture[], width: number): Laid {
  const IN = 8
  const needOf = (b: Box): number => Math.max(wide(b.name, NAME, true) + (b.note ? wide(b.note, SMALL, false) + 12 : 0) + 20, ...b.rows.map((x) => wide(x.name, CELL, true) + wide(x.value, CELL, true) + 34), ...b.kids.map((k) => needOf(k) + 2 * IN))
  const need = Math.max(...pics.map((p) => needOf(p.nest!)))
  const w = Math.max(need, Math.min(width, 340))
  let h = 0
  const steps = pics.map((p) => {
    const items: Item[] = []
    const put = (b: Box, x: number, y: number, bw: number): number => {
      const at = items.length
      items.push({ id: `${b.id}:n`, k: 'text', cls: 'rc-name', tone: b.tone, x: x + 10, y: y + HEAD / 2, t: b.name })
      if (b.note) items.push({ id: `${b.id}:s`, k: 'text', cls: 'rc-note', tone: b.tone, x: x + bw - 10, y: y + HEAD / 2, t: b.note })
      let bh = HEAD
      for (const q of b.rows) {
        const m = y + bh + ROW / 2
        if (q.tone) items.push({ id: `${q.id}:b`, k: 'rect', cls: 'rc-row', tone: q.tone, x: x + 4, y: m - ROW / 2 + 1, w: bw - 8, h: ROW - 2, r: 4 })
        items.push({ id: q.id, k: 'text', cls: 'rc-var', tone: q.tone, x: x + 10, y: m, t: q.name })
        items.push({ id: `${q.id}:v:${q.value}`, k: 'text', cls: 'rc-val', tone: q.tone, x: x + bw - 10, y: m, t: q.value })
        bh += ROW
      }
      bh += b.rows.length || b.kids.length ? PAD : 0
      for (const k of b.kids) bh += put(k, x + IN, y + bh, bw - 2 * IN) + IN
      // The box lies under what it holds.
      items.splice(at, 0, { id: b.id, k: 'rect', cls: 'rc-card', tone: b.tone, x, y, w: bw, h: bh, r: 6 })
      return bh
    }
    h = Math.max(h, put(p.nest!, 1, 1, w - 2))
    return items
  })
  return { w: Math.ceil(w), h: Math.ceil(h) + 2, need: Math.ceil(need), steps }
}

/** An activation tree. Every call has its place from the start, so the tree never moves while it grows. */
function layoutTree(pics: Picture[], width: number): Laid {
  const [NODE, LEVEL, SIDE] = [26, 50, 40]
  const at = new Map<string, { x: number; w: number }>()
  // The whole tree: every call of every step, under its caller, in the order they came.
  const kids = new Map<string, Call[]>()
  const collect = (c: Call) => {
    const all = kids.get(c.id) ?? []
    kids.set(c.id, all)
    for (const k of c.kids) {
      if (!all.some((x) => x.id === k.id)) all.push(k)
      collect(k)
    }
  }
  pics.forEach((p) => collect(p.tree!))
  let deep = 0
  const size = (c: Call) => wide(c.name, CELL, true) + 10
  // Widths first with no spare room, then the free width goes between the calls.
  const place = (c: Call, x: number, gap: number, level: number): number => {
    deep = Math.max(deep, level)
    const mine = kids.get(c.id)!
    let end = x
    for (const k of mine) end = place(k, end, gap, level + 1) + gap
    const w = size(c)
    const span = Math.max(w, end - gap - x)
    const [first, last] = [at.get(mine[0]?.id), at.get(mine[mine.length - 1]?.id)]
    const mid = first && last && span > w ? (first.x + last.x) / 2 : x + span / 2
    at.set(c.id, { x: mine.length && span === w ? x + w / 2 : mid, w })
    return x + span
  }
  const root = pics[0].tree!
  const areas = pics[0].areas.length ? layoutRecords(pics.map(({ areas, arrows }) => ({ areas, arrows })), width) : null
  let tw = place(root, 0, 5, 1)
  const need = Math.max(tw, areas?.need ?? 0) + 2
  const beside = areas !== null && tw + SIDE + areas.w <= width
  for (const gap of [18, 14, 10]) {
    const w = place(root, 0, gap, 1)
    if (w + (beside ? SIDE + areas.w : 0) <= width) {
      tw = w
      break
    }
    tw = place(root, 0, 5, 1)
  }
  const th = (deep - 1) * LEVEL + NODE + 2
  const [dx, dy] = beside ? [tw + SIDE, 0] : [0, th + 22]
  const steps = pics.map((p, i) => {
    const items: Item[] = []
    const put = (c: Call, level: number, from?: { x: number; y: number }) => {
      const { x, w } = at.get(c.id)!
      const y = 1 + (level - 1) * LEVEL
      if (from) items.unshift({ id: `e:${c.id}`, k: 'path', cls: 'rc-wire', tone: c.tone, d: `M${from.x + 1} ${from.y}L${x + 1} ${y}` })
      items.push({ id: c.id, k: 'rect', cls: 'rc-card', tone: c.tone, x: x - w / 2 + 1, y, w, h: NODE, r: 6 })
      items.push({ id: `${c.id}:n`, k: 'text', cls: 'rc-call', tone: c.tone, x: x + 1, y: y + NODE / 2, t: c.name })
      for (const k of c.kids) put(k, level + 1, { x, y: y + NODE })
    }
    put(p.tree!, 1)
    for (const it of areas?.steps[i] ?? []) items.push(it.k === 'rect' || it.k === 'text' ? { ...it, id: `s:${it.id}`, x: it.x + dx, y: it.y + dy } : it)
    return items
  })
  return { w: Math.ceil(beside ? dx + areas.w : Math.max(tw + 2, areas?.w ?? 0)), h: Math.ceil(beside ? Math.max(th, areas.h) : areas ? dy + areas.h : th), need: Math.ceil(need), steps }
}

export function layoutRecords(pics: Picture[], width: number): Laid {
  if (pics[0].nest) return layoutBoxes(pics, width)
  if (pics[0].tree) return layoutTree(pics, width)
  const areas = new Map<string, { title?: string; heights: Map<string, number>; need: number }>()
  // The places of a stack: the n-th record from the bottom, as tall as the tallest that ever stands there.
  const slots = new Map<string, number[]>()
  for (const p of pics)
    for (const a of p.areas) {
      const x = areas.get(a.id) ?? { title: a.title, heights: new Map(), need: a.title ? wide(a.title, SMALL, false) : 0 }
      areas.set(a.id, x)
      const s = slots.get(a.id) ?? []
      slots.set(a.id, s)
      a.records.forEach((r, i) => {
        const h = HEAD + (r.rows.length ? r.rows.length * ROW + PAD : 0)
        x.need = Math.max(x.need, recNeed(r))
        s[i] = Math.max(s[i] ?? 0, h)
      })
    }
  const ids = [...areas.keys()]
  const colOf = (p: Picture) => {
    const m = new Map<string, string>()
    for (const a of p.areas) for (const r of a.records) for (const id of [r.id, ...r.rows.map((x) => x.id)]) m.set(id, a.id)
    return m
  }
  // Lanes needed on each side, over the whole run.
  const rowsAt = (a: Area) => {
    const m = new Map<string, number>()
    const s = slots.get(a.id)!
    let y = 0
    a.records.forEach((r, i) => {
      y -= s[i]
      m.set(r.id, y + HEAD / 2)
      r.rows.forEach((x, k) => m.set(x.id, y + HEAD + k * ROW + ROW / 2))
      y -= GAP
    })
    return m
  }
  const beside = ids.length > 1 && (pics.some((p) => p.beside) || width >= ids.reduce((w, id) => w + areas.get(id)!.need + COL, 0) + 40)
  const spansOf = (p: Picture, side: 'left' | 'right') => {
    const col = colOf(p)
    const ys = new Map<string, number>()
    const base = bases()
    for (const a of p.areas) for (const [id, y] of rowsAt(a)) ys.set(id, base.get(a.id)! + y)
    return p.arrows.filter((a) => ys.has(a.from) && ys.has(a.to) && (!beside || col.get(a.from) === col.get(a.to)) && a.side === side).map((a) => ({ a, y0: ys.get(a.from)! + (a.from === a.to ? -4 : 4), y1: ys.get(a.to)! - 4 }))
  }
  const heightOf = (id: string) => slots.get(id)!.reduce((h, x) => h + x + GAP, 0) - (slots.get(id)!.length ? GAP : 0)
  const hasTitles = [...areas.values()].some((a) => a.title)
  /** The y of the foot of each area. */
  function bases(): Map<string, number> {
    const out = new Map<string, number>()
    if (beside) {
      const h = Math.max(...ids.map(heightOf))
      for (const id of ids) out.set(id, (hasTitles ? TITLE : 0) + h)
    } else {
      let y = 0
      for (const id of ids) {
        y += (areas.get(id)!.title ? TITLE : 0) + Math.max(HEAD, heightOf(id))
        out.set(id, y)
        y += 18
      }
    }
    return out
  }
  const base = bases()
  const count = (side: 'left' | 'right') => Math.max(0, ...pics.map((p) => Math.max(0, ...[...lanes(spansOf(p, side)).values()].map((n) => n + 1))))
  const [L, R] = [count('left'), count('right')]
  const [left, right] = [L ? L * LANE + 12 : 2, R ? R * LANE + 12 : 2]
  const MAX = 230
  const colW = new Map<string, number>()
  const colX = new Map<string, number>()
  let need: number, w: number
  if (beside) {
    const gaps = (ids.length - 1) * COL
    need = left + right + gaps + ids.reduce((s, id) => s + areas.get(id)!.need, 0)
    const spare = Math.max(0, width - need) / ids.length
    let x = left
    for (const id of ids) {
      const c = Math.min(areas.get(id)!.need + spare, Math.max(MAX * 0.7, areas.get(id)!.need))
      colX.set(id, x)
      colW.set(id, c)
      x += c + COL
    }
    w = x - COL + right
  } else {
    const n = Math.max(0, ...ids.map((id) => areas.get(id)!.need))
    need = n + left + right
    const c = Math.max(n, Math.min(MAX, width - left - right))
    for (const id of ids) {
      colX.set(id, left)
      colW.set(id, c)
    }
    w = c + left + right
  }
  const foot = Math.max(0, ...base.values())
  const outs = pics.some((p) => p.out)
  // Printed values wrap onto more lines when they do not fit in one.
  const chip = (t: string) => Math.max(26, wide(t, CELL, true) + 14)
  const x0 = colX.get(ids[0]) ?? 0
  const place = (out: string[]) => {
    let x = x0, line = 0
    return out.map((t) => {
      if (x > x0 && x + chip(t) > w) {
        x = x0
        line++
      }
      const at = { x, line, w: chip(t), t }
      x += chip(t) + 6
      return at
    })
  }
  const outLines = outs ? 1 + Math.max(0, ...pics.map((p) => Math.max(0, ...place(p.out ?? []).map((c) => c.line)))) : 0
  const h = foot + (outs ? 16 + 18 + outLines * OUT : 0) + 4

  const steps = pics.map((p) => {
    const items: Item[] = []
    const mid = new Map<string, number>()
    const col = colOf(p)
    for (const id of ids) {
      const { title } = areas.get(id)!
      const size = Math.max(beside ? 0 : HEAD, heightOf(id))
      const top = base.get(id)! - (beside ? Math.max(...ids.map(heightOf)) : size)
      if (title) items.push({ id: `t:${id}`, k: 'text', cls: 'rc-title', x: colX.get(id)!, y: top - TITLE / 2 - 2, t: title })
    }
    for (const a of p.areas) {
      const x = colX.get(a.id)!, cw = colW.get(a.id)!, b = base.get(a.id)!
      const ys = rowsAt(a)
      for (const r of a.records) {
        const y = b + ys.get(r.id)! - HEAD / 2
        const rh = HEAD + (r.rows.length ? r.rows.length * ROW + PAD : 0)
        mid.set(r.id, y + HEAD / 2)
        items.push({ id: r.id, k: 'rect', cls: 'rc-card', tone: r.tone, x, y, w: cw, h: rh, r: 6 })
        items.push({ id: `${r.id}:n`, k: 'text', cls: 'rc-name', tone: r.tone, x: x + 10, y: y + HEAD / 2, t: r.name })
        if (r.note) items.push({ id: `${r.id}:s`, k: 'text', cls: 'rc-note', tone: r.tone, x: x + cw - 10, y: y + HEAD / 2, t: r.note })
        r.rows.forEach((q) => {
          const m = b + ys.get(q.id)!
          mid.set(q.id, m)
          if (q.tone) items.push({ id: `${q.id}:b`, k: 'rect', cls: 'rc-row', tone: q.tone, x: x + 4, y: m - ROW / 2 + 1, w: cw - 8, h: ROW - 2, r: 4 })
          items.push({ id: q.id, k: 'text', cls: 'rc-var', tone: q.tone, x: x + 10, y: m, t: q.name })
          items.push({ id: `${q.id}:v:${q.value}`, k: 'text', cls: 'rc-val', tone: q.tone, x: x + cw - 10, y: m, t: q.value })
        })
      }
    }
    for (const side of ['left', 'right'] as const) {
      const spans = spansOf(p, side)
      const lane = lanes(spans)
      for (const { a, y0, y1 } of spans) {
        const id = col.get(a.from)!
        const out = side === 'left' ? -1 : 1
        const edge = side === 'left' ? colX.get(id)! : colX.get(id)! + colW.get(id)!
        const reach = edge + out * (10 + lane.get(a.id)! * LANE)
        const r = Math.min(6, Math.abs(y1 - y0) / 2)
        const v = Math.sign(y1 - y0) || 1
        items.push({ id: `a:${a.id}`, k: 'path', cls: 'rc-wire', tone: a.tone, dash: a.dash, d: `M${edge} ${y0}H${reach - out * r}Q${reach} ${y0} ${reach} ${y0 + v * r}V${y1 - v * r}Q${reach} ${y1} ${reach - out * r} ${y1}H${edge + out * 5}` })
        items.push({ id: `h:${a.id}`, k: 'tip', cls: 'rc-tip', tone: a.tone, d: `M${edge + out * 1} ${y1}l${out * 7} -4v8z` })
      }
    }
    if (beside)
      for (const a of p.arrows) {
        const [f, t] = [col.get(a.from), col.get(a.to)]
        if (!f || !t || f === t) continue
        const fwd = colX.get(f)! < colX.get(t)! ? 1 : -1
        const x0 = colX.get(f)! + (fwd > 0 ? colW.get(f)! : 0), x1 = colX.get(t)! + (fwd > 0 ? 0 : colW.get(t)!)
        const [y0, y1] = [mid.get(a.from)!, mid.get(a.to)!]
        items.push({ id: `a:${a.id}:${a.to}`, k: 'path', cls: 'rc-wire', tone: a.tone, dash: a.dash, d: `M${x0} ${y0}C${x0 + fwd * COL * 0.55} ${y0} ${x1 - fwd * COL * 0.6} ${y1} ${x1 - fwd * 6} ${y1}` })
        items.push({ id: `h:${a.id}:${a.to}`, k: 'tip', cls: 'rc-tip', tone: a.tone, d: `M${x1 - fwd} ${y1}l${-fwd * 7} -4v8z` })
      }
    if (outs) {
      const y = foot + 16
      items.push({ id: 'out', k: 'text', cls: 'rc-title', x: x0, y: y + 6, t: 'Output' })
      place(p.out ?? []).forEach((c, i, all) => {
        const at = y + 18 + c.line * OUT
        items.push({ id: `o${i}`, k: 'rect', cls: 'rc-out', tone: i === all.length - 1 && p.out!.length > 0 ? 'new' : undefined, x: c.x, y: at, w: c.w, h: 24, r: 4 })
        items.push({ id: `o${i}:t`, k: 'text', cls: 'rc-print', x: c.x + c.w / 2, y: at + 12, t: c.t })
      })
    }
    return items
  })
  return { w: Math.ceil(w), h: Math.ceil(h), need: Math.ceil(need), steps }
}
