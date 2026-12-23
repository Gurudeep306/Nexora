/*
  The number ruler: data along its own numbers (a stream of bytes, numbered frames), with windows over it and named edges.

    sender()   a sender's ruler from three numbers: acknowledged, next to send, limit
    receiver() a receiver's ruler: what it has, what it keeps behind a hole, what it still accepts
    layout()   places the panel for a width: pure, the shared stage draws the items

  The cells never move; windows and edges slide over them. A range too long for one row goes on in the next, broken only between
  steps. Rulers with one range line up, so a sender's stands over a receiver's. On a phone about ten cells fit in a row: show the
  stretch a step is about, not a whole transfer.
*/
import { textWidth } from '../../layout.ts'
import type { RulerCell, RulerPanel, Tone } from '../picture.ts'

type Range = Pick<RulerPanel, 'from' | 'to' | 'step' | 'mod' | 'numbers' | 'title' | 'beside'>
type Face = Pick<RulerCell, 'tone' | 'out'>

/** The number as it is written: with `mod: 8`, 8 is 0 again. */
export const written = (p: Pick<RulerPanel, 'mod'>, v: number) => (p.mod ? ((v % p.mod) + p.mod) % p.mod : v)

function cells(range: Range, face: (from: number, to: number) => Face, name?: (i: number, from: number) => string): RulerCell[] {
  const step = range.step ?? 1
  const out: RulerCell[] = []
  for (let v = range.from, i = 0; v < range.to; v += step, i++) {
    const to = Math.min(range.to, v + step)
    out.push({ id: `c${v}`, from: v, to, name: name ? name(i, v) : String(written(range, v)), ...face(v, to) })
  }
  return out
}

export interface SenderState {
  id: string
  /** The oldest number not acknowledged, the next one to send, the end of the window. */
  acked: number
  next: number
  limit: number
  /** The names of the three edges; an empty one is not drawn. */
  names?: [string, string, string]
  /** The words of the window under the ruler. */
  window?: string
  name?: (i: number, from: number) => string
  /** First numbers of cells that look different on this step: lost, sent again, answered one by one. */
  tones?: Record<number, Tone>
}

/** Before `acked` settled, up to `next` in flight, up to `limit` free to send, after that out of the window. */
export function sender(range: Range, s: SenderState): RulerPanel {
  if (s.acked > s.next) throw new Error(`${s.next} is sent before ${s.acked} is acknowledged`)
  // A window may shrink below what is already on its way: nothing more is sent then.
  const limit = Math.max(s.acked, Math.min(range.to, s.limit))
  const [a, n, l] = s.names ?? ['acked', 'next', 'limit']
  return {
    ...range, kind: 'ruler', id: s.id,
    cells: cells(range, (from, to) => (s.tones?.[from] ? { tone: s.tones[from] } : to <= s.acked ? { tone: 'done' } : to <= s.next ? { tone: 'seen' } : to <= limit ? {} : { out: true }), s.name),
    windows: [{ id: 'window', from: s.acked, to: limit, label: s.window ?? 'window' }],
    edges: [{ id: 'acked', name: a, at: s.acked }, { id: 'next', name: n, at: s.next }, { id: 'limit', name: l, at: limit, side: 'end' as const }].filter((e) => e.name),
  }
}

export interface ReceiverState {
  id: string
  /** Everything before this number has arrived. */
  expects: number
  /** The end of what it accepts. */
  limit: number
  /** First numbers of the cells that arrived out of order and are kept. */
  kept?: number[]
  name?: SenderState['name']
  names?: { edge?: string; window?: string }
  tones?: Record<number, Tone>
}

export function receiver(range: Range, s: ReceiverState): RulerPanel {
  const limit = Math.max(s.expects, Math.min(range.to, s.limit))
  return {
    ...range, kind: 'ruler', id: s.id,
    cells: cells(range, (from, to) => (s.tones?.[from] ? { tone: s.tones[from] } : to <= s.expects ? { tone: 'done' } : s.kept?.includes(from) ? { tone: 'seen' } : to <= limit ? {} : { out: true }), s.name),
    windows: [{ id: 'window', from: s.expects, to: limit, label: s.names?.window ?? 'will accept' }],
    edges: [{ id: 'expects', name: s.names?.edge ?? 'expects', at: s.expects }],
  }
}

/** What is wrong with a panel's data ([] when it is good). */
export function rulerProblems(p: RulerPanel): string[] {
  const out: string[] = []
  const step = p.step ?? 1
  if (!(p.to > p.from && step > 0)) return [`${p.id}: from must be before to, and step above 0`]
  const sorted = [...p.cells].sort((a, b) => a.from - b.from)
  sorted.forEach((c, i) => {
    if (!(c.from >= p.from && c.to <= p.to && c.from < c.to)) out.push(`${p.id}: no stretch ${c.from} to ${c.to}`)
    else if (Math.floor((c.from - p.from) / step) !== Math.ceil((c.to - p.from) / step) - 1) out.push(`${p.id}: ${c.from} to ${c.to} crosses a step of ${step}; a row could end inside it`)
    if (i && sorted[i - 1].to > c.from) out.push(`${p.id}: ${c.from} is covered twice`)
  })
  for (const w of p.windows ?? []) if (w.from > w.to || w.from < p.from || w.to > p.to) out.push(`${p.id}: window ${w.id} is not on the ruler`)
  for (const e of p.edges ?? []) if (e.at < p.from || e.at > p.to) out.push(`${p.id}: edge ${e.name} is not on the ruler`)
  if (p.cells.filter((c) => c.tone === 'now').length > 1) out.push(`${p.id}: two cells are "now"`)
  return out
}

/* ---------------------------------------------------------------- layout */

interface Common {
  id: string
  tone?: Tone
}
/** What the stage draws. `x` and `y` move; everything else of an item changes in place. */
export type RulerItem =
  /** A cell: dashed when it is out of the window. */
  | (Common & { shape: 'cell'; x: number; y: number; w: number; h: number; text: string; dash?: boolean })
  /** A window's bar; an open end goes on in the next row. */
  | (Common & { shape: 'window'; x: number; y: number; w: number; h: number; level: number; open: ('left' | 'right')[] })
  /** An edge's line, in the parts that no other name covers. */
  | (Common & { shape: 'line'; x: number; y: number; parts: [number, number][] })
  | (Common & { shape: 'text'; x: number; y: number; text: string; size: number; mono: boolean; anchor: 'start' | 'middle' })
  /** The small box before a window's words. */
  | (Common & { shape: 'swatch'; x: number; y: number; level: number })

export interface RulerPlaced {
  w: number
  h: number
  /** The least width it can be drawn in. */
  need: number
  rows: number
  steps: RulerItem[][]
}

const EDGE_H = 17
const WINDOW_H = 9
const WINDOW_GAP = 4
const CELL_H = 34
const NUMBER_H = 18
const ROW_GAP = 16
const CELL_MAX = 52
const WIDEST = 720
const SMALL = 11.5
const TEXT = 12

/** All steps of one ruler at once: its rows, its scale and the room for names stay the same through the run. */
export function layout(steps: RulerPanel[], width: number): RulerPlaced {
  const p = steps[0]
  const step = p.step ?? 1
  const count = Math.max(1, Math.ceil((p.to - p.from) / step))
  const whole = count === 1
  const numbers = p.numbers !== false
  const mono = (t: string, size = TEXT) => textWidth(t, size)

  const names = new Map<string, number>()
  const bars = new Map<string, number>()
  let widest = 0
  for (const s of steps) {
    for (const e of s.edges ?? []) names.set(e.id, Math.max(names.get(e.id) ?? 0, mono(`${e.name} ${written(p, e.at)}`, SMALL)))
    for (const w of s.windows ?? []) bars.set(w.id, Math.max(bars.get(w.id) ?? 0, textWidth(w.label, TEXT, false, 500)))
    for (const c of s.cells) if (c.to - c.from <= step) widest = Math.max(widest, mono(c.name ?? ''))
  }
  const numW = Math.max(mono(String(written(p, p.from))), mono(String(p.mod ? p.mod - 1 : p.to)))
  const pad = Math.max(10, numbers ? Math.ceil(numW / 2) + 2 : 0)
  const usable = Math.max(60, Math.min(width, WIDEST) - 2 * pad)
  const cell = Math.max(24, widest + 12)
  const rows = whole ? 1 : Math.ceil(count / Math.max(1, Math.floor(usable / cell)))
  const perRow = Math.ceil(count / rows)
  const u = whole ? usable : Math.min(CELL_MAX, usable / perRow)
  const W = 2 * pad + perRow * u

  const bandY = names.size * EDGE_H
  const cellY = bandY + bars.size * (WINDOW_H + WINDOW_GAP)
  const rowH = cellY + CELL_H + (numbers ? NUMBER_H : 0)
  const rowY = (k: number) => k * (rowH + ROW_GAP)
  /** Between two rows a number belongs to the start of the second one, or with 'end' to the end of the first. */
  const spot = (v: number, side: 'start' | 'end' = 'start') => {
    const k = (v - p.from) / step
    let row = Math.min(rows - 1, Math.floor(k / perRow))
    if (side === 'end' && row > 0 && k === row * perRow) row--
    return { row, x: pad + (k - row * perRow) * u }
  }

  // The words of the windows, under the last row, each in a place of its own.
  const words = new Map<string, { x: number; y: number; level: number }>()
  let lx = pad
  let ly = rows * (rowH + ROW_GAP) - ROW_GAP + 18
  let level = 0
  for (const [id, w] of bars) {
    if (lx > pad && lx + 20 + w > W) {
      lx = pad
      ly += 20
    }
    words.set(id, { x: lx, y: ly, level: level++ })
    lx += 20 + w + 24
  }
  const wide = Math.max(0, ...bars.values()) + 20 + pad

  const place = (s: RulerPanel): RulerItem[] => {
    const out: RulerItem[] = []
    const cuts = new Set([p.from, p.to])
    for (const c of s.cells) {
      const a = spot(c.from)
      out.push({ shape: 'cell', id: c.id, x: a.x, y: rowY(a.row) + cellY, w: spot(c.to, 'end').x - a.x, h: CELL_H, text: c.name ?? '', tone: c.tone, dash: c.out })
      cuts.add(c.from).add(c.to)
    }
    // Numbers under the borders: the two ends of a row first, then as many between them as fit.
    if (numbers)
      for (let row = 0; row < rows; row++) {
        const a = p.from + row * perRow * step
        const b = Math.min(p.to, a + perRow * step)
        const write = (v: number, x: number) => out.push({ shape: 'text', id: `n${row}-${v}`, x, y: rowY(row) + cellY + CELL_H + 14, text: String(written(p, v)), size: TEXT, mono: true, anchor: 'middle' })
        const endX = spot(b, 'end').x
        let last = -Infinity
        for (const v of [a, ...[...cuts].sort((x, y) => x - y).filter((v) => v > a && v < b)]) {
          const x = spot(v).x
          if (x - last < numW + 8 || endX - x < numW + 8) continue
          write(v, x)
          last = x
        }
        write(b, endX)
      }
    for (const w of s.windows ?? []) {
      const { x, y, level } = words.get(w.id)!
      const a = spot(w.from)
      const b = w.to > w.from ? spot(w.to, 'end') : a
      for (let row = a.row; row <= b.row; row++) {
        const x0 = row === a.row ? a.x : pad
        const x1 = row === b.row ? b.x : pad + perRow * u
        out.push({
          shape: 'window', id: `${w.id}~${row}`, tone: w.tone, level, x: x0, y: rowY(row) + bandY + level * (WINDOW_H + WINDOW_GAP), w: Math.max(3, x1 - x0), h: WINDOW_H,
          open: [...(row > a.row ? (['left'] as const) : []), ...(row < b.row ? (['right'] as const) : [])],
        })
      }
      out.push({ shape: 'swatch', id: `${w.id}-box`, x, y: y - 7, level }, { shape: 'text', id: `${w.id}-words`, x: x + 20, y: y + 4, text: w.label, size: TEXT, mono: false, anchor: 'start' })
    }
    // Each edge writes its name on a line of its own; its stem stops where another name stands.
    const edges = [...names.keys()].flatMap((id, k) => {
      const e = s.edges?.find((o) => o.id === id)
      if (!e) return []
      const { row, x } = spot(e.at, e.side)
      const text = `${e.name} ${written(p, e.at)}`
      const half = Math.min(W / 2, mono(text, SMALL) / 2 + 1)
      return [{ id, x, tone: e.tone, text, half, tx: Math.max(half, Math.min(W - half, x)), base: rowY(row) + k * EDGE_H + 10, end: rowY(row) + cellY + CELL_H + 3 }]
    })
    for (const e of edges) {
      const parts: [number, number][] = []
      let y = e.base + 4
      for (const o of edges) {
        if (o.base <= e.base || o.base > e.end || Math.abs(o.tx - e.x) >= o.half + 2) continue
        if (o.base - 11 > y) parts.push([y, o.base - 11])
        y = o.base + 4
      }
      if (e.end > y) parts.push([y, e.end])
      out.push({ shape: 'line', id: `${e.id}-line`, tone: e.tone, x: e.x, y: 0, parts }, { shape: 'text', id: `${e.id}-name`, tone: e.tone, x: e.tx, y: e.base, text: e.text, size: SMALL, mono: true, anchor: 'middle' })
    }
    return out
  }

  const need = Math.ceil(Math.max(whole ? 120 : 2 * pad + cell, wide, ...names.values()))
  return { w: Math.max(W, wide), h: bars.size ? ly + 10 : rows * (rowH + ROW_GAP) - ROW_GAP, need, rows, steps: steps.map(place) }
}
