/*
  Nexora Motion: layout. Places every block of a frame from the structure it
  belongs to, for a given width, so the same lesson reads on a phone and a
  wide screen. Sizes are measured from the text they hold (uniform across the
  whole lesson per structure, so blocks never resize between steps).
  Units are CSS pixels at scale 1.
*/
import type { Block, Frame, Lesson, Side, Structure, Tone } from './model.ts'
import { measureSpace, spaceLayout, type SpaceMetrics, type SpacePlot } from './spacetime.ts'
import { ringLayout, type RingPlot } from './ring.ts'
import { FLOW_GAP, flowGaps, flowPaths, keepPlaces } from './flow.ts'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Placed extends Rect {
  id: string
  /** Wrap text mode: the value is drawn in whole lines at this size (px), never shrunk or trimmed. */
  wrap?: number
  /** Where pointer tags sit for this block. */
  tagSide: 'top' | 'bottom' | 'right'
  /** No pointer tag ever sits here, so the picture keeps no room for one. */
  tagless?: boolean
  /** How this block arrives and leaves (stack drops in, queue slides in). */
  enter: [number, number]
  /** The block's `under` caption sits to its left (hash buckets) instead of under it. */
  capLeft?: boolean
  /** Enters by growing from its left edge (timeline bars). */
  grow?: boolean
}

export interface Caption {
  id: string
  text: string
  x: number
  y: number
}

/** A tray drawn behind a structure (stack, queue, array). */
export interface Tray extends Rect {
  id: string
  /** Open side of the tray, if any (a stack is open at the top). */
  open?: 'top'
  /** A named group (a scope's frame): the Ink grammar keeps its outline and drops every other tray (03 §G6 item 7). */
  named?: boolean
  /** Something that never came to be (a call without room): a dashed outline in the fault colour. */
  refused?: boolean
}

/** Small mono text placed by a structure (table and grid headers, time ticks). */
export interface Mark extends Caption {
  anchor: 'start' | 'middle' | 'end'
  /** Large text set between structures (an operator). */
  big?: boolean
  /** Ordinary reading text rather than mono (a message label, a set name). */
  sans?: boolean
  tone?: Tone
  /** Connectors keep off it (a band's name): the router treats it as an obstacle. */
  clear?: boolean
}

/** A drawn line that is not a connector between blocks: an axis, a tick, a lifeline, a message. */
export interface Line {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
  kind: 'axis' | 'tick' | 'life' | 'msg'
  tone?: Tone
  /** An arrowhead at (x2, y2). */
  head?: boolean
  /** A lost message: a cross where it ends. */
  lost?: boolean
}

/** A drawn circle that is not a block: a Venn set, an interval's end. */
export interface Shape {
  id: string
  cx: number
  cy: number
  r: number
  kind: 'set' | 'end'
  tone?: Tone
  /** An interval end that is open (hollow). */
  hollow?: boolean
}

/** A shaded region over cells (a K-map group). */
export interface Zone extends Rect {
  id: string
  tone: Tone
  label?: string
  /** Where the zone's legend chip sits (under the grid), when it has a label. */
  legend?: [number, number]
  /** Open sides: a group that wraps round the map's edge is drawn as open-ended pieces. */
  open?: Side[]
  /** Venn: the region to shade (set ids that are in, e.g. "AB"), drawn with the sets' circles. */
  venn?: string
  /** A piece cut out of a line of text (`tape`). */
  piece?: boolean
}

/** A vertical marker (a timeline's clock). */
export interface Rule {
  id: string
  x: number
  y0: number
  y1: number
  label: string
}

export type Plot = (SpacePlot | RingPlot) & { x: number; y: number }

export interface FrameLayout {
  blocks: Record<string, Placed>
  titles: Caption[]
  trays: Tray[]
  marks: Mark[]
  zones: Zone[]
  rules: Rule[]
  /** Start arrows (state machines): from a point to the start state's edge. */
  starts: { id: string; from: [number, number]; to: [number, number] }[]
  lines: Line[]
  shapes: Shape[]
  /** Pictures with a drawing of their own (Plots.tsx), each at its corner. */
  plots: Plot[]
  /** Areas connectors keep off (marks with `clear`), for `routeWires`. */
  clear: Rect[]
  /** Everything drawn, for the camera. */
  bounds: Rect
  /** Which layout was chosen. */
  narrow: boolean
}

/* -------------------------------------------------------------- measuring */

export const FONT = {
  value: '600 18px var(--font-mono)',
  valueSize: 18,
  small: 11.5,
  tag: 12.5,
}

let ctx: CanvasRenderingContext2D | null | undefined
const cache = new Map<string, number>()

/** Width of text in px. Uses a canvas in the browser; an even estimate elsewhere (tests). */
export function textWidth(text: string, size: number, mono = true, weight = 600): number {
  const key = `${size}|${mono}|${weight}|${text}`
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  if (ctx === undefined) {
    try {
      ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')
    } catch {
      ctx = null
    }
  }
  let w: number
  if (ctx) {
    const family = mono ? "'JetBrains Mono Variable', ui-monospace, monospace" : "'Geist Variable', system-ui, sans-serif"
    ctx.font = `${weight} ${size}px ${family}`
    w = ctx.measureText(text).width
  } else {
    w = text.length * size * (mono ? 0.6 : 0.56)
  }
  cache.set(key, w)
  return w
}

const show = (v: string | number | null) => (v === null ? '' : String(v))

/** The longest a wrapped line may be inside a box (the widest box is 220 px). */
export const WRAP_MAX = 196
/** A server's stages and request tokens wrap sooner, so a column of them stays narrow enough for a phone. */
const PIPE_WRAP_MAX = 120
/** A file's path wraps at its folders, so two files sit side by side on a phone. */
const FILE_WRAP_MAX = 140
/** A loop's stations: two side by side and the counter between them still fit a phone. */
const LOOP_WRAP_MAX = 140
const wrapMax = (s: Structure | undefined) => s?.wrapMax ?? (s?.kind === 'pipeline' ? PIPE_WRAP_MAX : s?.kind === 'filemap' ? FILE_WRAP_MAX : s?.kind === 'loop' ? LOOP_WRAP_MAX : WRAP_MAX)
/** Line height for wrapped text at a size. */
export const lineHeight = (size: number) => Math.round(size * 1.25)

let words: Intl.Segmenter | null | undefined
/**
 * Break text into lines no wider than `max` px, at word boundaries
 * (Intl.Segmenter), so a long label is shown whole. A single word longer than
 * a line is broken between its characters (graphemes), never cut off.
 */
export function wrapLines(text: string, size: number, max: number, mono = true, weight = 600): string[] {
  if (!text) return ['']
  // A stage draws every wrapped label on every frame of a move: keep each answer (callers only read it).
  const key = `${size}|${max}|${mono}|${weight}|${text}`
  const hit = wrapped.get(key)
  if (hit) return hit
  if (wrapped.size >= WRAPPED_MAX) wrapped.clear()
  const lines = breakLines(text, size, max, mono, weight)
  wrapped.set(key, lines)
  return lines
}

const WRAPPED_MAX = 4000
const wrapped = new Map<string, string[]>()

function breakLines(text: string, size: number, max: number, mono: boolean, weight: number): string[] {
  if (words === undefined) {
    try {
      words = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'word' }) : null
    } catch {
      words = null
    }
  }
  const parts = words ? [...words.segment(text)].map((x) => x.segment) : text.split(/(\s+)/)
  const lines: string[] = []
  let line = ''
  const fits = (t: string) => textWidth(t, size, mono, weight) <= max
  for (const part of parts) {
    if (fits(line + part)) {
      line += part
      continue
    }
    if (line.trim()) lines.push(line.trimEnd())
    line = /^\s+$/.test(part) ? '' : part
    // A word longer than a whole line: break it between characters.
    while (line && !fits(line)) {
      let k = line.length - 1
      while (k > 1 && !fits(line.slice(0, k))) k--
      lines.push(line.slice(0, k))
      line = line.slice(k)
    }
  }
  if (line.trim() || !lines.length) lines.push(line.trimEnd())
  return lines
}

/** Is this structure's text in wrap mode (its own setting, or the whole run's)? */
const wraps = (s: Structure | undefined, m: { wrapAll?: boolean }) => !!s && (s.textMode === 'wrap' || (!!m.wrapAll && s.textMode !== 'fit'))
/** The size a structure's values are drawn at in wrap mode. */
const wrapSize = (s: Structure | undefined) => (s?.kind === 'table' || s?.kind === 'grid' || s?.kind === 'loop' ? 15 : s?.kind === 'filemap' && s.dense ? 14 : FONT.valueSize)

/** How far a value moving along its row leaves it (choreo.ts): past a neighbour, half a box each way; further, a whole box. */
export function rowLift(dx: number, w: number, h: number) {
  return Math.abs(dx) > w * 1.5 ? h + 6 : h / 2 + 4
}

/** Sizes per structure, the widest any frame of the lesson needs. */
export interface Metrics {
  /** Tight spacing for the whole run (Frame.snug): room is kept only for the tags and captions the run really has. */
  snug?: { tagged: Set<string>; under: Set<string> }
  /** Call stacks: the name column, every row of box widths each level has over the run, and each object's room. */
  stacks?: Record<string, { name: number; levels: number[][][]; objects: { id: string; w: number; h: number; far?: boolean; aims?: boolean }[] }>
  /** record: width of the data compartment; cell/circle: the block's width. */
  data: Record<string, number>
  /** Most slots a stack or queue ever holds in the lesson (its tray keeps that size). */
  cap: Record<string, number>
  /** Latest time any timeline reaches in the lesson (its scale keeps that size). */
  tmax: Record<string, number>
  /** Rows (arrays, queues, lists) whose values trade places in the run: the most places one moves in a step. */
  reach?: Record<string, number>
  /** Tight pictures only: structures a pointer names somewhere in the run; the others keep no room for a tag. */
  tagged?: Record<string, boolean>
  /** Arrays that ever show bars, or labelled ranges, somewhere in the run (their rows keep that height throughout). */
  tall?: Record<string, { bars: boolean; labelled: boolean; ranged: boolean; tagged?: boolean }>
  /** Grids and timelines: the widest row heading or lane name in the run (that column keeps its width). */
  heads?: Record<string, number>
  /** Trees with a caption under some node somewhere in the run (their levels keep that spacing). */
  notes?: Record<string, boolean>
  /** Grids: the widest gap between cells any frame of the run needs (for its arrows and their labels). */
  gaps?: Record<string, number>
  /** graph: the widest label on an arrow between two nodes of one row, over the whole run (the columns keep room for it). */
  edgeLabels?: Record<string, number>
  /** Wrap mode for every structure of the run (tests; a structure's own `textMode` still wins). */
  wrapAll?: boolean
  /** Wrap mode: the most lines a kind of block needs anywhere in the run (its height). */
  lines?: Record<string, number>
  /** Pipelines: each request token's lane for the whole run (tokens alive at once never share one). */
  lanes?: Record<string, Record<string, number>>
  /** Pipelines: how many lanes the run needs (the band keeps that height). */
  laneCount?: Record<string, number>
  /** Cards (classes, objects): each card's size, the largest it is anywhere in the run. */
  cards?: Record<string, { w: number; h: number }>
  /** Listings: the widest line, and the widest words beside a line, over the run. */
  listing?: Record<string, { w: number; note: number }>
  /** Space-time pictures: everything the run ever shows, so its scale and labels stay put. */
  space?: Record<string, SpaceMetrics>
  /** Classes: each column's width and each row's height over the run (so no card ever moves). */
  cardGrid?: Record<string, { cols: number[]; rows: number[] }>
}

/* ----------------------------------------------------------------- cards */

/** A card's sizes (UML's class box: the name, the fields, a rule, the methods). */
export const CARD = { min: 132, max: 300, padX: 12, name: 15, kind: 11.5, row: 12.5, rowH: 17, head: 34, kindH: 14, gap: 6 }

export interface CardRow {
  key: string
  lines: string[]
  /** the baseline area's top of its first line */
  y: number
  tone?: Tone
}

/** Where everything inside a card sits, for a card `w` wide (rows wrap, never cut). */
export function cardRows(b: Block, w: number): { nameY: number; kindY: number | null; rows: CardRow[]; rule: number | null; h: number } {
  // A line of a listing is a card with one row and no name; a basic block's name takes less room than a class's.
  const line = b.group === 'line'
  const headH = line ? 0 : b.group === 'block' ? 24 : CARD.head - 6
  const inner = Math.max(40, w - 2 * CARD.padX)
  const kind = b.fields.find((f) => f.key === 'kind')
  let y = line ? 0 : kind ? CARD.kindH + 6 : b.group === 'block' ? 3 : 6
  const kindY = kind ? 6 + CARD.kindH / 2 + 2 : null
  const nameY = y + headH / 2
  y += headH
  const rows: CardRow[] = []
  const section = (prefix: string) => {
    y += line ? 3 : CARD.gap
    for (const f of b.fields)
      if (f.key.startsWith(prefix)) {
        const lines = wrapLines(show(f.value), CARD.row, inner, true, 500)
        rows.push({ key: f.key, lines, y, tone: f.tone })
        y += lines.length * CARD.rowH
      }
    y += line ? 3 : CARD.gap
  }
  const hasF = b.fields.some((f) => f.key.startsWith('f:'))
  const hasM = b.fields.some((f) => f.key.startsWith('m:'))
  if (hasF || hasM) section('f:')
  const rule = hasM ? y : null
  if (hasM) section('m:')
  return { nameY, kindY, rows, rule, h: line ? y : Math.max(y, (b.group === 'block' ? 28 : CARD.head) + (kind ? CARD.kindH : 0)) + 2 }
}

/** A card's natural size: as wide as its widest line (within CARD.min…max), as tall as its rows. */
function cardSize(b: Block): { w: number; h: number } {
  const name = b.fields.find((f) => f.key === 'name')
  const kind = b.fields.find((f) => f.key === 'kind')
  let need = Math.max(textWidth(show(name?.value ?? ''), CARD.name, false, 600), kind ? textWidth(show(kind.value), CARD.kind, false, 500) : 0)
  for (const f of b.fields) if (f.key.startsWith('f:') || f.key.startsWith('m:')) need = Math.max(need, textWidth(show(f.value), CARD.row, true, 500))
  // Rounded up with a pixel spare, so the widest line never wraps by a fraction.
  const w = Math.ceil(Math.max(b.group === 'block' || b.group === 'line' ? 44 : CARD.min, Math.min(CARD.max, need + 2 * CARD.padX + 1)))
  return { w, h: cardRows(b, w).h }
}

const REF_W = 54
/** The height of a chip or a token (one line). */
const PILL_H = 34
const RECORD_H = 60
const CELL = 52
/** A plain cell in a snug run. */
const SNUG = 36
/** A part (parts.tsx): its drawing on top, its name under it. */
export const PART_W = 104
export const PART_H = 84
export const PART_ART = 60
const CIRCLE = 48
/** A node of a dense tree: small, so a whole parse tree fits a phone. */
const DENSE_CIRCLE = 30
/** One character of a line of text (`tape`). */
const CHAR_W = 16

export function measureLesson(lesson: Lesson): Metrics {
  return measureFrames(lesson.frames)
}

/** Sizes shared by every frame (a block keeps its width through the lesson). */
export function measureFrames(frames: Frame[], opts: { wrap?: boolean; tight?: boolean } = {}): Metrics {
  const lesson = { frames }
  const data: Record<string, number> = {}
  const lines: Record<string, number> = {}
  const cap: Record<string, number> = {}
  const tmax: Record<string, number> = {}
  // Foresight: rows whose values move along them get room to pass (reserved in every frame).
  const reach: Record<string, number> = {}
  for (let i = 1; i < frames.length; i++)
    for (const s of frames[i].structures) {
      const prev = frames[i - 1].structures.find((x) => x.id === s.id)
      if (s.kind === 'list') {
        // Records re-slotted by tidy(): how many slots one moves.
        for (const [id, k] of Object.entries(s.slots ?? {})) {
          const j = prev?.slots?.[id]
          if (j !== undefined && j !== k) reach[s.id] = Math.max(reach[s.id] ?? 0, Math.abs(j - k))
        }
        continue
      }
      if (s.kind !== 'array' && s.kind !== 'queue') continue
      const before = prev?.order ?? []
      ;(s.order ?? []).forEach((id, k) => {
        const j = before.indexOf(id)
        if (j >= 0 && j !== k) reach[s.id] = Math.max(reach[s.id] ?? 0, Math.abs(j - k))
      })
    }
  const tall: NonNullable<Metrics['tall']> = {}
  const heads: Record<string, number> = {}
  const notes: Record<string, boolean> = {}
  const snug: Metrics['snug'] = frames.some((f) => f.snug) ? { tagged: new Set(), under: new Set() } : undefined
  if (snug)
    for (const f of frames) {
      for (const t of f.pointers) if (t.to && f.blocks[t.to]) snug.tagged.add(f.blocks[t.to].of)
      for (const b of Object.values(f.blocks)) if (b.under) snug.under.add(b.of)
    }
  const gaps: Record<string, number> = {}
  for (const f of lesson.frames) for (const s of f.structures) if (s.kind === 'grid') gaps[s.id] = Math.max(gaps[s.id] ?? 0, gridGap(s, f))
  const edgeLabels: Record<string, number> = {}
  for (const f of lesson.frames)
    for (const s of f.structures) {
      if (s.kind !== 'graph' || !s.at) continue
      const at = s.at
      for (const l of Object.values(f.links)) if (l.label && at[l.from] && at[l.to] && l.from !== l.to && at[l.from][1] === at[l.to][1]) edgeLabels[s.id] = Math.max(edgeLabels[s.id] ?? 0, textWidth(l.label, 12) + 20)
    }
  for (const f of lesson.frames) for (const b of Object.values(f.blocks)) if (b.under) notes[b.of] = true
  for (const f of lesson.frames)
    for (const s of f.structures) {
      if (s.kind === 'grid' && s.rows?.length) heads[s.id] = Math.max(heads[s.id] ?? 0, ...s.rows.map((t) => textWidth(t, 12.5)))
      if (s.kind === 'timeline' && s.lanes?.some(Boolean)) heads[s.id] = Math.max(heads[s.id] ?? 0, ...s.lanes.map((t) => textWidth(t, 12.5)))
      if (s.kind !== 'array') continue
      const t = (tall[s.id] ??= { bars: false, labelled: false, ranged: false })
      t.bars ||= (s.order ?? []).some((id) => id && f.blocks[id]?.level !== undefined)
      t.labelled ||= (s.ranges ?? []).some((g) => g.label)
      t.ranged ||= !!s.ranges?.length
      if (s.tape || s.listing) t.tagged ||= f.pointers.some((p) => p.to && f.blocks[p.to]?.of === s.id)
    }
  for (const f of lesson.frames)
    for (const s of f.structures) {
      cap[s.id] = Math.max(cap[s.id] ?? 0, (s.order ?? []).length)
      if (s.messages) tmax[s.id] = Math.max(tmax[s.id] ?? 1, ...s.messages.map((x) => x.t1))
      if (s.spans) tmax[s.id] = Math.max(tmax[s.id] ?? 1, s.now ?? 0, ...Object.values(s.spans).map((x) => x.end), ...(s.ticks ?? []).map((k) => k.at))
    }
  for (const f of lesson.frames)
    for (const b of Object.values(f.blocks)) {
      const s = f.structures.find((x) => x.id === b.of)
      const key = `${b.of}:${b.group ?? b.shape}`
      const v = b.fields.find((x) => !x.ref)
      const text = v ? show(v.value) : ''
      const small = s?.kind === 'table' || s?.kind === 'grid'
      const wrapped = wraps(s, { wrapAll: opts.wrap }) && b.shape !== 'keys' && b.shape !== 'gate' && b.shape !== 'dot' && b.shape !== 'bar' ? wrapLines(text, wrapSize(s), wrapMax(s)) : null
      const tw = wrapped ? Math.max(...wrapped.map((t) => textWidth(t, wrapSize(s)))) : textWidth(text, small ? 15 : FONT.valueSize)
      if (wrapped) lines[key] = Math.max(lines[key] ?? 1, wrapped.length)
      let need: number
      if (b.shape === 'keys') {
        const keys = b.fields.filter((x) => !x.ref).map((x) => show(x.value))
        need = Math.max(30, ...keys.map((k) => textWidth(k, 16) + 18))
      } else if (b.shape === 'dot') need = 16
      else if (b.shape === 'record') need = Math.max(snug ? 34 : 58, tw + (snug ? 12 : 30))
      else if (b.shape === 'circle') need = s?.dense ? Math.max(DENSE_CIRCLE, textWidth(text, 14) + 10) : snug ? Math.max(38, tw + 12) : Math.max(CIRCLE, tw + 20)
      else if (b.shape === 'gate') need = 64
      else if (b.shape === 'part') need = Math.max(PART_W, tw + 20)
      else if (b.shape === 'bar') need = 0
      else if (s?.kind === 'table') {
        const head = s.columns?.[Number((b.group ?? 'col0').slice(3))] ?? ''
        need = Math.max(s.tight ? 44 : 52, tw + (s.tight ? 18 : 26), textWidth(head, 12, false, 600) + (s.tight ? 14 : 22))
      } else if (s?.kind === 'grid' && s.dense) need = Math.max(28, s.tight ? Math.ceil(textWidth(text, 14)) + 12 : tw + 10, ...(s.colHeads ?? []).map((t) => textWidth(t, 12.5) + 5))
      else if (s?.kind === 'grid') need = Math.max(snug ? 38 : 44, tw + (snug ? 14 : 18))
      else if (s?.tape) need = CHAR_W
      else if (s?.listing) need = textWidth(text, 14) + 18
      else if (s?.kind === 'filemap' && s.dense) need = Math.max(44, tw + 12)
      else if (s?.dense) need = Math.max(26, textWidth(text, 15) + 12)
      else if (s?.kind === 'frames') need = Math.max(snug ? SNUG : CALL.cell, tw + (snug ? 12 : 16))
      else need = Math.max(s?.kind === 'stack' && !snug ? 96 : s?.kind === 'hash' ? 46 : b.group === 'io' || s?.kind === 'loop' ? 44 : snug ? SNUG : CELL, tw + (s?.kind === 'loop' ? 14 : snug ? 12 : 24))
      // A variable's box is at least as wide as its name (the caption above it).
      if ((s?.kind === 'scope' || s?.kind === 'frames') && b.caption) need = Math.max(need, textWidth(b.caption, FONT.small, true, 500) + (snug ? 6 : 14))
      data[key] = Math.max(data[key] ?? 0, Math.min(need, s?.listing ? 480 : 220))
    }
  // Pipelines: a lane per request token, given when it first appears and kept
  // until it leaves; tokens alive in the same frame never share one.
  const lanes: Record<string, Record<string, number>> = {}
  const laneCount: Record<string, number> = {}
  for (const f of lesson.frames)
    for (const s of f.structures) {
      if (s.kind !== 'pipeline') continue
      const L = (lanes[s.id] ??= {})
      const here = Object.keys(s.place ?? {}).filter((id) => f.blocks[id])
      const used = new Set(here.filter((id) => id in L).map((id) => L[id]))
      for (const id of here) {
        if (id in L) continue
        let k = 0
        while (used.has(k)) k++
        L[id] = k
        used.add(k)
      }
      laneCount[s.id] = Math.max(laneCount[s.id] ?? 1, ...here.map((id) => L[id] + 1))
    }
  // Cards: the widest each one gets, then its height at that width, the tallest over the run.
  const cards: Record<string, { w: number; h: number }> = {}
  for (const f of lesson.frames) for (const b of Object.values(f.blocks)) if (b.shape === 'card') cards[b.id] = { w: Math.max(cards[b.id]?.w ?? 0, cardSize(b).w), h: 0 }
  for (const f of lesson.frames) for (const b of Object.values(f.blocks)) if (b.shape === 'card') cards[b.id].h = Math.max(cards[b.id].h, cardRows(b, cards[b.id].w).h)
  const cardGrid: Record<string, { cols: number[]; rows: number[] }> = {}
  for (const f of lesson.frames)
    for (const s of f.structures) {
      if (s.kind !== 'classes') continue
      const g = (cardGrid[s.id] ??= { cols: [], rows: [] })
      for (const [id, [c, r]] of Object.entries(s.at ?? {})) {
        const z = cards[id]
        if (!z || !f.blocks[id]) continue
        g.cols[c] = Math.max(g.cols[c] ?? 0, z.w)
        g.rows[r] = Math.max(g.rows[r] ?? 0, z.h)
      }
    }
  // The call stack: every row of boxes each level ever has, and the room each object ever needs.
  const stacks: NonNullable<Metrics['stacks']> = {}
  for (const f of lesson.frames)
    for (const s of f.structures) {
      if (s.kind !== 'frames') continue
      const g = (stacks[s.id] ??= { name: 0, levels: [], objects: [] })
      const w = (id: string) => data[`${s.id}:${f.blocks[id]?.group}`] ?? (snug ? SNUG : CELL)
      ;(s.calls ?? []).forEach((c, k) => {
        g.name = Math.max(g.name, textWidth(c.name, CALL.name), textWidth(c.note ?? (!s.rooms && k ? CALL.waits : ''), FONT.small, false, 500))
        const row = [...c.vars, ...(c.gives ? [c.gives] : [])].map(w)
        const rows = (g.levels[k] ??= [])
        if (!rows.some((r) => String(r) === String(row))) rows.push(row)
      })
      for (const o of s.objects ?? []) {
        let had = g.objects.find((x) => x.id === o.id)
        if (!had) g.objects.push((had = { id: o.id, w: 0, h: 0, far: o.far }))
        const cell = w(o.cells[0])
        // An object that points on has its name beside it: the arrows leave from below.
        had.aims ||= o.cells.some((x) => f.blocks[x]?.fields[0]?.ref)
        const row = o.cells.length * (cell + CALL.join) - CALL.join
        const name = textWidth(o.label, 12, false)
        had.w = Math.max(had.w, had.aims ? row + 10 + name : Math.max(row, name))
        had.h = Math.max(had.h, (snug ? 20 : 24) + (o.cells.some((x) => f.blocks[x]?.caption) ? CALL.cap : 0) + CALL.box)
      }
    }
  // A row whose values move along it keeps the room too: they pass there.
  let tagged: Record<string, boolean> | undefined
  if (opts.tight) {
    tagged = Object.fromEntries(Object.keys(reach).map((id) => [id, true]))
    for (const f of frames)
      for (const p of f.pointers) {
        const own = p.to ? f.blocks[p.to]?.of : undefined
        if (own) tagged[own] = true
      }
  }
  const listing: Record<string, { w: number; note: number }> = {}
  for (const f of lesson.frames)
    for (const s of f.structures) {
      if (s.kind !== 'listing') continue
      const g = (listing[s.id] ??= { w: 0, note: 0 })
      for (const id of s.order ?? []) if (id && cards[id]) g.w = Math.max(g.w, cards[id].w)
      for (const b of Object.values(s.beside ?? {})) g.note = Math.max(g.note, textWidth(b.text, 12))
    }
  return { snug, stacks, data, cap, tmax, reach, tagged, tall, heads, notes, gaps, edgeLabels, wrapAll: !!opts.wrap, lines, lanes, laneCount, cards, cardGrid, listing, space: measureSpace(frames) }
}

/** The call stack's sizes: a card's name, the caption over a box, the box, the padding, and the gaps between boxes, cards and object cells. */
const CALL = { name: 14, waits: 'waiting', cap: 14, box: 30, pad: 7, gap: 8, cell: 38, between: 5, bare: 30, join: 4 }

export function blockSize(b: Block, m: Metrics, s?: Structure): { w: number; h: number } {
  const base = baseSize(b, m, s)
  if (b.shape === 'card') return base
  // Wrap mode: the box grows by the extra lines its kind needs anywhere in the run.
  const n = m.lines?.[`${b.of}:${b.group ?? b.shape}`] ?? 1
  if (n > 1 && wraps(s, m) && b.shape !== 'keys' && b.shape !== 'gate' && b.shape !== 'dot') {
    const extra = (n - 1) * lineHeight(wrapSize(s))
    // A round node grows into a wider ellipse so its lines still fit inside.
    return b.shape === 'circle' ? { w: base.w + extra * 0.6, h: base.h + extra } : { w: base.w, h: base.h + extra }
  }
  return base
}

function baseSize(b: Block, m: Metrics, s?: Structure): { w: number; h: number } {
  if (b.shape === 'card') return m.cards?.[b.id] ?? cardSize(b)
  const d = m.data[`${b.of}:${b.group ?? b.shape}`] ?? CELL
  if (b.shape === 'gate') return { w: 64, h: 52 }
  if (b.shape === 'part') return { w: d, h: PART_H }
  if (b.shape === 'keys') return { w: d * Math.max(1, b.fields.filter((x) => !x.ref).length), h: 42 }
  if (b.shape === 'dot') return { w: 16, h: 16 }
  if (b.group === 'io') return { w: d, h: 44 }
  // Chips (a message's words on the wire) and request tokens are pills.
  if (b.group === 'chip' || b.group === 'token') return { w: d, h: PILL_H }
  if (s?.kind === 'table') return { w: d, h: 40 }
  if (s?.kind === 'grid' && s.dense) return { w: d, h: s.tight ? 31 : 34 }
  if (m.snug && s?.kind === 'grid') return { w: d, h: 32 }
  if (s?.kind === 'grid') return { w: d, h: Math.max(44, Math.min(d, 52)) }
  if (b.shape === 'record') return { w: d + refWidth(b) * Math.max(1, b.fields.filter((x) => x.ref).length), h: m.snug ? 46 : RECORD_H }
  if (b.shape === 'circle') return { w: d, h: s?.dense ? Math.max(DENSE_CIRCLE, Math.min(d, 38)) : Math.max(m.snug ? 38 : CIRCLE, Math.min(d, m.snug ? 42 : 64)) }
  if (s?.kind === 'stack') return { w: d, h: m.snug ? 34 : 44 }
  if (s?.kind === 'hash') return { w: d, h: 46 }
  if (s?.tape) return { w: d, h: 32 }
  if (s?.listing) return { w: d, h: 26 }
  if (s?.dense) return { w: d, h: s.kind === 'filemap' ? 30 : 34 }
  if (s?.kind === 'frames') return { w: d, h: CALL.box }
  if (s?.kind === 'loop') return { w: d, h: b.group === 'counter' ? 38 : 34 }
  return { w: d, h: m.snug ? SNUG : CELL }
}

/** The data compartment's width inside a record (the rest is the reference). */
export const refWidth = (b: Block) => (b.narrow ? 34 : REF_W)

/* ---------------------------------------------------------------- layout */

const TAG_BAND = 34
/** The room a structure keeps for pointer tags, and for the captions under its blocks: in a snug run only what the run has. */
const tagRoom = (m: Metrics, id: string) => (!m.snug || m.snug.tagged.has(id) ? TAG_BAND : 0)
const underRoom = (m: Metrics, id: string) => (!m.snug || m.snug.under.has(id) || m.snug.tagged.has(id) ? 22 : 0)
const headRoom = (s: Structure, m: Metrics) => (s.title && !s.inline ? (m.snug ? 22 : TITLE_H) + (s.capped ? 14 : 0) : 0)
/** Rows and tables: in a tight picture, without a pointer anywhere in the run, they give up the room for its tag. */
const QUIET = new Set(['array', 'grid', 'table'])
const TITLE_H = 26

interface Built {
  blocks: Placed[]
  trays: Tray[]
  w: number
  h: number
  marks?: Mark[]
  zones?: Zone[]
  rules?: Rule[]
  starts?: FrameLayout['starts']
  lines?: Line[]
  shapes?: Shape[]
  plots?: (SpacePlot | RingPlot)[]
  /** Sit centred on the row's height (an operator between two matrices). */
  centre?: boolean
}

type Builder = (s: Structure, f: Frame, m: Metrics, width: number) => Built

const size = (f: Frame, m: Metrics, s: Structure, id: string) => blockSize(f.blocks[id], m, s)

function refOf(f: Frame, id: string, key = 'next'): string | null {
  const v = f.blocks[id]?.fields.find((x) => x.key === key)?.value
  return typeof v === 'string' && f.blocks[v] ? v : null
}

/** A linked list: the chain from its root in rows, unlinked records hovering under the gap they will fill. */
const list: Builder = (s, f, m, width) => {
  const slots = s.slots ?? {}
  const chain = Object.keys(slots).filter((id) => f.blocks[id]).sort((a, b) => slots[a] - slots[b])
  const any = chain[0] ?? Object.keys(s.float ?? {})[0]
  if (!any) return { blocks: [], trays: [], w: 0, h: 0 }
  const { w, h } = size(f, m, s, any)
  // Arrows need room for a visible line and head; a phone gets the shortest gap that still reads.
  // With arrows both ways a little more, or a third node would squeeze into the row and shrink the text.
  const both = f.blocks[any].fields.some((x) => x.left)
  const gap = m.snug ? (both ? 28 : 24) : width < 520 ? 40 : 56
  const perRow = Math.max(1, Math.floor((width + gap) / (w + gap)))
  const nSlots = Math.max(-1, ...chain.map((id) => slots[id])) + 1
  const rows = Math.max(1, Math.ceil(nSlots / perRow))
  const floats = Object.entries(s.float ?? {}).filter(([id]) => f.blocks[id])
  const rowOf = (id: string | null | undefined) => (id && slots[id] !== undefined ? Math.floor(slots[id] / perRow) : -1)
  // Only rows with a record floating under them get the extra band.
  const floatRows = new Set<number>()
  for (const [id, near] of floats) {
    const r = rowOf(near) >= 0 ? rowOf(near) : rowOf(refOf(f, id))
    floatRows.add(r >= 0 ? r : rows - 1)
  }
  const floatBand = h + 64
  const rowGap = 40
  const top: number[] = []
  const band = tagRoom(m, s.id)
  let y = band
  for (let r = 0; r < rows; r++) {
    top.push(y)
    y += h + rowGap + band + (floatRows.has(r) ? floatBand : 0)
  }
  const out: Placed[] = []
  chain.forEach((id) => {
    const i = slots[id]
    out.push({ id, x: (i % perRow) * (w + gap), y: top[Math.floor(i / perRow)], w, h, tagSide: 'top', enter: [0, 14] })
  })
  // Floating records: under the gap after the record they will follow.
  const used = new Map<number, number>()
  floats.forEach(([id, near]) => {
    const n = near ? out.find((p) => p.id === near) : undefined
    const ref = refOf(f, id)
    const into = ref ? out.find((p) => p.id === ref) : undefined
    let x: number
    let row: number
    if (n) {
      x = n.x + (w + gap) / 2
      row = rowOf(near)
    } else if (into) {
      x = into.x - (w + gap) / 2
      row = rowOf(ref)
    } else {
      x = out.length ? out[out.length - 1].x + w + gap : 0
      row = rows - 1
    }
    x = Math.max(0, Math.min(x, Math.max(0, width - w)))
    const k = used.get(Math.round(x)) ?? 0
    used.set(Math.round(x), k + 1)
    out.push({ id, x: x + k * 12, y: top[Math.max(0, row)] + h + 64 + k * (h + 20), w, h, tagSide: 'bottom', enter: [0, 16] })
  })
  const maxX = Math.max(...out.map((p) => p.x + p.w))
  const maxY = Math.max(...out.map((p) => p.y + p.h + (p.tagSide === 'bottom' ? TAG_BAND : 0)))
  return { blocks: out, trays: [], w: maxX, h: Math.max(maxY, y - rowGap - band) }
}

/** A line of words: each cell fits its own text, so a long word is never cut and a long line wraps late. */
function fittedRow(s: Structure, f: Frame, width: number) {
  const [gap, pad, h, rowGap] = [3, 5, 32, 8]
  const out: Placed[] = []
  let x = pad
  let y = pad
  let right = 0
  for (const id of s.order ?? []) {
    const b = id && f.blocks[id]
    if (!b) continue
    const w = Math.max(24, Math.ceil(textWidth(show(b.fields.find((v) => !v.ref)?.value ?? ''), 15)) + 12)
    if (x > pad && x + w + pad > width) {
      x = pad
      y += h + rowGap
    }
    out.push({ id, x, y, w, h, tagSide: 'bottom', enter: [0, -16] })
    x += w + gap
    right = Math.max(right, x - gap)
  }
  return { blocks: out, trays: [], w: right + pad, h: y + h + pad }
}

/** A line of program text: characters side by side without frames, wrapping like text; each range is a solid piece with a hair of room around it. */
function tape(s: Structure, f: Frame, m: Metrics, width: number): Built {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  if (!order.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const { w, h } = size(f, m, s, order[0])
  const perRow = Math.max(1, Math.floor(width / w))
  const rowH = h + 20 + (m.tall?.[s.id]?.tagged ? TAG_BAND : 0) + 6
  const at = (i: number) => ({ x: (i % perRow) * w, y: Math.floor(i / perRow) * rowH })
  const zones: Zone[] = []
  for (const g of s.ranges ?? [])
    for (let i = g.c0; i <= g.c1; ) {
      const end = Math.min(g.c1, (Math.floor(i / perRow) + 1) * perRow - 1)
      zones.push({ id: i === g.c0 ? g.id : `${g.id}~${i}`, tone: g.tone, piece: true, x: at(i).x + 1, y: at(i).y, w: (end - i + 1) * w - 2, h })
      i = end + 1
    }
  return { blocks: order.map((id, i) => ({ id, ...at(i), w, h, tagSide: 'bottom', enter: [0, 0] })), trays: [], w: Math.min(order.length, perRow) * w, h: Math.ceil(order.length / perRow) * rowH, zones }
}

/** Lines of code under each other, on one edge; each range is a lit line. */
function codeLines(s: Structure, f: Frame, m: Metrics): Built {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  if (!order.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const { w, h } = size(f, m, s, order[0])
  const tagged = m.tall?.[s.id]?.tagged
  return {
    blocks: order.map((id, i) => ({ id, x: 0, y: i * h, w, h, tagSide: tagged ? ('right' as const) : ('top' as const), enter: [-10, 0] as [number, number] })),
    trays: [],
    w: w + (tagged ? 70 : 0),
    h: order.length * h + 8,
    zones: (s.ranges ?? []).map((g) => ({ id: g.id, tone: g.tone, piece: true, x: 0, y: g.c0 * h + 1, w, h: (g.c1 - g.c0 + 1) * h - 2 })),
  }
}

/** An array: slots in a row (wrapping on a phone), index under each. Pointers sit below. */
const array: Builder = (s, f, m, width) => {
  const order = s.order ?? []
  if (s.tape) return tape(s, f, m, width)
  if (s.listing) return codeLines(s, f, m)
  const first = order.find((x) => x && f.blocks[x])
  if (!first && !order.length) return { blocks: [], trays: [], w: 0, h: 0 }
  if (s.fitted) return fittedRow(s, f, width)
  let { w, h } = first ? size(f, m, s, first) : { w: CELL, h: CELL }
  const gap = s.dense ? 3 : m.snug ? 5 : 8
  const pad = s.dense ? 5 : m.snug ? 6 : 8
  if (s.inline) {
    // Its name stands beside the cells, so the row takes one line of the picture.
    const name = s.title ? textWidth(s.title, 12, false) + 12 : 0
    while (name + order.length * (w + gap) > width && w > 24) w -= 1
    return {
      blocks: order.flatMap((id, i) => (id && f.blocks[id] ? [{ id, x: name + i * (w + gap), y: 0, w, h, tagSide: 'bottom' as const, tagless: true, enter: [0, -10] as [number, number] }] : [])),
      trays: [],
      marks: s.title ? [{ id: `${s.id}-name`, text: s.title, x: 0, y: h / 2 + 4, anchor: 'start', sans: true }] : [],
      w: name + order.length * (w + gap) - gap,
      h,
    }
  }
  // Shrink cells a little before wrapping (in a snug run they have only a little to give; a column never wraps, so it keeps its words whole).
  const least = s.dense ? 22 : m.snug ? w - 6 : 40
  // The drawing has a margin of 14 px on each side: a small array in a snug run stays inside it, so the picture is not scaled down.
  const room = m.snug && s.dense ? width - 24 : width
  while (!s.vertical && order.length * (w + gap) + 2 * pad > room && w > least) {
    w -= 2
    h = Math.max(s.dense ? 30 : m.snug ? 34 : 40, h - 1)
  }
  if (s.vertical) {
    // Memory-style column: index (address) on the left, pointers on the right.
    const out: Placed[] = []
    order.forEach((id, i) => {
      if (id && f.blocks[id]) out.push({ id, x: pad + 44, y: pad + i * (h + 6), w, h, tagSide: s.tight ? 'top' : 'right', enter: [-16, 0], capLeft: true })
    })
    const th = 2 * pad + order.length * (h + 6) - 6
    return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 44, y: 0, w: w + 2 * pad, h: th }], w: 44 + w + 2 * pad + (s.tight ? 0 : 80), h: th }
  }
  const perRow = Math.max(1, Math.floor((width - 2 * pad + gap) / (w + gap)))
  const rows = Math.ceil(order.length / perRow)
  // Bars: each cell grows upward by its value (heights read at a glance while sorting).
  const bars = order.some((id) => id && f.blocks[id]?.level !== undefined)
  const BAR = bars ? 96 : 0
  const ranges = s.ranges ?? []
  // Rows keep the height they need anywhere in the run, so a wrapped row never jumps.
  const run = m.tall?.[s.id]
  const labelled = ranges.some((g) => g.label) || !!run?.labelled
  const below = labelled ? 50 : ranges.length || run?.ranged ? 6 : 0
  const tags = m.snug ? tagRoom(m, s.id) : m.tagged && !m.tagged[s.id] ? 0 : TAG_BAND
  const rowH = (bars || run?.bars ? 96 : 0) + h + underRoom(m, s.id) + tags + (m.snug ? 2 * pad + 4 : 8) + below
  const out: Placed[] = []
  const cellX = (i: number) => pad + (i % perRow) * (w + gap)
  const cellY = (i: number) => pad + Math.floor(i / perRow) * rowH + BAR
  order.forEach((id, i) => {
    if (!id || !f.blocks[id]) return
    const lv = Math.max(0, Math.min(1, f.blocks[id].level ?? 0))
    const extra = bars ? Math.round(lv * BAR) : 0
    out.push({ id, x: cellX(i), y: cellY(i) - extra, w, h: h + extra, tagSide: 'bottom', enter: [0, -16] })
  })
  // Ranges: a bracket under the cells (on each row they cover), labelled once.
  const zones: Zone[] = []
  const marks: Mark[] = []
  ranges.forEach((g, k) => {
    const a = Math.max(0, Math.min(g.c0, g.c1))
    const b = Math.min(order.length - 1, Math.max(g.c0, g.c1))
    for (let i = a; i <= b; ) {
      const end = Math.min(b, (Math.floor(i / perRow) + 1) * perRow - 1)
      const inset = -4 - (k % 2) * 3
      zones.push({ id: i === a ? g.id : `${g.id}~${i}`, tone: g.tone, x: cellX(i) + inset, y: cellY(i) - BAR + inset, w: cellX(end) - cellX(i) + w - 2 * inset, h: BAR + h - 2 * inset })
      // Under the index numbers and pointer tags; two labels alternate lines so they never collide.
      if (i === a && g.label) marks.push({ id: `${g.id}-l`, text: g.label, x: (cellX(i) + cellX(end) + w) / 2, y: cellY(i) + h + 70 + (k % 2) * 15, anchor: 'middle' })
      i = end + 1
    }
  })
  const cols = Math.min(order.length, perRow)
  const trays: Tray[] = []
  for (let r = 0; r < rows; r++) {
    const n = Math.min(perRow, order.length - r * perRow)
    trays.push({ id: `${s.id}-tray${r}`, x: 0, y: r * rowH, w: 2 * pad + n * (w + gap) - gap, h: BAR + h + 2 * pad })
  }
  return { blocks: out, trays, w: 2 * pad + cols * (w + gap) - gap, h: rows * rowH - (m.snug ? 4 : 8), zones, marks }
}

/** A stack: bottom up in an open tray; pushes drop in from above. */
const stack: Builder = (s, f, m) => {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  const probe = order[0] ? size(f, m, s, order[0]) : { w: m.data[`${s.id}:cell`] ?? 96, h: 44 }
  const { w, h } = probe
  const gap = m.snug ? 4 : 6
  const pad = m.snug ? 6 : 8
  const cap = Math.max(m.snug ? 2 : 3, Math.min(8, m.cap[s.id] ?? 0))
  const trayH = pad + cap * (h + gap) + pad
  const out: Placed[] = order.map((id, i) => ({
    id,
    x: pad,
    y: trayH - pad - (i + 1) * (h + gap) + gap,
    w,
    h,
    tagSide: 'right',
    enter: [0, -40],
  }))
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 0, y: 0, w: w + 2 * pad, h: trayH, open: 'top' }], w: w + 2 * pad + (tagRoom(m, s.id) && 70), h: trayH }
}

/** A queue: front on the left, new items slide in from the right. */
const queue: Builder = (s, f, m, width) => {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  const { w, h } = order[0] ? size(f, m, s, order[0]) : { w: CELL, h: CELL }
  const gap = 8
  const pad = 8
  const cap = Math.max(3, Math.min(8, m.cap[s.id] ?? 0))
  const perRow = Math.max(1, Math.floor((width - 2 * pad + gap) / (w + gap)))
  const n = Math.min(cap, perRow)
  const out: Placed[] = order.map((id, i) => ({ id, x: pad + i * (w + gap), y: pad, w, h, tagSide: 'bottom', enter: [36, 0] }))
  const tw = 2 * pad + n * (w + gap) - gap
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 0, y: 0, w: tw, h: h + 2 * pad }], w: tw, h: h + 2 * pad + tagRoom(m, s.id) }
}

/** Space between neighbours of a packed tree. */
const PACK_GAP = 8

/** A tree: in-order columns for binary trees (sides kept), centred parents for others. */
const tree: Builder = (s, f, m, width) => {
  const kids = s.children ?? {}
  const roots = (s.roots ?? (s.root ? [s.root] : [])).filter((r) => f.blocks[r])
  const root = roots[0] ?? null
  if (!root) return { blocks: [], trays: [], w: 0, h: 0 }
  const binary = s.binary ?? Object.values(kids).every((k) => k.length <= 2)
  const col = new Map<string, number>()
  const depth = new Map<string, number>()
  let next = 0
  const live = (id: string | null): id is string => !!id && !!f.blocks[id]
  const walkBinary = (id: string, d: number) => {
    depth.set(id, d)
    const [l, r] = kids[id] ?? []
    if (live(l)) walkBinary(l, d + 1)
    else if (live(r)) next += 0.5
    col.set(id, next++)
    if (live(r)) walkBinary(r, d + 1)
    else if (live(l)) next += 0.5
  }
  const walkGeneral = (id: string, d: number): number => {
    depth.set(id, d)
    const ks = (kids[id] ?? []).filter(live)
    if (!ks.length) {
      col.set(id, next++)
      return col.get(id)!
    }
    const xs = ks.map((k) => walkGeneral(k, d + 1))
    col.set(id, (xs[0] + xs[xs.length - 1]) / 2)
    return col.get(id)!
  }
  roots.forEach((r, i) => {
    if (i) next += 0.6
    if (binary) walkBinary(r, 0)
    else walkGeneral(r, 0)
  })
  // Nodes may differ in width (B-tree nodes hold several keys): columns fit the widest.
  const sizes = new Map([...col.keys()].map((id) => [id, size(f, m, s, id)]))
  const w = Math.max(...[...sizes.values()].map((z) => z.w))
  const h = Math.max(...[...sizes.values()].map((z) => z.h))
  const cols = Math.max(...col.values()) + 1
  const levels = Math.max(...depth.values()) + 1
  const sx = Math.max(w + (m.snug ? 0 : s.tight || s.dense ? 4 : 6), Math.min(w + 30, (width - w - (m.snug ? 8 : 0)) / Math.max(1, cols - 1)))
  const notes = m.notes?.[s.id] || [...col.keys()].some((id) => f.blocks[id].under)
  const sy = h + (s.dense ? (notes ? 41 : 30) : notes ? 58 : m.snug ? 30 : 44)
  const band = tagRoom(m, s.id)
  // Packed: a subtree is as wide as its leaves or its own root, and a parent stands over the middle of its children.
  const mid = new Map<string, number>()
  if (s.packed && !binary) {
    const span = (id: string): number => {
      const ks = (kids[id] ?? []).filter(live)
      return Math.max(sizes.get(id)!.w, ks.reduce((x, k) => x + span(k), 0) + PACK_GAP * Math.max(0, ks.length - 1))
    }
    const put = (id: string, x: number) => {
      const ks = (kids[id] ?? []).filter(live)
      const inner = ks.reduce((n, k) => n + span(k), 0) + PACK_GAP * Math.max(0, ks.length - 1)
      let at = x + (span(id) - inner) / 2
      for (const k of ks) {
        put(k, at)
        at += span(k) + PACK_GAP
      }
      mid.set(id, x + span(id) / 2)
    }
    let x = 0
    for (const r of roots) {
      put(r, x)
      x += span(r) + PACK_GAP
    }
    const levelsH = band + (levels - 1) * sy + h + 18
    return {
      blocks: [...mid].map(([id, c]) => ({ id, x: c - sizes.get(id)!.w / 2, y: band + depth.get(id)! * sy + (h - sizes.get(id)!.h) / 2, w: sizes.get(id)!.w, h: sizes.get(id)!.h, tagSide: 'top', enter: [0, -14] })),
      trays: [],
      w: x - PACK_GAP,
      h: levelsH,
    }
  }
  const out: Placed[] = [...col.keys()].map((id) => ({
    id,
    x: col.get(id)! * sx + (w - sizes.get(id)!.w) / 2,
    y: band + depth.get(id)! * sy + (h - sizes.get(id)!.h) / 2,
    w: sizes.get(id)!.w,
    h: sizes.get(id)!.h,
    tagSide: 'top',
    enter: [0, -14],
  }))
  return { blocks: out, trays: [], w: (cols - 1) * sx + w, h: band + (levels - 1) * sy + h + (m.snug && !notes ? 4 : 18) }
}

/** A graph: author's grid positions, spaced to the width. */
const graph: Builder = (s, f, m, width) => {
  const at = s.at ?? {}
  const ids = Object.keys(at).filter((id) => f.blocks[id])
  if (!ids.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const { w, h } = size(f, m, s, ids[0])
  const maxC = Math.max(...ids.map((id) => at[id][0]))
  const maxR = Math.max(...ids.map((id) => at[id][1]))
  // An arrow's label sits beside it between two nodes: leave it room (long, translated labels too).
  const labelW = m.edgeLabels?.[s.id] ?? 0
  let sx = maxC ? Math.max(w + 34, w + labelW, Math.min(132, (width - w - (s.start ? 44 : 0)) / maxC)) : 0
  let sy = Math.max(h + 44, Math.min(108, sx * 0.85))
  // Nodes placed between columns or rows (half steps) must still clear each
  // other: spread the whole graph just enough that no two touch.
  let grow = 1
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      const dc = Math.abs(at[ids[i]][0] - at[ids[j]][0])
      const dr = Math.abs(at[ids[i]][1] - at[ids[j]][1])
      const clear = Math.max(dc ? (dc * sx) / (w + 16) : 0, dr ? (dr * sy) / (h + 16) : 0)
      if (clear > 0 && clear < 1) grow = Math.max(grow, 1 / clear)
    }
  sx *= grow
  sy *= grow
  const lead = s.start && f.blocks[s.start] ? 44 : 0
  // A state with a loop over it carries its tags underneath.
  const looped = new Set(Object.values(f.links).filter((l) => l.from === l.to).map((l) => l.from))
  const top = looped.size ? 56 : TAG_BAND
  const out: Placed[] = ids.map((id) => ({ id, x: lead + at[id][0] * sx, y: top + at[id][1] * sy, w, h, tagSide: looped.has(id) ? 'bottom' : 'top', enter: [0, 0] }))
  const st = s.start ? out.find((p) => p.id === s.start) : undefined
  const starts = st ? [{ id: `${s.id}-start`, from: [st.x - 40, st.y + st.h / 2] as [number, number], to: [st.x - 1.5, st.y + st.h / 2] as [number, number] }] : []
  return { blocks: out, trays: [], w: lead + maxC * sx + w, h: top + maxR * sy + h + (looped.size ? TAG_BAND + 24 : 18), starts }
}

/** A hash table: buckets down the left, each bucket's chain to its right. */
const hash: Builder = (s, f, m, width) => {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  if (!order.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const b = size(f, m, s, order[0])
  const recId = Object.values(f.blocks).find((x) => x.of === s.id && x.shape === 'record')?.id
  const rec = recId ? size(f, m, s, recId) : { w: 112, h: m.snug ? 46 : RECORD_H }
  const rowGap = m.snug ? 8 : 16
  const rowH = Math.max(b.h, rec.h) + rowGap
  const gap = m.snug ? 24 : 40
  const out: Placed[] = []
  const pad = 8
  let maxX = b.w
  let y = pad
  order.forEach((bid) => {
    out.push({ id: bid, x: pad + 22, y: y + (rowH - rowGap - b.h) / 2, w: b.w, h: b.h, tagSide: 'right', enter: [0, 0], capLeft: true })
    let x = pad + 22 + b.w + gap
    let at = refOf(f, bid, 'head')
    const seen = new Set<string>()
    let line = 0
    while (at && !seen.has(at)) {
      seen.add(at)
      if (x + rec.w > width && x > pad + 22 + b.w + gap) {
        line++
        x = pad + 22 + b.w + gap
      }
      out.push({ id: at, x, y: y + line * (rec.h + 14), w: rec.w, h: rec.h, tagSide: 'bottom', enter: [-24, 0] })
      maxX = Math.max(maxX, x + rec.w)
      x += rec.w + gap
      at = refOf(f, at)
    }
    y += rowH + line * (rec.h + 14)
  })
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 22, y: 0, w: b.w + 2 * pad, h: y - rowGap + pad }], w: maxX + pad, h: y }
}


/** A table: header row, then rows that keep their ids (so they can glide when reordered). */
const table: Builder = (s, f, m) => {
  const cols = s.columns ?? []
  const rows = (s.rows ?? []).filter((r) => f.blocks[`${s.id}:${r}:${cols[0]}`])
  const ws = cols.map((_, k) => m.data[`${s.id}:col${k}`] ?? 52)
  // Wrap mode: every row is as tall as the most lines any of its columns needs in the run.
  const most = wraps(s, m) ? Math.max(1, ...cols.map((_, k) => m.lines?.[`${s.id}:col${k}`] ?? 1)) : 1
  const h = 40 + (most - 1) * lineHeight(wrapSize(s))
  const gap = 4
  const pad = 6
  const headH = 26
  const xs: number[] = []
  let x = pad
  ws.forEach((w) => {
    xs.push(x)
    x += w + gap
  })
  const W = x - gap + pad
  const out: Placed[] = []
  rows.forEach((r, i) =>
    cols.forEach((c, k) => out.push({ id: `${s.id}:${r}:${c}`, x: xs[k], y: headH + pad + i * (h + gap), w: ws[k], h, tagSide: 'right', enter: [-18, 0] })),
  )
  const marks: Mark[] = cols.map((c, k) => ({ id: `${s.id}-h${k}`, text: c, x: xs[k] + ws[k] / 2, y: 16, anchor: 'middle' }))
  const H = headH + pad * 2 + Math.max(1, rows.length) * (h + gap) - gap
  // Row pointers sit to the right of the last column; a tight table has none.
  for (const p of out) p.tagSide = s.tight ? 'top' : 'right'
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 0, y: headH, w: W, h: H - headH }], w: W + (s.tight ? 0 : 70), h: H, marks }
}

/** A grid: optional row and column headers, shaded regions on top. */
const grid: Builder = (s, f, m) => {
  const cells = s.cells ?? []
  const any = cells.flat().find((x) => x && f.blocks[x])
  if (!any) return { blocks: [], trays: [], w: 0, h: 0 }
  const { w, h } = size(f, m, s, any)
  // Arrows between cells (a DP table's dependencies) need room to show.
  const gap = Math.max(gridGap(s, f), m.gaps?.[s.id] ?? 0)
  const close = s.dense && s.tight
  const pad = close ? 1 : m.snug ? 4 : 6
  const left = s.rows?.length ? Math.max(m.heads?.[s.id] ?? 0, ...s.rows.map((t) => textWidth(t, 12.5))) + 14 : 0
  const top = s.colHeads?.length ? 24 : 0
  const out: Placed[] = []
  cells.forEach((row, r) =>
    row.forEach((id, c) => {
      if (id && f.blocks[id]) out.push({ id, x: left + pad + c * (w + gap), y: top + pad + r * (h + gap), w, h, tagSide: 'bottom', tagless: close, enter: [0, 8] })
    }),
  )
  const nc = Math.max(...cells.map((r) => r.length))
  const W = left + 2 * pad + nc * (w + gap) - gap
  const H = top + 2 * pad + cells.length * (h + gap) - gap
  const marks: Mark[] = [
    ...(s.colHeads ?? []).map((t, c) => ({ id: `${s.id}-c${c}`, text: t, x: left + pad + c * (w + gap) + w / 2, y: 14, anchor: 'middle' as const })),
    ...(s.rows ?? []).map((t, r) => ({ id: `${s.id}-r${r}`, text: t, x: left - 8, y: top + pad + r * (h + gap) + h / 2 + 4, anchor: 'end' as const })),
  ]
  const zones: Zone[] = []
  let lx = left
  const box = (g: NonNullable<Structure['regions']>[number], k: number, c0: number, c1: number, id: string, open?: Side[]): Zone => {
    const inset = -3 - (k % 3) * 3
    const x0 = left + pad + c0 * (w + gap)
    const y0 = top + pad + g.r0 * (h + gap)
    return { id, tone: g.tone, open, x: x0 + inset, y: y0 + inset, w: (c1 - c0 + 1) * (w + gap) - gap - 2 * inset, h: (g.r1 - g.r0 + 1) * (h + gap) - gap - 2 * inset }
  }
  ;(s.regions ?? []).forEach((g, k) => {
    let first: Zone
    if (g.open?.length) zones.push((first = box(g, k, g.c0, g.c1, g.id, g.open)))
    else if (g.c0 <= g.c1) zones.push((first = box(g, k, g.c0, g.c1, g.id)))
    else {
      // Wraps round the edge: the right part opens to the right, the left part to the left.
      zones.push((first = box(g, k, g.c0, nc - 1, g.id, ['right'])))
      zones.push(box(g, k, 0, g.c1, `${g.id}~`, ['left']))
    }
    if (g.label) {
      first.label = g.label
      first.legend = [lx, H + 22]
      lx += textWidth(g.label, 12.5) + 40
    }
  })
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: left, y: top, w: W - left, h: H - top }], w: Math.max(W, lx), h: H + (s.regions?.some((g) => g.label) ? 40 : 6), marks, zones }
}

/** A timeline: bars on lanes against time; ticks at every bar edge; the clock as a rule. */
const timeline: Builder = (s, f, m, width) => {
  const lanes = s.lanes ?? ['']
  const lw = lanes.some(Boolean) ? Math.max(m.heads?.[s.id] ?? 0, ...lanes.map((t) => textWidth(t, 12.5))) + 16 : 0
  const tmax = Math.max(1, m.tmax[s.id] ?? 1)
  // The last reference mark's name is centred on its rule: a snug row keeps half of it inside the width.
  const over = m.snug ? Math.max(18, ...(s.ticks ?? []).filter((k) => k.at === tmax).map((k) => textWidth(k.label, 12) / 2)) : 0
  const u = Math.max(m.snug ? 4 : 16, Math.min(m.snug ? 28 : 56, ((m.snug && !lw ? Math.min(width, 266) : width) - lw - 24 - over) / tmax))
  const h = m.snug ? 18 : 40
  const laneH = h + 10
  const pad = m.snug ? 4 : 6
  const out: Placed[] = []
  const edges = new Set<number>([0])
  for (const [id, sp] of Object.entries(s.spans ?? {})) {
    if (!f.blocks[id]) continue
    out.push({ id, x: lw + pad + sp.start * u, y: pad + sp.lane * laneH, w: Math.max(2, (sp.end - sp.start) * u), h, tagSide: 'top', enter: [0, 0], grow: true })
    edges.add(sp.start)
    edges.add(sp.end)
  }
  const axisY = pad + lanes.length * laneH - 10 + pad + 16
  const marks: Mark[] = [
    ...[...edges].sort((a, b) => a - b).map((t) => ({ id: `${s.id}-t${t}`, text: String(Math.round(t * (s.scale ?? 1) * 1000) / 1000), x: lw + pad + t * u, y: axisY, anchor: 'middle' as const })),
    ...lanes.map((t, k) => ({ id: `${s.id}-l${k}`, text: t, x: lw - 8, y: pad + k * laneH + h / 2 + 4, anchor: 'end' as const })),
  ].filter((x) => x.text !== '')
  const W = lw + 2 * pad + tmax * u
  const rules: Rule[] = s.now !== null && s.now !== undefined ? [{ id: `${s.id}-now`, x: lw + pad + s.now * u, y0: -6, y1: axisY - 12, label: `t = ${Math.round(s.now * (s.scale ?? 1) * 1000) / 1000}` }] : []
  // Reference marks: a thin rule with its name under the axis.
  for (const tk of s.ticks ?? []) {
    marks.push({ id: `${s.id}-k${tk.label}`, text: tk.label, x: lw + pad + tk.at * u, y: axisY + 16, anchor: 'middle' })
    rules.push({ id: `${s.id}-r${tk.label}`, x: lw + pad + tk.at * u, y0: 2, y1: axisY - 12, label: '' })
  }
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: lw, y: 0, w: W - lw, h: lanes.length * laneH - 10 + 2 * pad }], w: W + (over && 26), h: axisY + 8 + (s.ticks?.length ? 18 : 0), marks, rules }
}

/** A circuit: inputs, gates and outputs on a grid of columns (signal flows left to right). */
const circuit: Builder = (s, f, m) => {
  const at = s.at ?? {}
  const ids = Object.keys(at).filter((id) => f.blocks[id])
  const sx = 150
  const sy = 86
  const out: Placed[] = ids.map((id) => {
    const { w, h } = size(f, m, s, id)
    return { id, x: 40 + at[id][0] * sx - w / 2, y: 30 + at[id][1] * sy - h / 2, w, h, tagSide: 'bottom', enter: [0, 0] }
  })
  const W = Math.max(...out.map((p) => p.x + p.w)) + 20
  const H = Math.max(...out.map((p) => p.y + p.h)) + 24
  return { blocks: out, trays: [], w: W, h: H }
}


/** Ticks at a round step, about ten across. */
function niceStep(span: number) {
  const raw = span / 10
  const p = Math.pow(10, Math.floor(Math.log10(raw || 1)))
  return [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw) ?? p * 10
}

/** A number line: ticks, labelled points that glide, shaded intervals. */
const axis: Builder = (s, f, _m, width) => {
  const a = s.axis ?? { min: 0, max: 10 }
  const span = a.max - a.min || 1
  const pad = 24
  const L = Math.max(200, Math.min(width - 2 * pad, 680))
  const y0 = 56
  const X = (v: number) => pad + ((v - a.min) / span) * L
  const step = a.step ?? niceStep(span)
  const lines: Line[] = [{ id: `${s.id}-line`, x1: pad - 10, y1: y0, x2: pad + L + 10, y2: y0, kind: 'axis' }]
  const marks: Mark[] = []
  const first = Math.ceil(a.min / step) * step
  for (let v = first, k = 0; v <= a.max + 1e-9 && k < 60; v += step, k++) {
    const t = Number(v.toFixed(6))
    lines.push({ id: `${s.id}-t${t}`, x1: X(t), y1: y0 - 5, x2: X(t), y2: y0 + 5, kind: 'tick' })
    marks.push({ id: `${s.id}-m${t}`, text: String(t), x: X(t), y: y0 + 22, anchor: 'middle' })
  }
  const zones: Zone[] = []
  const shapes: Shape[] = []
  ;(s.intervals ?? []).forEach((iv, k) => {
    const x1 = X(Math.min(iv.from, iv.to))
    const x2 = X(Math.max(iv.from, iv.to))
    const yy = y0 - 22 - (k % 2) * 16
    zones.push({ id: iv.id, tone: iv.tone, x: x1, y: yy - 5, w: Math.max(2, x2 - x1), h: 10 })
    shapes.push({ id: `${iv.id}-a`, cx: x1, cy: yy, r: 5, kind: 'end', tone: iv.tone, hollow: iv.open?.[0] })
    shapes.push({ id: `${iv.id}-b`, cx: x2, cy: yy, r: 5, kind: 'end', tone: iv.tone, hollow: iv.open?.[1] })
    if (iv.label) marks.push({ id: `${iv.id}-l`, text: iv.label, x: (x1 + x2) / 2, y: yy - 12, anchor: 'middle', sans: true, tone: iv.tone })
  })
  // Points close together stack upward so neither hides the other.
  const pts = Object.entries(s.pos ?? {})
    .filter(([id]) => f.blocks[id])
    .sort((p, q) => p[1] - q[1])
  const levels: number[] = []
  const out: Placed[] = pts.map(([id, v]) => {
    const x = X(v) - 8
    let lv = 0
    while (levels[lv] !== undefined && x - levels[lv] < 30) lv++
    levels[lv] = x
    return { id, x, y: y0 - 8 - lv * 30, w: 16, h: 16, tagSide: 'bottom' as const, enter: [0, -12] as [number, number] }
  })
  return { blocks: out, trays: [], w: L + 2 * pad, h: y0 + 34, marks, zones, lines, shapes }
}

/** A Venn diagram of two or three sets inside the universe. */
const venn: Builder = (s) => {
  const sets = s.sets ?? []
  const R = 74
  const pad = 26
  const top = 22
  const c: [number, number][] =
    sets.length >= 3
      ? [
          [pad + R, top + R],
          [pad + R * 2.05, top + R],
          [pad + R * 1.525, top + R * 1.9],
        ]
      : [
          [pad + R, top + R],
          [pad + R * 2.1, top + R],
        ]
  const W = Math.max(...c.map((p) => p[0])) + R + pad
  const H = Math.max(...c.map((p) => p[1])) + R + pad
  const ids = sets.slice(0, 3).map((x) => x.id)
  const shapes: Shape[] = ids.map((id, i) => ({ id: `${s.id}-${id}`, cx: c[i][0], cy: c[i][1], r: R, kind: 'set', tone: 'base' }))
  const G: [number, number] = [c.reduce((a, p) => a + p[0], 0) / ids.length, c.reduce((a, p) => a + p[1], 0) / ids.length]
  const away = (p: [number, number], d: number): [number, number] => {
    const dx = p[0] - G[0]
    const dy = p[1] - G[1]
    const L = Math.hypot(dx, dy) || 1
    return [p[0] + (dx / L) * d, p[1] + (dy / L) * d]
  }
  const spot = (region: string): [number, number] => {
    if (region === '-') return [W - pad, H - 8]
    const idx = region.split('').map((r) => ids.indexOf(r)).filter((i) => i >= 0)
    if (idx.length === 1) return away(c[idx[0]], R * 0.42)
    if (idx.length === ids.length) return G
    const mid: [number, number] = [(c[idx[0]][0] + c[idx[1]][0]) / 2, (c[idx[0]][1] + c[idx[1]][1]) / 2]
    return ids.length === 2 ? mid : away(mid, R * 0.22)
  }
  const marks: Mark[] = []
  sets.slice(0, 3).forEach((x, i) => {
    const [px, py] = i === 2 ? [c[i][0], c[i][1] + R + 16] : [c[i][0] + (i ? R * 0.55 : -R * 0.55), c[i][1] - R * 0.82 - 6]
    marks.push({ id: `${s.id}-n${x.id}`, text: x.label, x: px, y: py, anchor: 'middle', sans: true })
  })
  for (const [region, text] of Object.entries(s.regionText ?? {})) {
    const [x, y] = spot(region)
    marks.push({ id: `${s.id}-r${region}`, text, x, y: y + 4, anchor: region === '-' ? 'end' : 'middle' })
  }
  const zones: Zone[] = (s.shade ?? []).map((g) => ({ id: `${s.id}-z${g.region}`, tone: g.tone, x: 0, y: 0, w: W, h: H, venn: g.region }))
  return { blocks: [], trays: [{ id: `${s.id}-tray`, x: 0, y: 0, w: W, h: H }], w: W, h: H + (sets.length >= 3 ? 20 : 0), marks, shapes, zones }
}

/** A message sequence chart: lifelines down, messages across in time. */
const sequence: Builder = (s, f, m, width) => {
  const actors = (s.actors ?? []).filter((a) => f.blocks[`${s.id}:${a}`])
  if (!actors.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const left = 52
  const widest = Math.max(...actors.map((a) => size(f, m, s, `${s.id}:${a}`).w))
  const colW = actors.length > 1 ? Math.max(140, widest + 24, Math.min(300, (width - left - 80) / (actors.length - 1))) : 0
  const tmax = Math.max(1, m.tmax[s.id] ?? 1)
  const u = Math.max(10, Math.min(44, 300 / tmax))
  const top = 58
  const out: Placed[] = []
  const X: Record<string, number> = {}
  actors.forEach((a, i) => {
    const id = `${s.id}:${a}`
    const { w, h } = size(f, m, s, id)
    X[a] = left + i * colW + Math.max(50, widest / 2)
    out.push({ id, x: X[a] - w / 2, y: 0, w, h, tagSide: 'top', enter: [0, -10] })
  })
  const Y = (t: number) => top + t * u
  const end = Y(tmax) + 14
  const lines: Line[] = actors.map((a) => ({ id: `${s.id}-life-${a}`, x1: X[a], y1: 44, x2: X[a], y2: end, kind: 'life' }))
  const marks: Mark[] = []
  const ticks = new Set<number>([0])
  for (const msg of s.messages ?? []) {
    if (X[msg.from] === undefined || X[msg.to] === undefined) continue
    const x1 = X[msg.from]
    const x2 = X[msg.to]
    const t1 = msg.lost ? msg.t0 + (msg.t1 - msg.t0) / 2 : msg.t1
    const ex = msg.lost ? (x1 + x2) / 2 : x2 + (x2 > x1 ? -2 : 2)
    lines.push({ id: msg.id, x1, y1: Y(msg.t0), x2: ex, y2: Y(t1), kind: 'msg', tone: msg.tone, head: !msg.lost, lost: msg.lost })
    if (msg.label) marks.push({ id: `${msg.id}-l`, text: msg.label, x: (x1 + ex) / 2, y: (Y(msg.t0) + Y(t1)) / 2 - 8, anchor: 'middle', sans: true, tone: msg.tone })
    ticks.add(msg.t0)
    if (!msg.lost) ticks.add(msg.t1)
  }
  let last = -Infinity
  for (const t of [...ticks].sort((a, b) => a - b)) {
    if (Y(t) - last < 14) continue
    last = Y(t)
    marks.push({ id: `${s.id}-t${t}`, text: `${Number(t.toFixed(2))}${s.unit && t === 0 ? ` ${s.unit}` : ''}`, x: left - 8, y: Y(t) + 4, anchor: 'end' })
  }
  return { blocks: out, trays: [], w: left + (actors.length - 1) * colW + Math.max(100, widest), h: end + 8, marks, lines }
}

/**
 * The Wire (VISUALS.md §2): actors across the top with their lifelines, one
 * row per message, time flowing down. A message's words sit on a chip just
 * above its arrow (a request names its method and path, a response its
 * status). Rows are fixed by order, so nothing on the wire ever moves; the
 * run's longest wire reserves its height from the first step (foresight).
 */
const wire: Builder = (s, f, m, width) => {
  const actors = (s.actors ?? []).filter((a) => f.blocks[`${s.id}:${a}`])
  if (!actors.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const sizes = actors.map((a) => size(f, m, s, `${s.id}:${a}`))
  const actorW = Math.max(...sizes.map((z) => z.w))
  const actorH = Math.max(...sizes.map((z) => z.h))
  const chipW = m.data[`${s.id}:chip`] ?? 0
  const chipH = PILL_H + ((m.lines?.[`${s.id}:chip`] ?? 1) - 1) * (wraps(s, m) ? lineHeight(wrapSize(s)) : 0)
  const edge = 4
  // Wide: room for a chip between two lifelines. Narrow (a phone): the
  // lifelines share the width, and a chip that is wider than its gap stays
  // inside the picture, drawn over the lifeline it crosses.
  const fit = (width - actorW - 2 * edge) / Math.max(1, actors.length - 1)
  const wide = Math.max(actorW + 24, chipW + 40, Math.min(320, fit))
  // Three or more actors that don't fit: reflow as a list (VISUALS.md §7.4).
  if (actors.length >= 3 && 2 * edge + actorW + (actors.length - 1) * wide > width) return wireList(s, f, m, width, actors, sizes, chipH)
  const pitch = actors.length < 2 ? 0 : width < 520 ? Math.max(actorW + 16, fit) : wide
  const X: Record<string, number> = {}
  const out: Placed[] = []
  actors.forEach((a, i) => {
    X[a] = edge + actorW / 2 + i * pitch
    out.push({ id: `${s.id}:${a}`, x: X[a] - sizes[i].w / 2, y: 0, w: sizes[i].w, h: sizes[i].h, tagSide: 'top', enter: [0, -10] })
  })
  const row = chipH + 30
  const top = actorH + 14
  const rows = Math.max(1, (m.tmax[s.id] ?? 0) + 1)
  const lineY = (r: number) => top + r * row + chipH + 14
  const end = top + rows * row + 6
  const lines: Line[] = actors.map((a) => ({ id: `${s.id}-life-${a}`, x1: X[a], y1: actorH, x2: X[a], y2: end, kind: 'life' }))
  for (const msg of s.messages ?? []) {
    if (X[msg.from] === undefined || X[msg.to] === undefined) continue
    const x1 = X[msg.from]
    const x2 = X[msg.to]
    const dir = x2 > x1 ? 1 : -1
    const y = lineY(msg.t0)
    const ex = msg.lost ? (x1 + x2) / 2 : x2 - dir * 2
    lines.push({ id: msg.id, x1, y1: y, x2: ex, y2: y, kind: 'msg', tone: msg.tone, head: !msg.lost && !msg.blocked, lost: msg.lost || msg.blocked })
    if (msg.chip && f.blocks[msg.chip]) {
      const z = size(f, m, s, msg.chip)
      const span = 2 * edge + actorW + (actors.length - 1) * pitch
      const cx = Math.min(Math.max((x1 + x2) / 2 - z.w / 2, 0), Math.max(0, span - z.w))
      out.push({ id: msg.chip, x: cx, y: y - 8 - z.h, w: z.w, h: z.h, tagSide: 'top', enter: [0, -6] })
    }
  }
  const w = 2 * edge + actorW + (actors.length - 1) * pitch
  return { blocks: out, trays: [], w, h: end + 6, lines }
}

/**
 * The Wire reflowed for a narrow stage (VISUALS.md §7.4: a vertical sequence
 * instead of shrinking): the actors as a wrapped row of cards on top, then
 * each message on its own row, "from → to" over a full-width arrow that
 * points the way it went, its chip riding on the arrow.
 */
function wireList(s: Structure, f: Frame, m: Metrics, width: number, actors: string[], sizes: { w: number; h: number }[], chipH: number): Built {
  const out: Placed[] = []
  const name = (a: string) => String(f.blocks[`${s.id}:${a}`]?.fields[0]?.value ?? a)
  let x = 0
  let y = 0
  let rowH = 0
  let widest = 0
  actors.forEach((a, i) => {
    const z = sizes[i]
    if (x > 0 && x + z.w > width) {
      x = 0
      y += rowH + 10
      rowH = 0
    }
    out.push({ id: `${s.id}:${a}`, x, y, w: z.w, h: z.h, tagSide: 'top', enter: [0, -10] })
    x += z.w + 10
    rowH = Math.max(rowH, z.h)
    widest = Math.max(widest, x - 10)
  })
  const chipW = m.data[`${s.id}:chip`] ?? 0
  const W = Math.max(Math.min(width, Math.max(widest, chipW + 48)), chipW + 24)
  const top = y + rowH + 22
  const row = chipH + 42
  const rows = Math.max(1, (m.tmax[s.id] ?? 0) + 1)
  const lines: Line[] = []
  const marks: Mark[] = []
  for (const msg of s.messages ?? []) {
    if (!actors.includes(msg.from) || !actors.includes(msg.to)) continue
    const y0 = top + msg.t0 * row
    const right = actors.indexOf(msg.to) > actors.indexOf(msg.from)
    marks.push({ id: `${msg.id}-who`, text: `${name(msg.from)} → ${name(msg.to)}`, x: right ? 0 : W, y: y0 + 12, anchor: right ? 'start' : 'end', sans: true, tone: 'muted' })
    const ly = y0 + 22 + chipH / 2
    const x1 = right ? 0 : W
    const x2 = right ? W : 0
    lines.push({ id: msg.id, x1, y1: ly, x2: msg.lost ? W / 2 : x2, y2: ly, kind: 'msg', tone: msg.tone, head: !msg.lost && !msg.blocked, lost: msg.lost || msg.blocked })
    if (msg.chip && f.blocks[msg.chip]) {
      const z = size(f, m, s, msg.chip)
      out.push({ id: msg.chip, x: (W - z.w) / 2, y: ly - z.h / 2, w: z.w, h: z.h, tagSide: 'top', enter: [0, -6] })
    }
  }
  return { blocks: out, trays: [], w: W, h: top + rows * row, lines, marks }
}

/**
 * The Server (VISUALS.md §7.2): the stages a request passes through in order
 * (parse, route, the handler, the database, the answer), with a line of
 * waiting requests before them and the answered ones after. Each request is
 * a token with its own lane for the whole run, so it only ever slides along
 * its lane from stage to stage and never through another. Wide: stages in a
 * row, lanes under them. Narrow: stages in a column, lanes beside them.
 */
const pipeline: Builder = (s, f, m, width) => {
  const stages = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  if (!stages.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const sz = stages.map((id) => size(f, m, s, id))
  const stageW = Math.max(...sz.map((z) => z.w))
  const stageH = Math.max(...sz.map((z) => z.h))
  const tokenW = m.data[`${s.id}:token`] ?? 96
  const tokenH = PILL_H + ((m.lines?.[`${s.id}:token`] ?? 1) - 1) * (wraps(s, m) ? lineHeight(wrapSize(s)) : 0)
  const lanes = m.lanes?.[s.id] ?? {}
  const n = Math.max(1, m.laneCount?.[s.id] ?? 1)
  const col: Record<string, number> = { '@wait': 0, '@out': stages.length + 1 }
  stages.forEach((id, i) => (col[id] = i + 1))
  const [waitWord, outWord] = s.ends ?? ['', '']
  const out: Placed[] = []
  const trays: Tray[] = []
  const marks: Mark[] = []
  const tokens = Object.entries(s.place ?? {}).filter(([id]) => f.blocks[id])
  const colW = Math.max(stageW, tokenW)
  const rowWide = (stages.length + 2) * (colW + 28) - 28
  if (rowWide <= width) {
    const pitch = colW + 28
    const cx = (c: number) => c * pitch + colW / 2
    stages.forEach((id, i) => out.push({ id, x: cx(i + 1) - sz[i].w / 2, y: 0, w: sz[i].w, h: sz[i].h, tagSide: 'top', enter: [0, -8] }))
    const band = stageH + 20
    const laneY = (l: number) => band + 8 + l * (tokenH + 10)
    const bandH = 16 + n * (tokenH + 10) - 10
    for (const c of [0, stages.length + 1]) trays.push({ id: `${s.id}-tray${c}`, x: c * pitch, y: band, w: colW, h: bandH })
    marks.push({ id: `${s.id}-wait`, text: waitWord, x: cx(0), y: stageH / 2 + 5, anchor: 'middle', sans: true, tone: 'muted' })
    marks.push({ id: `${s.id}-out`, text: outWord, x: cx(stages.length + 1), y: stageH / 2 + 5, anchor: 'middle', sans: true, tone: 'muted' })
    for (const [id, at] of tokens) {
      const z = size(f, m, s, id)
      out.push({ id, x: cx(col[at] ?? 0) - z.w / 2, y: laneY(lanes[id] ?? 0), w: z.w, h: z.h, tagSide: 'top', enter: [-14, 0] })
    }
    return { blocks: out, trays, w: rowWide, h: band + bandH, marks }
  }
  // Too many stages for a row (or a phone): a column of stages, each request's lane a column beside them.
  const rowP = Math.max(stageH, tokenH) + 26
  const cy = (r: number) => r * rowP + rowP / 2
  const laneX = (l: number) => stageW + 18 + l * (tokenW + 10)
  stages.forEach((id, i) => out.push({ id, x: 0, y: cy(i + 1) - sz[i].h / 2, w: sz[i].w, h: sz[i].h, tagSide: 'top', enter: [-8, 0] }))
  const lanesW = n * (tokenW + 10) - 10
  for (const r of [0, stages.length + 1]) trays.push({ id: `${s.id}-tray${r}`, x: stageW + 10, y: r * rowP + 6, w: lanesW + 16, h: rowP - 12 })
  marks.push({ id: `${s.id}-wait`, text: waitWord, x: stageW, y: cy(0) + 5, anchor: 'end', sans: true, tone: 'muted' })
  marks.push({ id: `${s.id}-out`, text: outWord, x: stageW, y: cy(stages.length + 1) + 5, anchor: 'end', sans: true, tone: 'muted' })
  for (const [id, at] of tokens) {
    const z = size(f, m, s, id)
    out.push({ id, x: laneX(lanes[id] ?? 0), y: cy(col[at] ?? 0) - z.h / 2, w: z.w, h: z.h, tagSide: 'top', enter: [0, -12] })
  }
  return { blocks: out, trays, w: stageW + 26 + lanesW + 8, h: (stages.length + 2) * rowP, marks }
}

/**
 * The Project map (UX.md §4, ENGINES.md §8): a band per layer, top to bottom
 * (pages, routes, services, data, shared), each with its name, and the
 * layer's files in it as solid boxes, flowing left to right and wrapping at
 * the width, so the same map reads on a phone. Imports are the frame's links
 * (routed round every box by choreo); the live path is their tone. Every
 * file is in every frame, so nothing moves between steps: only colours change.
 */
const filemap: Builder = (s, f, m, width) => {
  const place = s.place ?? {}
  const files = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  if (!files.length) return { blocks: [], trays: [], w: 0, h: 0 }
  // A few parts beside a lesson's code (`dense`) stand closer than a whole project's files.
  const [pad, gapX, gapY, head, bandGap] = s.dense ? [6, 14, 20, 25, 16] : [12, 40, 30, 50, 30]
  // Wrapped as on a phone everywhere: a wide row would be scaled down beside the code, and its text with it.
  const room = s.dense ? Math.min(width, 284) : width
  const out: Placed[] = []
  const trays: Tray[] = []
  const marks: Mark[] = []
  let y = 0
  let W = 0
  for (const layer of s.layers ?? []) {
    const ids = files.filter((id) => place[id] === layer.id)
    if (!ids.length) continue
    let x = pad
    let rowY = y + head
    let rowH = 0
    for (const id of ids) {
      const z = size(f, m, s, id)
      if (x > pad && x + z.w + pad > room) {
        x = pad
        rowY += rowH + gapY
        rowH = 0
      }
      out.push({ id, x, y: rowY, w: z.w, h: z.h, tagSide: 'top', tagless: s.dense, enter: [0, 0] })
      x += z.w + gapX
      rowH = Math.max(rowH, z.h)
      W = Math.max(W, x - gapX + pad)
    }
    const bandH = rowY + rowH + pad - y
    W = Math.max(W, textWidth(layer.label, 12.5, false, 500) + 2 * pad)
    trays.push({ id: `${s.id}-band-${layer.id}`, x: 0, y, w: 0, h: bandH })
    marks.push({ id: `${s.id}-name-${layer.id}`, text: layer.label, x: pad, y: y + (s.dense ? 17 : 19), anchor: 'start', sans: true, tone: 'muted', clear: true })
    y += bandH + bandGap
  }
  for (const t of trays) t.w = W
  return { blocks: out, trays, w: W, h: Math.max(0, y - bandGap), marks }
}

/**
 * A class diagram (UML): cards on the author's grid (`at`, columns and rows,
 * worked out by ELK in the views), each column as wide and each row as tall
 * as its largest card over the whole run, so a card never moves when an
 * object appears or a field changes. Cards sit centred in their column, at
 * the top of their row; the gaps leave room for links and their labels.
 */
const classes: Builder = (s, f, m) => {
  const at = s.at ?? {}
  const ids = Object.keys(at).filter((id) => f.blocks[id])
  const g = m.cardGrid?.[s.id]
  if (!ids.length || !g) return { blocks: [], trays: [], w: 0, h: 0 }
  const gapX = 64
  const gapY = 72
  const top = TAG_BAND
  const colX: number[] = []
  let x = 0
  for (let c = 0; c < g.cols.length; c++) {
    colX[c] = x
    x += (g.cols[c] ?? 0) + (g.cols[c] ? gapX : 0)
  }
  const rowY: number[] = []
  let y = top
  for (let r = 0; r < g.rows.length; r++) {
    rowY[r] = y
    y += (g.rows[r] ?? 0) + (g.rows[r] ? gapY : 0)
  }
  const out: Placed[] = ids.map((id) => {
    const [c, r] = at[id]
    const z = size(f, m, s, id)
    return { id, x: colX[c] + ((g.cols[c] ?? z.w) - z.w) / 2, y: rowY[r], w: z.w, h: z.h, tagSide: 'top', enter: [0, -8] }
  })
  return { blocks: out, trays: [], w: Math.max(0, x - gapX), h: Math.max(top, y - gapY) + 8 }
}

/**
 * The variables of a scope (a function's frame): a box per name, the name
 * above it and what it was before this step under it, flowing left to right
 * and wrapping. Every box keeps its width for the whole run (sized per name
 * from its widest value), so nothing jumps between steps.
 */
const scope: Builder = (s, f, m, width) => {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  if (!order.length) {
    // A function before its first variable: its frame, empty, so the stage is never blank.
    const t = 'No variables yet'
    const w = Math.max(textWidth(t, FONT.small, false, 400), textWidth(s.title ?? '', FONT.small, true, 500)) + 32
    return { blocks: [], trays: [{ id: `${s.id}-tray`, x: 0, y: 0, w, h: 56 }], w, h: 56, marks: [{ id: `${s.id}-none`, text: t, x: w / 2, y: 36, anchor: 'middle', sans: true }] }
  }
  const pad = 10
  const gap = 14
  const NAME = 20
  const UNDER = 18
  const out: Placed[] = []
  let x = pad
  let row = 0
  let widest = 0
  const rowH = NAME + CELL + UNDER
  for (const id of order) {
    const { w, h } = size(f, m, s, id)
    if (x > pad && x + w + pad > width) {
      x = pad
      row++
    }
    out.push({ id, x, y: pad + NAME + row * rowH, w, h, tagSide: 'bottom', enter: [0, 12] })
    x += w + gap
    widest = Math.max(widest, x - gap + pad)
  }
  const h = 2 * pad + (row + 1) * rowH - 4
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 0, y: 0, w: widest, h, named: true }], w: widest, h }
}

/**
 * A loop as a ring: the stations clockwise from the top, the counter in the
 * middle, what runs before and after the loop above the ring with the pass
 * between them. Kept small on purpose: a ring with a row of values over it
 * still has readable text on a phone. One size for the whole run.
 */
const loop: Builder = (s, f, m, width) => {
  const ids = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  if (!ids.length) return { blocks: [], trays: [], w: 0, h: 0 }
  // Every station is as wide as its own code needs, so a long line widens only its own box.
  // It holds the word for its job too, with room for the arrow that lands beside that word.
  const st = ids.map((id) => {
    const z = size(f, m, s, id)
    return { ...z, w: Math.max(z.w, s.jobs?.[id] ? textWidth(s.jobs[id], 12, false) + 54 : 0) }
  })
  const H = st[0].h
  const mid = s.centre && f.blocks[s.centre] ? size(f, m, s, s.centre) : { w: 0, h: 0 }
  const gates = (s.gates ?? []).filter((id) => f.blocks[id])
  const gate = gates.map((id) => size(f, m, s, id))
  const four = ids.length > 3
  const NAME = 18
  // A labelled way out of the first station ("false") needs an arrow long enough to be seen around its label.
  const JOIN = Object.values(f.links).some((l) => l.from === ids[0] && l.label && s.gates?.includes(l.to)) ? 44 : 28
  // The two stations beside each other, left then right (a ring of two has none).
  const pair = four ? [st[3], st[1]] : ids.length === 3 ? [st[2], st[1]] : [{ w: 0 }, { w: 0 }]
  const sides = pair[0].w + pair[1].w
  // An arrow (or the counter) runs between them; wider apart where there is room, so the ring looks round.
  const room = Math.max(38, Math.min(96, width - sides - 32))
  const across = ids.length < 3 ? Math.max(...st.map((z) => z.w)) + 2 * 62 : sides + (four && mid.w ? Math.max(room, mid.w + 2 * 22) : room)
  const pass = s.pass ? textWidth(s.pass, 12, false) : 0
  const w = Math.max(across, gate.reduce((a, z) => a + z.w, 0) + Math.max(38, pass + 8))
  const cx = w / 2
  const top = gate.length ? gate[0].h + JOIN : pass ? 22 : 0
  // Down the middle: the first station and its job, the counter with its old value, then the last row.
  const inner = NAME + 10 + mid.h + 18 + NAME
  const low = top + H + (four ? inner + 34 : inner)
  const midY = top + H + NAME + 10
  const beside = midY + mid.h / 2 - H / 2
  const left = cx - across / 2
  const right = cx + across / 2
  const place: [number, number][] = four
    ? [[cx - st[0].w / 2, top], [right - st[1].w, beside], [cx - st[2].w / 2, low], [left, beside]]
    : ids.length === 3
      ? [[cx - st[0].w / 2, top], [right - st[1].w, low], [left, low]]
      : [[cx - st[0].w / 2, top], [cx - (st[1]?.w ?? 0) / 2, low]]
  // A labelled shortcut back from the right station (continue) runs up beside the counter, which makes way for its word.
  const back = ids.length === 3 ? Object.values(f.links).find((l) => l.from === ids[1] && l.to === ids[0] && l.label) : undefined
  const word = back ? (place[1][0] + st[1].w * 0.16 + place[0][0] + st[0].w * 0.9) / 2 - textWidth(back.label!, 12) / 2 - 12 : Infinity
  const mx = Math.max(cx - 36, Math.min(cx, word - mid.w / 2))
  const out: Placed[] = []
  const marks: Mark[] = []
  ids.forEach((id, i) => {
    const [x, y] = place[i] ?? place[0]
    const last = y === low
    out.push({ id, x, y, w: st[i].w, h: H, tagSide: last ? 'bottom' : 'top', tagless: true, enter: [0, 0] })
    const job = s.jobs?.[id]
    // Under the top and side stations, over the bottom ones: inside the ring, where no arrow runs.
    if (job) marks.push({ id: `${id}-job`, text: job, x: x + st[i].w / 2, y: last ? y - 8 : y + H + 15, anchor: 'middle', sans: true, clear: true })
  })
  if (s.centre && mid.w) out.push({ id: s.centre, x: mx - mid.w / 2, y: midY, w: mid.w, h: mid.h, tagSide: 'bottom', tagless: true, enter: [0, 0] })
  if (s.centreName && mid.w) marks.push({ id: `${s.id}-centre`, text: s.centreName, x: mx - mid.w / 2 - 8, y: midY + mid.h / 2 + 4, anchor: 'end', sans: true, clear: true })
  if (s.pass) marks.push({ id: `${s.id}-pass`, text: s.pass, x: gate.length > 1 ? (gate[0].w + w - gate[1].w) / 2 : cx, y: gate.length ? gate[0].h / 2 + 4 : 12, anchor: 'middle', sans: true })
  gates.forEach((id, i) => out.push({ id, x: i ? w - gate[i].w : 0, y: 0, w: gate[i].w, h: gate[i].h, tagSide: 'top', tagless: true, enter: [0, 0] }))
  return { blocks: out, trays: [], marks, w, h: low + H }
}

/**
 * The call stack: a card per call, its name on the left and a box per
 * variable, the newest card on top. Every level has its own place for the
 * whole run (the deepest call decides), so a call or a return moves nothing
 * else. Objects sit to the right, or under the stack on a narrow stage. With
 * `rooms` the cards are scopes: each lies inside the one that opened it.
 */
const frames: Builder = (s, f, m, width) => {
  const g = m.stacks?.[s.id]
  if (!g) return { blocks: [], trays: [], w: 0, h: 0 }
  const { pad, gap, cap, box, between, join } = CALL
  // From the stack down to its objects, and from one object down to the next.
  const [UNDER, ROW] = m.snug ? [32, 10] : [34, 22]
  const least = m.snug ? SNUG : CELL
  const left = pad + g.name + (m.snug ? 12 : 16)
  const APART = m.snug ? 48 : 72
  const colW = (far: boolean) => Math.max(0, ...g.objects.filter((o) => !!o.far === far).map((o) => o.w))
  const nearW = colW(false)
  const farW = colW(true)
  // In a snug run the second column stands lower: an arrow leaves an object from below, runs under it and straight in.
  const drops = !!m.snug && !!nearW && !!farW && g.objects.some((o) => o.aims)
  const FAR = drops ? 12 : m.snug ? 28 : 56
  const objW = nearW + (nearW && farW ? FAR : 0) + farW
  // Objects under the stack stand a little in, so an arrow can come down beside a name.
  const IN = m.snug ? Math.max(0, Math.min(10, width - objW)) : 24
  const full = (rows: number[][]) => Math.max(0, ...rows.map((r) => r.reduce((a, x) => a + x + gap, -gap)))
  // Rooms sit inside each other: every level gives up the padding on both sides.
  const inset = (k: number) => (s.rooms ? k * pad : 0)
  const natural = Math.max(left + least + pad, ...g.levels.map((rows, k) => left + full(rows) + pad + 2 * inset(k)))
  const none = !g.levels.length
  const beside = !none && !!objW && natural + APART + objW <= width
  const w = none ? 0 : Math.min(natural, Math.max(left + least + pad, width))
  // Boxes flow and wrap inside the card.
  const flow = (row: number[], level: number) => {
    const right = w - 2 * inset(level)
    let x = left
    let line = 0
    return row.map((bw) => {
      if (x > left && x + bw + pad > right) {
        x = left
        line++
      }
      const at: [number, number] = [x, line]
      x += bw + gap
      return at
    })
  }
  const rowH = cap + box
  // A call that never has a variable (main, waiting) needs only its name's height.
  const bare = (k: number) => !s.rooms && (g.levels[k] ?? []).every((r) => !r.length)
  const tallOf = g.levels.map((rows, k) => bare(k) ? CALL.bare : (Math.max(0, ...rows.flatMap((r) => flow(r, k).map((p) => p[1]))) + 1) * (rowH + 6) - 6 + 2 * pad - 4)
  const H = Math.max(0, tallOf.reduce((a, h) => a + h + between, s.rooms ? 0 : -between))
  const out: Placed[] = []
  const trays: Tray[] = []
  const marks: Mark[] = []
  let y = H
  ;(s.calls ?? []).forEach((c, k, all) => {
    if (s.rooms) y = tallOf.slice(0, k).reduce((a, h) => a + h, 0)
    else y -= tallOf[k]
    const dx = inset(k)
    const ids = [...c.vars, ...(c.gives ? [c.gives] : [])].filter((id) => f.blocks[id])
    const sizes = ids.map((id) => size(f, m, s, id))
    flow(sizes.map((z) => z.w), k).forEach(([x, line], i) => out.push({ id: ids[i], x: x + dx, y: y + pad - 4 + cap + line * (rowH + 6), w: sizes[i].w, h: box, tagSide: 'bottom', enter: [0, -10] }))
    trays.push({ id: `${s.id}-call${k}`, x: dx, y, w: w - 2 * dx, h: s.rooms ? H - y - k * between : tallOf[k], named: true, refused: c.refused })
    const under = c.note ?? (!s.rooms && k < all.length - 1 ? CALL.waits : undefined)
    const mid = y + (bare(k) ? CALL.bare / 2 : pad - 4 + cap + box / 2) + 5
    // A card without a variable is one line: `waiting` (or why it was refused) stands where the boxes would.
    const line = !bare(k)
    marks.push({ id: `${s.id}-name${k}`, text: c.name, x: pad + dx, y: under && line ? mid - 8 : mid, anchor: 'start', clear: true })
    if (under) marks.push({ id: `${s.id}-wait${k}`, text: under, x: line ? pad + dx : left, y: line ? mid + 9 : mid, anchor: 'start', sans: true, tone: c.refused ? 'error' : 'muted' })
    y -= between
  })
  // Objects that point at objects (or stand alone): two columns when they fit, then the objects they point at.
  if (none || g.objects.some((o) => o.far || o.aims)) {
    const cols = beside || (none ? 0 : IN) + objW <= Math.max(w, width)
    const from = beside ? 0 : none ? 0 : H + UNDER
    const start = beside ? w + APART : none ? 0 : IN
    const at = { near: from, far: from + (drops ? box / 2 + cap + 4 : 0) }
    for (const slot of g.objects) {
      const col = slot.far && cols ? 'far' : 'near'
      const ox = col === 'far' && nearW ? start + nearW + FAR : start
      const oy = at[col]
      const o = s.objects?.find((q) => q.id === slot.id)
      if (o) {
        const last = o.cells.length * (size(f, m, s, o.cells[0]).w + join) - join
        marks.push({ id: `${s.id}-obj-${o.id}`, text: o.label, x: slot.aims ? ox + last + 10 : ox, y: slot.aims ? oy + box / 2 + 4 : oy + slot.h - 4, anchor: 'start', sans: true, clear: true })
        o.cells.forEach((id, i) => {
          const z = size(f, m, s, id)
          out.push({ id, x: ox + i * (z.w + join), y: oy, w: z.w, h: box, tagSide: 'top', enter: [0, 10] })
        })
      }
      at[col] += slot.h + ROW
    }
    const objH = g.objects.length ? Math.max(at.near, at.far) - ROW : 0
    const objSpan = cols ? objW : Math.max(nearW, farW)
    return { blocks: out, trays, marks, w: beside ? start + objW : Math.max(w, objW ? start + objSpan : 0), h: Math.max(H, objH) }
  }
  // Beside the stack the first object stands level with the first call and later
  // ones above it, so each call's arrow finds its own row; the stack moves down
  // when the objects need more height. Under the stack they stand side by side
  // where they fit. Names (of fields too) go below the cells: arrows come from above and the left.
  const spots: { x: number; y: number }[] = []
  const ox = beside ? w + APART : IN
  let drop = 0
  let wide = w
  let H2 = H
  if (beside && !s.rooms) {
    // The cells are level with the call's boxes; field names and the name hang below them.
    let top = H - pad - box
    for (const slot of g.objects) {
      if (spots.length) top -= slot.h + 19
      spots.push({ x: ox, y: top })
    }
    drop = Math.max(0, -Math.min(...spots.map((p) => p.y)))
    for (const p of [...out, ...trays, ...marks]) p.y += drop
    for (const p of spots) p.y += drop
    wide = ox + objW
    H2 = Math.max(H + drop, ...g.objects.slice(0, 1).map((o) => spots[0].y + o.h))
  } else {
    let x = ox
    let y = beside ? 0 : H + UNDER
    let row = 0
    for (const slot of g.objects) {
      if (row && (beside || x + slot.w > width)) {
        x = ox
        y += row + ROW
        row = 0
      }
      spots.push({ x, y })
      wide = Math.max(wide, x + slot.w)
      x += slot.w + (m.snug ? 14 : 24)
      row = Math.max(row, slot.h)
    }
    H2 = Math.max(H, g.objects.length ? y + row : 0)
  }
  g.objects.forEach((slot, n) => {
    const o = s.objects?.find((q) => q.id === slot.id)
    if (!o) return
    const { x: sx, y: sy } = spots[n]
    marks.push({ id: `${s.id}-obj-${o.id}`, text: o.label, x: sx, y: sy + slot.h - 4, anchor: 'start', sans: true })
    o.cells.forEach((id, i) => {
      const z = size(f, m, s, id)
      out.push({ id, x: sx + i * (z.w + join), y: sy, w: z.w, h: box, tagSide: 'top', enter: [0, 10] })
    })
  })
  return { blocks: out, trays, marks, w: wide, h: H2 }
}

/** Text between structures: an operator between matrices. */
const note: Builder = (s) => {
  const t = s.text ?? ''
  const w = textWidth(t, 26, false, 500) + 8
  return { blocks: [], trays: [], w, h: 40, marks: [{ id: `${s.id}-t`, text: t, x: w / 2, y: 28, anchor: 'middle', big: true }], centre: true }
}

/**
 * A flow graph of basic blocks: rows of cards, centred in their columns, with
 * room between the rows for every arrow the run will draw (flow.ts). Where
 * the columns do not fit, the blocks stand in one column in program order.
 */
const flow: Builder = (s, f, m, width) => {
  const at = s.at ?? {}
  const ids = (s.order ?? []).filter((id): id is string => !!id && !!at[id])
  const sizes = Object.fromEntries(ids.map((id) => [id, m.cards?.[id] ?? (f.blocks[id] ? size(f, m, s, id) : { w: 56, h: 28 })]))
  if (!ids.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const widest = Math.max(...ids.map((id) => sizes[id].w))
  const edges = s.flow ?? []
  /** The blocks with room for the arrows, at these places; its width counts the lanes. */
  const place = (spot: Record<string, [number, number]>, gapX: number) => {
    const rows = [...new Set(ids.map((id) => spot[id][1]))].sort((a, b) => a - b)
    const tall = rows.map((r) => Math.max(...ids.filter((id) => spot[id][1] === r).map((id) => sizes[id].h)))
    const lay = (gaps: number[]) => {
      let y = gaps[0]
      const top = rows.map((_, i) => {
        const t = y
        y += tall[i] + gaps[i + 1]
        return t
      })
      return { h: y, rects: Object.fromEntries(ids.map((id) => [id, { x: spot[id][0] * (widest + gapX) - sizes[id].w / 2, y: top[rows.indexOf(spot[id][1])], w: sizes[id].w, h: sizes[id].h }])) }
    }
    const got = lay(flowGaps(lay(Array(rows.length + 1).fill(FLOW_GAP)).rects, edges))
    const xs = [...Object.values(got.rects).flatMap((r) => [r.x, r.x + r.w]), ...[...flowPaths(got.rects, edges).values()].flatMap((p) => p.pts.map((q) => q[0]))]
    return { ...got, x0: Math.min(...xs) - 4, w: Math.max(...xs) - Math.min(...xs) + 8 }
  }
  let got = place(at, 48)
  if (got.w > width) got = place(at, 28)
  if (got.w > width) got = place(at, 14)
  // A little too wide is drawn a little smaller; only then the blocks go under each other.
  if (got.w > width * 1.09) got = place(Object.fromEntries(ids.map((id, i) => [id, [0, i]])), 0)
  keepPlaces(s, got.rects)
  const out: Placed[] = ids.filter((id) => f.blocks[id]).map((id) => ({ id, ...got.rects[id], x: got.rects[id].x - got.x0, tagSide: 'top', enter: [0, -8] }))
  return { blocks: out, trays: [], w: got.w, h: got.h }
}

/** A program as a listing: one card per line, cut into named groups as the run goes on, with a few words beside a line. */
const listing: Builder = (s, f, m) => {
  const ids = (s.order ?? []).filter((id): id is string => !!id && !!f.blocks[id])
  if (!ids.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const w = m.listing?.[s.id]?.w ?? Math.max(...ids.map((id) => size(f, m, s, id).w))
  const note = m.listing?.[s.id]?.note ?? 0
  const pad = 5
  const out: Placed[] = []
  const trays: Tray[] = []
  const marks: Mark[] = []
  let y = 0
  let open: Tray | null = null
  const close = () => {
    if (open) open.h = y + pad - open.y
    y += pad
  }
  for (const id of ids) {
    const cut = s.cuts?.find((c) => c.before === id)
    if (cut || !open) {
      if (open) {
        close()
        y += 6
      }
      if (cut) {
        marks.push({ id: `${s.id}-cut-${cut.name}`, text: cut.name, x: 2, y: y + 14, anchor: 'start', sans: true })
        y += 20
      }
      open = { id: `${s.id}-tray-${cut?.name ?? ''}`, x: 0, y, w: w + 2 * pad, h: 0, named: true }
      trays.push(open)
      y += pad
    }
    const h = size(f, m, s, id).h
    out.push({ id, x: pad, y, w, h, tagSide: 'top', enter: [0, 0] })
    const b = s.beside?.[id]
    if (b) marks.push({ id: `${s.id}-beside-${id}`, text: b.text, x: w + 2 * pad + 8, y: y + h / 2 + 4, anchor: 'start', sans: true, tone: b.tone ?? 'muted' })
    y += h
  }
  close()
  return { blocks: out, trays, marks, w: w + 2 * pad + (note ? note + 12 : 0), h: y }
}

/** Distance across, time down (spacetime.ts); the machines' names stand over their places. */
const space: Builder = (s, f, m, width) => {
  const ids = s.space!.places.map((p) => `${s.id}:${p.name}`)
  const sizes = ids.map((id) => size(f, m, s, id))
  const { plot, names } = spaceLayout(s, m.space?.[s.id], width, sizes, (t, z) => textWidth(t, z, false, 500))
  return { blocks: ids.map((id, i) => ({ id, ...names[i], ...sizes[i], tagSide: 'top', enter: [0, 0] })), trays: [], w: plot.w, h: plot.h, plots: [plot] }
}

/** Stations on a circle (ring.ts). */
const ring: Builder = (s, f, m, width) => {
  const ids = s.ring!.stations.map((n) => `${s.id}:${n}`)
  const z = ids.length ? size(f, m, s, ids[0]) : { w: 0, h: 0 }
  const { plot, at } = ringLayout(s.id, s.ring!, width, z)
  return { blocks: ids.map((id, i) => ({ id, ...at[i], ...z, tagSide: 'top', enter: [0, 0] })), trays: [], w: plot.w, h: plot.h, plots: [plot] }
}

const BUILDERS: Record<Structure['kind'], Builder> = { list, array, tree, graph, stack, queue, hash, table, grid, timeline, circuit, axis, venn, sequence, note, free: graph, scope, wire, pipeline, filemap, classes, loop, frames, flow, listing, space, ring }

/** The room a structure's name takes over it: a small picture with a long name must fit its row too. */
const titleWidth = (s: Structure) => (s.title && !s.inline ? textWidth(s.title, 12, false, 600) : 0)

/** Where each structure sits for a whole run (foresighted layout): its corner and the height of its row. */
export type Slots = Map<string, { x: number; y: number; rowH: number }>

/**
 * Foresighted layout (VISUALS.md §1.3, after Diehl and Görg): read every frame
 * first, give each structure one slot as large as it ever gets, in the order
 * structures first appear, then lay every frame out in those slots. A structure
 * that grows, or one that appears later, never pushes another one.
 */
export function planSlots(frames: Frame[], m: Metrics, width: number): Slots {
  const order: string[] = []
  const size = new Map<string, { w: number; h: number }>()
  const name = new Map<string, number>()
  const present: Set<string>[] = []
  for (const f of frames) {
    let prev = -1
    const here = new Set<string>()
    for (const s of f.structures) {
      const built = BUILDERS[s.kind](s, f, m, width)
      if (!built.blocks.length && !built.trays.length && !built.marks?.length && !built.lines?.length) continue
      here.add(s.id)
      const head = headRoom(s, m)
      const had = size.get(s.id)
      name.set(s.id, Math.max(name.get(s.id) ?? 0, titleWidth(s)))
      size.set(s.id, { w: Math.max(had?.w ?? 0, built.w), h: Math.max(had?.h ?? 0, built.h + head) })
      let at = order.indexOf(s.id)
      if (at < 0) {
        order.splice(prev + 1, 0, s.id)
        at = prev + 1
      }
      prev = at
    }
    present.push(here)
  }
  // Structures never on the stage together (one picture replacing another)
  // share a slot, as large as the largest of them.
  const together = (a: string, b: string) => present.some((p) => p.has(a) && p.has(b))
  const groups: string[][] = []
  const groupOf = new Map<string, number>()
  for (const id of order) {
    const g = groups.findIndex((ids) => ids.every((x) => !together(x, id)))
    if (g >= 0) {
      groups[g].push(id)
      groupOf.set(id, g)
    } else {
      groupOf.set(id, groups.length)
      groups.push([id])
    }
  }
  const slots: Slots = new Map()
  let x = 0
  let y = 0
  let rowH = 0
  let row: string[] = []
  const close = () => {
    for (const id of row) slots.get(id)!.rowH = rowH
    row = []
  }
  for (const ids of groups) {
    const w = Math.max(...ids.map((id) => size.get(id)!.w))
    const h = Math.max(...ids.map((id) => size.get(id)!.h))
    if (x > 0 && x + Math.max(w, ...ids.map((id) => name.get(id)!)) > width) {
      close()
      x = 0
      y += rowH + (m.snug ? SNUG_Y : GAP_Y)
      rowH = 0
    }
    for (const id of ids) {
      slots.set(id, { x, y, rowH: 0 })
      row.push(id)
    }
    rowH = Math.max(rowH, h)
    x += w + GAP_X
  }
  close()
  return slots
}

/** The gap between a grid's cells: room for arrows between them, and for their labels. */
function gridGap(s: Structure, f: Frame) {
  const inside = Object.values(f.links).filter((l) => f.blocks[l.from]?.of === s.id && f.blocks[l.to]?.of === s.id)
  // Labelled arrows need room for their words between the cells, not only the
  // line: two labels can share one gap, so it grows with the widest of them.
  const widest = Math.max(0, ...inside.map((l) => (l.label ? textWidth(l.label, 12) + 12 : 0)))
  return widest ? Math.max(44, Math.ceil(widest)) : inside.length || s.spaced ? 30 : s.dense ? 2 : 4
}

/** Lay out every frame of a run. With `foresight`, structures keep fixed slots for the whole run (planSlots). */
export function layoutRun(frames: Frame[], m: Metrics, width: number, opts: { foresight?: boolean } = {}): FrameLayout[] {
  const slots = opts.foresight ? planSlots(frames, m, width) : undefined
  return frames.map((f) => layoutFrame(f, m, width, slots))
}

const GAP_X = 48
const GAP_Y = 36
const SNUG_Y = 14

/** Lay out a frame for a stage `width` px wide. Structures stack top to bottom, side by side when they fit; with `slots`, each sits in its slot for the run. */
export function layoutFrame(f: Frame, m: Metrics, width: number, slots?: Slots): FrameLayout {
  const narrow = width < 520
  const blocks: Record<string, Placed> = {}
  const titles: Caption[] = []
  const trays: Tray[] = []
  const marks: Mark[] = []
  const zones: Zone[] = []
  const rules: Rule[] = []
  const starts: FrameLayout['starts'] = []
  const lines: Line[] = []
  const shapes: Shape[] = []
  const plots: Plot[] = []
  // Centred items of the current row (operators): moved to the row's middle once it is done.
  let centred: { marks: Mark[]; h: number; y: number }[] = []
  const settle = () => {
    for (const c of centred) for (const k of c.marks) k.y += (rowH - c.h) / 2
    centred = []
  }
  let x = 0
  let y = 0
  let rowH = 0
  const gapX = GAP_X
  const gapY = m.snug ? SNUG_Y : GAP_Y
  for (const s of f.structures) {
    const built = BUILDERS[s.kind](s, f, m, width)
    if (!built.blocks.length && !built.trays.length && !built.marks?.length && !built.lines?.length) continue
    const head = headRoom(s, m)
    const slot = slots?.get(s.id)
    if (slot) {
      // Fixed for the run: the slot's corner, and its row's height for centring.
      settle()
      x = slot.x
      y = slot.y
      rowH = slot.rowH
    } else if (x > 0 && x + Math.max(built.w, titleWidth(s)) > width) {
      settle()
      x = 0
      y += rowH + gapY
      rowH = 0
    }
    if (s.title && head) titles.push({ id: s.id, text: s.title, x, y: y + 14 })
    const wrapAt = wraps(s, m) ? wrapSize(s) : undefined
    for (const b of built.blocks) blocks[b.id] = { ...b, x: b.x + x, y: b.y + y + head, ...(wrapAt ? { wrap: wrapAt } : {}) }
    for (const t of built.trays) trays.push({ ...t, x: t.x + x, y: t.y + y + head })
    const dy = y + head
    const placedMarks = (built.marks ?? []).map((k) => ({ ...k, x: k.x + x, y: k.y + dy }))
    marks.push(...placedMarks)
    if (built.centre) centred.push({ marks: placedMarks, h: built.h + head, y })
    for (const l of built.lines ?? []) lines.push({ ...l, x1: l.x1 + x, x2: l.x2 + x, y1: l.y1 + dy, y2: l.y2 + dy })
    for (const c of built.shapes ?? []) shapes.push({ ...c, cx: c.cx + x, cy: c.cy + dy })
    for (const p of built.plots ?? []) plots.push({ ...p, x, y: dy })
    for (const z of built.zones ?? []) zones.push({ ...z, x: z.x + x, y: z.y + dy, legend: z.legend ? [z.legend[0] + x, z.legend[1] + dy] : undefined })
    for (const r of built.rules ?? []) rules.push({ ...r, x: r.x + x, y0: r.y0 + dy, y1: r.y1 + dy })
    for (const st of built.starts ?? []) starts.push({ id: st.id, from: [st.from[0] + x, st.from[1] + dy], to: [st.to[0] + x, st.to[1] + dy] })
    rowH = Math.max(rowH, built.h + head)
    x += built.w + gapX
  }
  settle()
  const rects: Rect[] = [...Object.values(blocks), ...trays]
  const kinds = new Map(f.structures.map((s) => [s.id, s.kind as string]))
  for (const l of lines) rects.push({ x: Math.min(l.x1, l.x2) - 6, y: Math.min(l.y1, l.y2) - 6, w: Math.abs(l.x2 - l.x1) + 12, h: Math.abs(l.y2 - l.y1) + 12 })
  for (const p of plots) rects.push({ x: p.x, y: p.y, w: p.w, h: p.h })
  for (const c of shapes) rects.push({ x: c.cx - c.r, y: c.cy - c.r, w: 2 * c.r, h: 2 * c.r })
  for (const p of Object.values(blocks)) {
    if (p.tagless) continue
    const own = f.blocks[p.id]?.of ?? ''
    if (m.snug) {
      const room = tagRoom(m, own)
      const under = underRoom(m, own)
      if (p.tagSide === 'top' && room) rects.push({ x: p.x, y: p.y - room, w: p.w, h: room })
      else if (p.tagSide === 'bottom' && room + under) rects.push({ x: p.x, y: p.y + p.h, w: p.w, h: room + under })
      else if (p.tagSide === 'right' && room) rects.push({ x: p.x + p.w, y: p.y, w: 70, h: p.h })
      continue
    }
    if (QUIET.has(kinds.get(own) ?? '') && m.tagged && !m.tagged[own]) {
      // Nothing points here in the whole run: only the small text under a cell and a new cell's way in need room.
      rects.push({ x: p.x, y: p.y - 14, w: p.w, h: p.h + 14 + (f.blocks[p.id]?.under !== undefined ? 20 : 14) })
      continue
    }
    if (p.tagSide === 'top') rects.push({ x: p.x, y: p.y - TAG_BAND, w: p.w, h: TAG_BAND })
    if (p.tagSide === 'bottom') rects.push({ x: p.x, y: p.y + p.h, w: p.w, h: TAG_BAND + 18 })
    if (p.tagSide === 'right') rects.push({ x: p.x + p.w, y: p.y, w: 70, h: p.h })
  }
  // The words under a tree's lowest nodes belong to the picture too.
  for (const t of f.structures)
    if (t.kind === 'tree') for (const p of Object.values(blocks)) if (f.blocks[p.id]?.of === t.id && f.blocks[p.id].under) rects.push({ x: p.x, y: p.y + p.h, w: p.w, h: 22 })
  for (const t of titles) rects.push({ x: t.x, y: t.y - 12, w: textWidth(t.text, 12, false, 600), h: 16 })
  // Room for values passing each other along a row (one over, one under).
  for (const p of Object.values(blocks)) {
    const n = m.reach?.[f.blocks[p.id]?.of ?? '']
    if (!n) continue
    const lift = rowLift(n * p.w, p.w, p.h)
    // The pointer tags ride with their value, so their band moves with it too.
    const room = tagRoom(m, f.blocks[p.id]?.of ?? '')
    const above = p.tagSide === 'top' ? room : 0
    const below = p.tagSide === 'bottom' && room ? room + 18 : 0
    rects.push({ x: p.x, y: p.y - lift - above, w: p.w, h: p.h + 2 * lift + above + below })
  }
  const clear: Rect[] = []
  for (const k of marks) {
    const tw = textWidth(k.text, k.big ? 26 : 12, !k.big && !k.sans)
    const r = { x: k.anchor === 'middle' ? k.x - tw / 2 : k.anchor === 'end' ? k.x - tw : k.x, y: k.y - 12, w: tw, h: 16 }
    rects.push(r)
    if (k.clear) clear.push({ x: r.x - 6, y: r.y - 4, w: r.w + 12, h: r.h + 8 })
  }
  for (const r of rules) rects.push({ x: r.x - 30, y: r.y0 - 24, w: 60, h: r.y1 - r.y0 + 24 })
  for (const st of starts) rects.push({ x: st.from[0], y: st.from[1] - 6, w: 4, h: 12 })
  return { blocks, titles, trays, marks, zones, rules, starts, lines, shapes, plots, clear, bounds: union(rects), narrow }
}

export function union(rects: Rect[]): Rect {
  if (!rects.length) return { x: 0, y: 0, w: 1, h: 1 }
  const x0 = Math.min(...rects.map((r) => r.x))
  const y0 = Math.min(...rects.map((r) => r.y))
  const x1 = Math.max(...rects.map((r) => r.x + r.w))
  const y1 = Math.max(...rects.map((r) => r.y + r.h))
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}
