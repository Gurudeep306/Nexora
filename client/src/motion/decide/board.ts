/*
  Nexora Motion, decide: the board. A step is a list of items worked out for a
  width: boxes, words and wires, each with an id. An item that keeps its id
  between two steps glides; a new one fades in; a new wire is drawn from its
  start. Nothing here draws; BoardStage does.
*/
import { textWidth, wrapLines } from '../layout.ts'
import type { Lesson } from '../model.ts'

/** rest: there · quiet: background · strong: this step is about it · now: filled ink · hot: the accent · ok, bad: a verdict · ghost: not there (yet) */
export type Tone = 'rest' | 'quiet' | 'strong' | 'now' | 'hot' | 'ok' | 'bad' | 'ghost'

export interface BoxItem {
  k: 'box'
  id: string
  x: number
  y: number
  w: number
  h: number
  label: string
  lines: string[]
  size: number
  mono: boolean
  tone: Tone
  /** frame: holds other boxes and has its name in the top left corner. left: words start at the left. */
  look: 'cell' | 'frame' | 'left'
}
export interface TextItem {
  k: 'text'
  id: string
  x: number
  y: number
  text: string
  size: number
  mono: boolean
  bold: boolean
  tone: Tone
  anchor: 'start' | 'middle' | 'end'
}
export interface WireItem {
  k: 'wire'
  id: string
  pts: [number, number][]
  tone: Tone
  dashed: boolean
}
export type Item = BoxItem | TextItem | WireItem

export interface BoardFrame {
  title: string
  text?: string
  result?: string
  draw: (w: number) => Item[]
}

/** The widest a board is drawn; wider columns centre it. */
export const BOARD_MAX = 640
export const LINE = 1.25
const PAD = 2

const MIN_SIZE = 11
/** The width left for words in a box. */
const room = (w: number, look: BoxItem['look']) => (look === 'left' ? w - 16 : w - 2 * PAD)

/** Lines that break only at spaces; null when a word is wider than the line. */
function wordLines(label: string, size: number, max: number, mono: boolean): string[] | null {
  const out: string[] = []
  for (const part of label.split('\n')) {
    let line = ''
    for (const word of part.split(' ')) {
      if (word.length > 1 && textWidth(word, size, mono, 600) > max) return null
      const next = line ? `${line} ${word}` : word
      if (line && textWidth(next, size, mono, 600) > max) {
        out.push(line)
        line = word
      } else line = next
    }
    out.push(line)
  }
  return out
}

/** The largest size, down to 11 px, at which no word is cut and the lines fit the height. */
function fitLabel(label: string, size: number, max: number, height: number, mono: boolean): { size: number; lines: string[] } {
  if (!label) return { size, lines: [] }
  for (let s = size; s >= MIN_SIZE; s--) {
    const lines = wordLines(label, s, max, mono)
    if (lines && lines.length * s * LINE <= height) return { size: s, lines }
  }
  return { size: MIN_SIZE, lines: wordLines(label, MIN_SIZE, max, mono) ?? wrapLines(label, MIN_SIZE, Math.max(max, 24), mono, 600) }
}

export class Pen {
  items: Item[] = []
  w: number
  constructor(w: number) {
    this.w = w
  }
  /** True on a phone. */
  get slim() {
    return this.w < 480
  }
  box(id: string, x: number, y: number, w: number, h: number, label: string, tone: Tone = 'rest', o: { size?: number; mono?: boolean; look?: BoxItem['look'] } = {}) {
    const { mono = false, look = 'cell' } = o
    const { size, lines } = fitLabel(label, o.size ?? 13, room(w, look), look === 'frame' ? Infinity : h, mono)
    this.items.push({ k: 'box', id, x, y, w, h, label, lines, size, mono, tone, look })
    return this
  }
  text(id: string, x: number, y: number, text: string, o: { size?: number; mono?: boolean; bold?: boolean; tone?: Tone; anchor?: TextItem['anchor'] } = {}) {
    const { size = 13, mono = false, bold = false, tone = 'quiet', anchor = 'start' } = o
    this.items.push({ k: 'text', id, x, y, text, size, mono, bold, tone, anchor })
    return this
  }
  wire(id: string, pts: [number, number][], tone: Tone = 'rest', dashed = false) {
    this.items.push({ k: 'wire', id, pts, tone, dashed })
    return this
  }
}

const bottom = (i: Item) => (i.k === 'box' ? i.y + i.h : i.k === 'text' ? i.y + i.size * 0.7 : Math.max(...i.pts.map((p) => p[1])))

/** One height for the whole run, so the controls under it never move. */
export const boardHeight = (frames: BoardFrame[], w: number) => Math.ceil(Math.max(...frames.flatMap((f) => f.draw(w).map(bottom)))) + 4

export const asLesson = (title: string, frames: BoardFrame[]): Lesson => ({
  id: title,
  eyebrow: '',
  title,
  frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: f.text, result: f.result } })),
})

/* ------------------------------------------------ what is wrong with it */

type R = { x: number; y: number; w: number; h: number }
const rectOf = (t: TextItem): R => {
  const w = textWidth(t.text, t.size, t.mono, t.bold ? 600 : 500)
  return { x: t.x - (t.anchor === 'middle' ? w / 2 : t.anchor === 'end' ? w : 0), y: t.y - t.size * 0.6, w, h: t.size * 1.2 }
}
const meet = (a: R, b: R, slack = 0.5) => a.x + slack < b.x + b.w && b.x + slack < a.x + a.w && a.y + slack < b.y + b.h && b.y + slack < a.y + a.h
const crosses = (a: [number, number], b: [number, number], r: R) => {
  for (let i = 0; i <= 40; i++) {
    const x = a[0] + ((b[0] - a[0]) * i) / 40
    const y = a[1] + ((b[1] - a[1]) * i) / 40
    if (x > r.x + 1 && x < r.x + r.w - 1 && y > r.y + 1 && y < r.y + r.h - 1) return true
  }
  return false
}

/** Everything untidy in one step at one width ([] when it is clean). */
export function boardProblems(items: Item[], w: number): string[] {
  const out: string[] = []
  const ids = items.map((i) => i.id)
  if (new Set(ids).size !== ids.length) out.push(`an id is used twice: ${ids.filter((x, i) => ids.indexOf(x) !== i)}`)
  const boxes = items.filter((i): i is BoxItem => i.k === 'box')
  const solid = boxes.filter((b) => b.look !== 'frame')
  const texts = items.filter((i): i is TextItem => i.k === 'text')
  const wires = items.filter((i): i is WireItem => i.k === 'wire')
  for (const b of boxes) {
    if (b.x < -0.5 || b.x + b.w > w + 0.5 || b.y < 0) out.push(`${b.id} leaves the board`)
    if (b.size < 11) out.push(`${b.id} is under 11 px`)
    if (b.look === 'frame') {
      const name: R = { x: b.x + 12, y: b.y + 8, w: textWidth(b.lines.join(' '), b.size, b.mono), h: 16 }
      for (const o of solid) if (meet(name, o)) out.push(`${o.id} covers the name of ${b.id}`)
      for (const o of solid) {
        const inside = o.x >= b.x && o.x + o.w <= b.x + b.w && o.y >= b.y && o.y + o.h <= b.y + b.h
        if (meet(o, b) && !inside) out.push(`${o.id} is half in ${b.id}`)
      }
      continue
    }
    if (b.lines.length * b.size * LINE > b.h + 1) out.push(`the words of ${b.id} are taller than it (${b.lines.join(' / ')})`)
    // A browser's font can be a little wider than the widths used without one: the smallest size keeps 5% spare.
    const spare = b.size > MIN_SIZE ? 1 : 1.05
    if (b.label.split(/\s/).some((word) => word.length > 1 && (!b.lines.some((l) => l.includes(word)) || textWidth(word, b.size, b.mono, 600) * spare > room(b.w, b.look)))) out.push(`a word of ${b.id} is cut (${b.lines.join(' / ')})`)
    for (const l of b.lines) if (textWidth(l, b.size, b.mono) > b.w - 4) out.push(`the words of ${b.id} are wider than it (${l})`)
  }
  solid.forEach((a, i) => solid.slice(i + 1).forEach((b) => meet(a, b) && out.push(`${a.id} and ${b.id} overlap`)))
  for (const t of texts) {
    const r = rectOf(t)
    if (t.size < 11) out.push(`${t.id} is under 11 px`)
    if (r.x < -0.5 || r.x + r.w > w + 0.5 || r.y < -0.5) out.push(`the words ${t.id} leave the board (“${t.text}”)`)
    for (const b of solid) if (meet(r, b)) out.push(`the words ${t.id} are on ${b.id}`)
    for (const o of texts) if (o.id > t.id && meet(r, rectOf(o))) out.push(`the words ${t.id} and ${o.id} overlap`)
  }
  for (const wi of wires)
    for (let i = 1; i < wi.pts.length; i++) {
      for (const b of solid) if (crosses(wi.pts[i - 1], wi.pts[i], b)) out.push(`the wire ${wi.id} runs over ${b.id}`)
      for (const t of texts) if (crosses(wi.pts[i - 1], wi.pts[i], rectOf(t))) out.push(`the wire ${wi.id} runs over the words ${t.id}`)
    }
  return out
}
