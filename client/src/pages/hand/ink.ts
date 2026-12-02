/*
  Drawing for the writing pad: paper, strokes and the question printed at the
  top of page 1. Everything is in page units (an A4 page at 150 dpi), so the
  same code draws the page on screen at any zoom, the live view, and the
  full-size image that is sent.
*/
import { getStroke, type StrokeOptions } from 'perfect-freehand'
import { texToPlain } from '@/gate/texPlain'
import { inlineTokens } from '@/learn/mdInline'
import type { DeviceQuestion } from '@/components/hand/api'

export const W = 1240
export const H = 1754
/** Space between pages in the notebook view, in page units. */
export const GAP = 56
export const MARGIN = 80

export type Tool = 'pen' | 'pencil' | 'line' | 'marker' | 'eraser' | 'lasso' | 'hand'
export type InkTool = 'pen' | 'pencil' | 'line' | 'marker'
export type Pt = [number, number, number]
/** `shape`: snapped to a clean line or figure (drawn with an even width). */
export type Stroke = { tool: InkTool; color: string; size: number; pts: Pt[]; shape?: true }
export type Page = Stroke[]
export type PaperStyle = 'blank' | 'ruled' | 'grid' | 'dots'
export type PaperTone = 'white' | 'cream' | 'dark'

export const COLORS: { id: string; label: string; light: string; dark: string }[] = [
  { id: 'ink', label: 'Ink', light: '#14161a', dark: '#f5f2ea' },
  { id: 'blue', label: 'Blue', light: '#1747c9', dark: '#82a8ff' },
  { id: 'red', label: 'Red', light: '#c4261f', dark: '#ff7d72' },
  { id: 'green', label: 'Green', light: '#13773a', dark: '#62d892' },
  { id: 'orange', label: 'Orange', light: '#d45a00', dark: '#ffa95e' },
  { id: 'purple', label: 'Purple', light: '#6a36c0', dark: '#c4a2ff' },
  { id: 'teal', label: 'Teal', light: '#0a7a7f', dark: '#5fdadc' },
  { id: 'yellow', label: 'Yellow', light: '#e3b100', dark: '#ffdb4d' },
  { id: 'pink', label: 'Pink', light: '#c2185b', dark: '#ff85b8' },
  { id: 'grey', label: 'Grey', light: '#6b6f76', dark: '#b8bcc4' },
]
export const SIZES: Record<InkTool, number[]> = { pen: [2.6, 4.4, 7.5], pencil: [2.2, 3.6, 6], line: [2.6, 4.4, 7.5], marker: [18, 28, 42] }
export const ERASER_R = [12, 24, 44]
export const TONES: Record<PaperTone, { paper: string; line: string; ink: string; muted: string; label: string }> = {
  white: { paper: '#ffffff', line: 'rgba(40, 60, 110, 0.14)', ink: '#14161a', muted: '#5f5d57', label: 'White' },
  cream: { paper: '#f7f1e3', line: 'rgba(120, 90, 40, 0.17)', ink: '#14161a', muted: '#5f5a4d', label: 'Cream' },
  dark: { paper: '#1b1f23', line: 'rgba(255, 255, 255, 0.11)', ink: '#f5f2ea', muted: '#a9adb2', label: 'Board' },
}

export const colorOf = (id: string, tone: PaperTone) => {
  const c = COLORS.find((x) => x.id === id) ?? COLORS[0]
  return tone === 'dark' ? c.dark : c.light
}

export function drawPaper(ctx: CanvasRenderingContext2D, style: PaperStyle, tone: PaperTone, from = 0) {
  const t = TONES[tone]
  ctx.fillStyle = t.paper
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = t.line
  ctx.fillStyle = t.line
  ctx.lineWidth = 2
  const step = 62
  if (style === 'ruled') {
    ctx.beginPath()
    for (let y = Math.max(150, Math.ceil((from + 20) / step) * step + 26); y < H - 40; y += step) {
      ctx.moveTo(60, y)
      ctx.lineTo(W - 60, y)
    }
    ctx.stroke()
    ctx.strokeStyle = tone === 'dark' ? 'rgba(255, 120, 120, 0.28)' : 'rgba(200, 60, 60, 0.3)'
    ctx.beginPath()
    ctx.moveTo(150, Math.max(40, from))
    ctx.lineTo(150, H - 40)
    ctx.stroke()
  } else if (style === 'grid') {
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let x = 0; x <= W; x += step) {
      ctx.moveTo(x, from)
      ctx.lineTo(x, H)
    }
    for (let y = Math.ceil(from / step) * step; y <= H; y += step) {
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
    }
    ctx.stroke()
  } else if (style === 'dots') {
    for (let x = step; x < W; x += step) for (let y = Math.max(step, Math.ceil(from / step) * step); y < H; y += step) ctx.fillRect(x - 2, y - 2, 4, 4)
  }
}

/* ── Ink ──
   Freehand strokes are filled outlines (perfect-freehand): the width follows
   the stylus pressure, or the speed for a finger or mouse, and the ends taper
   like a real pen. A finished stroke's outline is built once and kept
   (WeakMap), so repainting a page is one fill per stroke. Lines and snapped
   shapes are drawn with an even width. */

/** A finger or mouse reports no pressure (every sample 0.5): the speed stands in for it. */
const noPressure = (pts: Pt[]) => pts.every((p) => p[2] === 0.5)

function outlineOptions(s: Stroke, last: boolean): StrokeOptions {
  const simulatePressure = noPressure(s.pts)
  if (s.tool === 'marker') return { size: s.size, thinning: 0, smoothing: 0.7, streamline: 0.55, simulatePressure: false, last, start: { cap: false }, end: { cap: false } }
  if (s.tool === 'pencil') return { size: s.size * 1.05, thinning: 0.4, smoothing: 0.55, streamline: 0.4, simulatePressure, last, start: { taper: 6 }, end: { taper: 6 } }
  return { size: s.size * 1.12, thinning: 0.55, smoothing: 0.6, streamline: 0.42, easing: (t) => Math.sin((t * Math.PI) / 2), simulatePressure, last, start: { taper: simulatePressure ? 10 : 0, cap: true }, end: { taper: simulatePressure ? 14 : 4, cap: true } }
}

/** The outline polygon as a smooth closed path (midpoint quadratics). */
function outlinePath(outline: number[][]): Path2D {
  const p = new Path2D()
  const n = outline.length
  if (n < 2) return p
  p.moveTo(outline[0][0], outline[0][1])
  for (let i = 0; i < n; i++) {
    const [x0, y0] = outline[i]
    const [x1, y1] = outline[(i + 1) % n]
    p.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2)
  }
  p.closePath()
  return p
}

const kept = new WeakMap<Stroke, Path2D>()

/** The fill path of a stroke. `live`: still being written (not cached, the end is open). */
export function strokePath(s: Stroke, live = false): Path2D {
  if (!live) {
    const hit = kept.get(s)
    if (hit) return hit
  }
  const path = outlinePath(getStroke(s.pts, outlineOptions(s, !live)))
  if (!live) kept.set(s, path)
  return path
}

const isEven = (s: Stroke) => s.tool === 'line' || !!s.shape

export function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, tone: PaperTone, live = false) {
  const pts = s.pts
  if (!pts.length) return
  ctx.save()
  ctx.strokeStyle = colorOf(s.color, tone)
  ctx.fillStyle = ctx.strokeStyle
  if (s.tool === 'marker') ctx.globalAlpha = tone === 'dark' ? 0.4 : 0.32
  else if (s.tool === 'pencil') ctx.globalAlpha = 0.86
  if (isEven(s)) {
    ctx.lineWidth = s.size * (s.tool === 'marker' ? 1 : 1.1)
    ctx.lineCap = s.tool === 'marker' ? 'butt' : 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    const ends = s.tool === 'line' ? [pts[pts.length - 1]] : pts.slice(1)
    for (const p of ends) ctx.lineTo(p[0], p[1])
    ctx.stroke()
  } else ctx.fill(strokePath(s, live))
  ctx.restore()
}

/** Every stroke of a page: highlighter first, so it sits under the ink as on paper. */
export function drawStrokes(ctx: CanvasRenderingContext2D, page: Page, tone: PaperTone) {
  for (const s of page) if (s.tool === 'marker') drawStroke(ctx, s, tone)
  for (const s of page) if (s.tool !== 'marker') drawStroke(ctx, s, tone)
}

/* ── Snapping a held stroke to a clean shape ── */

const dist = (a: Pt | number[], b: Pt | number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** Ramer–Douglas–Peucker: the corners of a rough polyline. */
function simplify(pts: Pt[], eps: number): Pt[] {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts[pts.length - 1]]
  const len = dist(a, b) || 1
  let at = 0
  let far = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / len
    if (d > far) {
      far = d
      at = i
    }
  }
  if (far <= eps) return [a, b]
  return [...simplify(pts.slice(0, at + 1), eps).slice(0, -1), ...simplify(pts.slice(at), eps)]
}

/**
 * Held at the end of a stroke, a rough line, triangle, rectangle or circle
 * becomes a clean one (as in the Notes app). Returns the new points, or null
 * when the stroke doesn't look like a shape.
 */
export function snapShape(pts: Pt[]): Pt[] | null {
  if (pts.length < 6) return null
  let length = 0
  for (let i = 1; i < pts.length; i++) length += dist(pts[i - 1], pts[i])
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const diag = Math.hypot(x1 - x0, y1 - y0)
  if (diag < 24) return null
  const first = pts[0]
  const last = pts[pts.length - 1]
  const at = (x: number, y: number): Pt => [Math.round(x * 10) / 10, Math.round(y * 10) / 10, 0.5]
  // Nearly straight: a line.
  if (dist(first, last) / length > 0.94) return [at(first[0], first[1]), at(last[0], last[1])]
  const closed = dist(first, last) < Math.max(28, diag * 0.22)
  if (!closed) return null
  const corners = simplify(pts, diag * 0.07)
  // A closed outline repeats its start; drop it (and a corner within the closing gap).
  const ring = corners.slice(0, -1).filter((p, i, a) => i === 0 || dist(p, a[0]) > diag * 0.12)
  if (ring.length === 3 || ring.length === 4) return [...ring, ring[0]].map((p) => at(p[0], p[1]))
  // Round: every point about as far from the centre (relative to the box).
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const [rx, ry] = [(x1 - x0) / 2 || 1, (y1 - y0) / 2 || 1]
  const radial = pts.map((p) => Math.hypot((p[0] - cx) / rx, (p[1] - cy) / ry))
  const mean = radial.reduce((a, b) => a + b, 0) / radial.length
  const spread = Math.sqrt(radial.reduce((a, r) => a + (r - mean) ** 2, 0) / radial.length)
  if (spread / mean > 0.16) return null
  const out: Pt[] = []
  for (let i = 0; i <= 72; i++) {
    const t = (i / 72) * Math.PI * 2
    out.push(at(cx + rx * Math.cos(t), cy + ry * Math.sin(t)))
  }
  return out
}

/* ── Erasing part of a stroke ── */

/** The stroke split where the eraser (circle at x, y, radius r) touches it; [] when nothing is left. */
export function eraseFrom(s: Stroke, x: number, y: number, r: number): Stroke[] | null {
  const rr = (r + s.size / 2) ** 2
  // Lines and shapes are made of few points: sample between them first.
  let pts = s.pts
  if (isEven(s)) {
    const dense: Pt[] = []
    const ends = s.tool === 'line' ? [s.pts[0], s.pts[s.pts.length - 1]] : s.pts
    for (let i = 1; i < ends.length; i++) {
      const [a, b] = [ends[i - 1], ends[i]]
      const n = Math.max(1, Math.ceil(dist(a, b) / 4))
      for (let k = 0; k < n; k++) dense.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, 0.5])
    }
    dense.push(ends[ends.length - 1])
    pts = dense
  }
  if (!pts.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < rr)) return null
  const runs: Pt[][] = [[]]
  for (const p of pts) {
    if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < rr) {
      if (runs[runs.length - 1].length) runs.push([])
    } else runs[runs.length - 1].push(p)
  }
  const tool: InkTool = s.tool === 'line' ? 'pen' : s.tool
  return runs.filter((r2) => r2.length > 1).map((r2) => ({ tool, color: s.color, size: s.size, pts: r2, ...(isEven(s) ? { shape: true as const } : {}) }))
}

/* ── Lasso ── */

export function insidePolygon(x: number, y: number, poly: number[][]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Strokes mostly inside the lasso. */
export function lassoPick(page: Page, poly: number[][]): number[] {
  if (poly.length < 3) return []
  const out: number[] = []
  page.forEach((s, i) => {
    const n = s.pts.filter(([x, y]) => insidePolygon(x, y, poly)).length
    if (n && n / s.pts.length >= 0.6) out.push(i)
  })
  return out
}

export function boundsOf(strokes: Stroke[]) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const s of strokes)
    for (const [x, y] of s.pts) {
      const pad = s.size
      x0 = Math.min(x0, x - pad)
      y0 = Math.min(y0, y - pad)
      x1 = Math.max(x1, x + pad)
      y1 = Math.max(y1, y + pad)
    }
  return { x0, y0, x1, y1 }
}

/** Strokes moved by (dx, dy) and scaled by k about (ox, oy). */
export function transformStrokes(strokes: Stroke[], dx: number, dy: number, k = 1, ox = 0, oy = 0): Stroke[] {
  const r = (v: number) => Math.round(v * 10) / 10
  return strokes.map((s) => ({
    ...s,
    size: Math.round(s.size * k * 100) / 100,
    pts: s.pts.map(([x, y, p]) => [r(ox + (x - ox) * k + dx), r(oy + (y - oy) * k + dy), p] as Pt),
  }))
}

/* ── The question, printed at the top of page 1 ── */

const SERIF = "'Newsreader', 'Iowan Old Style', Georgia, serif"
const MONO = "ui-monospace, 'SF Mono', Menlo, monospace"

/** One line of inline Markdown as plain text: maths in readable symbols, escapes as their character. */
function plainInline(text: string): string {
  return inlineTokens(text)
    .map((t) => {
      if (t.k === 'text' || t.k === 'escape' || t.k === 'code') return t.s
      if (t.k === 'math') return texToPlain(t.tex)
      if (t.k === 'bold' || t.k === 'italic' || t.k === 'underline') return plainInline(t.inner)
      if (t.k === 'link') return t.label
      return t.k === 'br' ? ' ' : ''
    })
    .join('')
}

/** Markdown with $maths$ as plain readable text, one entry per paragraph (tables become rows of cells). */
export function plainParagraphs(md: string): string[] {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, t: string) => `$${t.replace(/\s*\n\s*/g, ' ')}$`)
    .replace(/```\w*\n?([\s\S]*?)```/g, (_, code: string) => `\n\n${code.replace(/[`$\\*_]/g, (c) => `\\${c}`)}\n\n`)
    .split(/\n{2,}|\n(?=\s*[-•]\s)|\n(?=\|)/)
    .map((p) => p.replace(/^\s*#{1,4}\s+/, '').replace(/^\|?[\s:|-]+\|?$/, '').replace(/^\|(.*)\|$/, (_, row: string) => row.split('|').map((c) => c.trim()).join('   ')))
    .map((p) => plainInline(p.replace(/\s*\n\s*/g, ' ')).trim())
    .filter(Boolean)
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > width && line) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

export type QuestionArt = { q: DeviceQuestion; title: string; images: (HTMLImageElement | null)[] }

/**
 * Prints the question (label, text, options, figures) at the top of a page
 * and returns where the answer space begins. The answer space starts under a
 * dashed rule with the word "Answer".
 */
export function drawQuestion(ctx: CanvasRenderingContext2D, art: QuestionArt, tone: PaperTone): number {
  const t = TONES[tone]
  const width = W - MARGIN * 2
  let y = 92
  ctx.save()
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = t.muted
  ctx.font = `500 21px ${MONO}`
  ctx.fillText(`QUESTION · ${art.title.toUpperCase()} · ${art.q.type} · ${art.q.marks} ${art.q.marks === 1 ? 'MARK' : 'MARKS'}`, MARGIN, y)
  y += 26
  ctx.fillStyle = t.ink
  ctx.font = `400 31px ${SERIF}`
  for (const para of plainParagraphs(art.q.text)) {
    y += 14
    for (const line of wrap(ctx, para, width)) {
      y += 42
      ctx.fillText(line, MARGIN, y)
    }
  }
  if (art.q.options.length) {
    y += 14
    for (const o of art.q.options) {
      const text = plainParagraphs(o.t).join(' ')
      ctx.font = `600 26px ${MONO}`
      ctx.fillStyle = t.muted
      y += 44
      ctx.fillText(`(${o.l})`, MARGIN, y)
      ctx.font = `400 30px ${SERIF}`
      ctx.fillStyle = t.ink
      const lines = wrap(ctx, text, width - 64)
      lines.forEach((line, i) => {
        if (i) y += 40
        ctx.fillText(line, MARGIN + 64, y)
      })
    }
  }
  for (const img of art.images) {
    if (!img || !img.naturalWidth) continue
    const scale = Math.min(1, (width * 0.8) / img.naturalWidth, 380 / img.naturalHeight)
    const w = img.naturalWidth * scale
    const h = img.naturalHeight * scale
    y += 24
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(MARGIN - 8, y - 8, w + 16, h + 16)
    ctx.drawImage(img, MARGIN, y, w, h)
    y += h + 8
  }
  y += 40
  ctx.strokeStyle = t.muted
  ctx.globalAlpha = 0.6
  ctx.setLineDash([10, 10])
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(MARGIN, y)
  ctx.lineTo(W - MARGIN, y)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.globalAlpha = 1
  y += 36
  ctx.fillStyle = t.muted
  ctx.font = `500 21px ${MONO}`
  ctx.fillText('ANSWER', MARGIN, y)
  ctx.restore()
  return Math.min(H - 200, y + 10)
}

/** Where the answer space begins under the printed question (measured once). */
export function measureQuestion(art: QuestionArt, tone: PaperTone): number {
  const probe = document.createElement('canvas').getContext('2d')!
  return drawQuestion(probe, art, tone)
}

/** A whole page: paper, the question when asked for (page 1, with its measured `top`), then the strokes. */
export function renderPage(ctx: CanvasRenderingContext2D, page: Page, style: PaperStyle, tone: PaperTone, art?: { art: QuestionArt; top: number } | null) {
  if (art) {
    drawPaper(ctx, style, tone, art.top)
    drawQuestion(ctx, art.art, tone)
  } else drawPaper(ctx, style, tone)
  drawStrokes(ctx, page, tone)
}
