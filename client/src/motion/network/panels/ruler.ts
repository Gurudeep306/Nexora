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
import { line, type Item, type Placed, type Pt } from './item.ts'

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

/** A window's bar: round at an end that is its own, square where it goes on in the next row. The commands never change, so it can move. */
function bar(x: number, y: number, w: number, h: number, openLeft: boolean, openRight: boolean) {
  const round = Math.min(h / 2, w / 2)
  const l = openLeft ? 0 : round
  const r = openRight ? 0 : round
  const end = x + w
  const low = y + h
  return `M${x + l} ${y}L${end - r} ${y}C${end} ${y} ${end} ${low} ${end - r} ${low}L${x + l} ${low}C${x} ${low} ${x} ${y} ${x + l} ${y}Z`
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
export function layout(steps: RulerPanel[], width: number): Placed {
  const p = steps[0]
  const step = p.step ?? 1
  const count = Math.max(1, Math.ceil((p.to - p.from) / step))
  const whole = count === 1
  const numbers = p.numbers !== false
  const cut = new Set<string>()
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
  // In the middle of the stage: rulers with one range stand under each other.
  const left = Math.max(0, (width - W) / 2)
  const right = left + W

  const bandY = names.size * EDGE_H
  const cellY = bandY + bars.size * (WINDOW_H + WINDOW_GAP)
  const rowH = cellY + CELL_H + (numbers ? NUMBER_H : 0)
  const rowY = (k: number) => k * (rowH + ROW_GAP)
  /** Between two rows a number belongs to the start of the second one, or with 'end' to the end of the first. */
  const spot = (v: number, side: 'start' | 'end' = 'start') => {
    const k = (v - p.from) / step
    let row = Math.min(rows - 1, Math.floor(k / perRow))
    if (side === 'end' && row > 0 && k === row * perRow) row--
    return { row, x: left + pad + (k - row * perRow) * u }
  }

  // The words of the windows, under the last row, each in a place of its own.
  const words = new Map<string, { x: number; y: number; level: number }>()
  const wide = Math.max(0, ...bars.values()) + 20 + pad
  const start = Math.max(0, Math.min(left + pad, width - wide))
  let lx = start
  let ly = rows * (rowH + ROW_GAP) - ROW_GAP + 18
  let level = 0
  for (const [id, w] of bars) {
    if (lx > start && lx + 20 + w > right) {
      lx = start
      ly += 20
    }
    words.set(id, { x: lx, y: ly, level: level++ })
    lx += 20 + w + 24
  }

  const place = (s: RulerPanel): Item[] => {
    const out: Item[] = []
    const id = (thing: string) => `${p.id}.${thing}`
    const cuts = new Set([p.from, p.to])
    for (const c of s.cells) {
      const a = spot(c.from)
      const w = spot(c.to, 'end').x - a.x
      const y = rowY(a.row) + cellY
      const cls = c.out ? 'nt-ruler-cell is-out' : 'nt-ruler-cell'
      out.push({ k: 'rect', id: id(c.id), cls, tone: c.tone, x: a.x, y, w, h: CELL_H })
      if (c.name) out.push({ k: 'text', id: id(`${c.id}-name`), cls: 'nt-ruler-name', tone: c.tone, x: a.x + w / 2, y: y + CELL_H / 2, t: c.name, anchor: 'middle' })
      if (c.name && textWidth(c.name, TEXT) > w - 4) cut.add(c.name)
      cuts.add(c.from).add(c.to)
    }
    // Numbers under the borders: the two ends of a row first, then as many between them as fit.
    if (numbers)
      for (let row = 0; row < rows; row++) {
        const a = p.from + row * perRow * step
        const b = Math.min(p.to, a + perRow * step)
        const write = (v: number, x: number) => out.push({ k: 'text', id: id(`n${row}-${v}`), cls: 'nt-ruler-number', x, y: rowY(row) + cellY + CELL_H + 10, t: String(written(p, v)), anchor: 'middle' })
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
        const x0 = row === a.row ? a.x : left + pad
        const x1 = row === b.row ? b.x : left + pad + perRow * u
        const top = rowY(row) + bandY + level * (WINDOW_H + WINDOW_GAP)
        out.push({ k: 'path', id: id(`${w.id}~${row}`), cls: `nt-ruler-window nt-ruler-${level + 1}`, tone: w.tone, d: bar(x0, top, Math.max(3, x1 - x0), WINDOW_H, row > a.row, row < b.row) })
      }
      out.push(
        { k: 'rect', id: id(`${w.id}-box`), cls: `nt-ruler-window nt-ruler-${level + 1}`, tone: w.tone, x, y: y - 4, w: 14, h: 8, r: 4 },
        { k: 'text', id: id(`${w.id}-words`), cls: 'nt-ruler-words', x: x + 20, y, t: w.label },
      )
    }
    // Each edge writes its name on a line of its own; its stem stops where another name stands.
    const edges = [...names.keys()].flatMap((name, k) => {
      const e = s.edges?.find((o) => o.id === name)
      if (!e) return []
      const { row, x } = spot(e.at, e.side)
      const text = `${e.name} ${written(p, e.at)}`
      const half = Math.min(W / 2, mono(text, SMALL) / 2 + 1)
      return [{ name, x, tone: e.tone, text, half, tx: Math.max(left + half, Math.min(right - half, x)), base: rowY(row) + k * EDGE_H + 10, end: rowY(row) + cellY + CELL_H + 3 }]
    })
    for (const e of edges) {
      const parts: Pt[][] = []
      let y = e.base + 4
      for (const o of edges) {
        if (o.base <= e.base || o.base > e.end || Math.abs(o.tx - e.x) >= o.half + 2) continue
        if (o.base - 11 > y + 3) parts.push([[e.x, y], [e.x, o.base - 11]])
        y = o.base + 4
      }
      // As many parts on every step, so that the line can move; the ones not needed are empty.
      while (parts.length < names.size) parts.push([[e.x, Math.min(y, e.end)], [e.x, (y = e.end)]])
      out.push(
        { k: 'path', id: id(`${e.name}-line`), cls: 'nt-ruler-edge', tone: e.tone, d: parts.map((q) => line(...q)).join('') },
        { k: 'text', id: id(`${e.name}-name`), cls: 'nt-ruler-edge-name', tone: e.tone, x: e.tx, y: e.base - 4, t: e.text, anchor: 'middle' },
      )
    }
    return out
  }

  const need = Math.ceil(Math.max(whole ? 120 : 2 * pad + cell, wide, ...names.values()))
  const placed = steps.map(place)
  return { h: bars.size ? ly + 10 : rows * (rowH + ROW_GAP) - ROW_GAP, need, steps: placed, ...(cut.size ? { cut: [...cut] } : {}) }
}
