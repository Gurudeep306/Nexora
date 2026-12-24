/*
  SVG renderer for one frame of a scene. Geometry comes from the spec in
  viewBox units; colours are theme roles (tone / fill → CSS variables), so a
  scene follows the palette, dark mode and print. Text and numbers are
  always crisp SVG text. Shapes are Nexora Motion's solid faces, wires and
  darts (client/src/motion), so notes figures look like every other
  animation on the site.
  generator is passed in).
*/
import { createContext, memo, useContext, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { VizArrow, VizCode, VizElement, VizGantt, VizLayout, VizSpec, VizTone } from './schema'
import { canvasSize, type VizFrame } from './frames'
import { VIZ_ICON } from './icons'
import { arcLabelPoint, arcPath, gateShape, loopGeom } from './geometry'
import { HEAD_LEN, headPath } from '@/motion/route'
import '@/motion/motion.css'

/** Smallest text on screen, in CSS px (docs/gate/notes-pipeline/animations.md, "Drawn to be read"). */
const VIZ_MIN_TEXT_PX = 12.5

/**
 * A label's size in canvas units, never below the floor VizScene sets in
 * --nxv-min: the canvas size that shows as VIZ_MIN_TEXT_PX at the figure's
 * current width. A wide canvas drawn in a narrow column keeps readable text.
 */
const fz = (size: number) => ({ fontSize: `max(${size}px, var(--nxv-min, 0px))` })


const TONE: Record<VizTone, string> = {
  ink: 'var(--color-text-primary)',
  muted: 'var(--color-text-muted)',
  accent: 'var(--color-accent-brand)',
  subject: 'var(--viz-subject, var(--color-accent-brand))',
  success: 'var(--color-state-success)',
  warning: 'var(--color-state-warning)',
  danger: 'var(--color-state-error)',
  info: 'var(--color-state-info)',
}
const tone = (t: VizTone | undefined) => TONE[t ?? 'ink']
const wash = (t: VizTone | 'none' | undefined, strong?: boolean) =>
  !t || t === 'none' ? 'none' : `color-mix(in oklab, ${TONE[t]} ${strong ? 30 : 14}%, transparent)`
const NO_ELEMENTS = new Map<string, VizElement>()
const TEXT = 'var(--color-text-primary)'

interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** Placed wholly outside the canvas (a layout's way to leave something out): not drawn or measured. */
function offCanvas(el: VizElement, width: number, height: number): boolean {
  if (el.type !== 'text') return false
  return el.x < -2 || el.y < -2 || el.x > width + 2 || el.y > height + 2
}

/** Where a table's column c starts, from its left edge (columns may differ in width). */
const colLeft = (el: { cellW: number; colW?: number[] }, c: number) => {
  let x = 0
  for (let i = 0; i < c; i++) x += el.colW?.[i] ?? el.cellW
  return x
}

/** Outline box of an element (for arrow snapping). A `loop` resolves through its target. */
function bounds(el: VizElement, byId?: Map<string, VizElement>): Box | { cx: number; cy: number; r: number } | null {
  if (el.type === 'loop' && byId) {
    const t = byId.get(el.on)
    if (!t) return null
    const tb = bounds(t, byId)
    if (!tb || !('r' in tb)) return null
    const size = el.size ?? 0.9 * tb.r
    const g = loopGeom(tb.cx, tb.cy, tb.r, el.angle ?? 0, size)
    return { cx: g.anchor[0], cy: g.anchor[1], r: Math.max(4, size * 0.45) }
  }
  switch (el.type) {
    case 'box':
    case 'gate':
      return { x: el.x, y: el.y, w: el.w, h: el.h }
    case 'icon':
      // The name under the tile counts, so an arrow going down starts below it.
      return { x: el.cx - el.r, y: el.cy - el.r, w: el.r * 2, h: el.r * 2 + (el.label ? (el.size ?? 13) * 1.7 : 0) }
    case 'circle':
    case 'node':
      return { cx: el.cx, cy: el.cy, r: el.r }
    case 'bits': {
      const c = el.cell ?? 40
      return { x: el.x, y: el.y, w: c * el.bits.length, h: c }
    }
    case 'table':
    {
      const n = Math.max(...el.rows.map((r) => r.length))
      return { x: el.x, y: el.y, w: colLeft(el, n), h: el.cellH * el.rows.length }
    }
    case 'grid':
      return { x: el.x, y: el.y, w: el.cell * el.cols, h: el.cell * el.rows }
    case 'text':
      return { x: el.x - 2, y: el.y - 10, w: 4, h: 14 }
    case 'gantt':
    case 'chart':
      return { x: el.x, y: el.y, w: el.w, h: el.h }
    case 'queue': {
      const cap = el.cap ?? Math.max(el.items.length, 4)
      return { x: el.x, y: el.y, w: el.cell * cap, h: el.cell }
    }
    case 'stack': {
      const cap = el.cap ?? Math.max(el.items.length, 4)
      return { x: el.x, y: el.y, w: el.w, h: el.cellH * cap }
    }
    case 'code':
      return { x: el.x, y: el.y, w: el.w, h: codeHeight(el) }
    case 'arc': {
      // Arrows meet a sector at its label point, as if it were a small disc there.
      const r0 = el.r0 ?? 0
      const [cx, cy] = arcLabelPoint(el.cx, el.cy, el.r, r0, el.start, el.end)
      return { cx, cy, r: Math.max(4, (el.r - r0) / 3) }
    }
    default:
      return null
  }
}

/** Roughly where an element's ink sits, labels and axis ticks included (for placing small tags). */
function footprint(el: VizElement): Box | null {
  if (el.type === 'text') {
    const size = el.size ?? 15
    const w = el.text.length * size * 0.55
    const x = el.anchor === 'middle' ? el.x - w / 2 : el.anchor === 'end' ? el.x - w : el.x
    return { x, y: el.y - size * 0.7, w, h: size * 1.4 }
  }
  const b = bounds(el)
  if (!b || !('x' in b)) return b && 'r' in b ? { x: b.cx - b.r, y: b.cy - b.r, w: 2 * b.r, h: 2 * b.r } : null
  const label = 'label' in el && typeof el.label === 'string' && el.label ? el.label : ''
  let { x, y, w, h } = b
  if (label && (el.type === 'gantt' || el.type === 'queue' || el.type === 'chart')) {
    y -= 24
    h += 24
    w = Math.max(w, label.length * 7.5)
  }
  if (el.type === 'gantt') h += 22
  return { x, y, w, h }
}

const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

const CODE_PAD = 8
const codeHeight = (el: VizCode) => el.lines.length * el.lineH + CODE_PAD * 2

/** The times written under a Gantt axis: t0, every bar edge and the extra ticks, sorted, without labels that would collide. */
export function ganttTicks(el: Pick<VizGantt, 't0' | 't1' | 'w' | 'bars' | 'ticks'>, minGap = 18): number[] {
  const scale = el.w / (el.t1 - el.t0)
  const all = [...new Set([el.t0, ...el.bars.flatMap((b) => [b.from, b.to]), ...(el.ticks ?? [])])].filter((t) => t >= el.t0 && t <= el.t1).sort((a, b) => a - b)
  const out: number[] = []
  for (const t of all) if (!out.length || (t - out[out.length - 1]!) * scale >= minGap) out.push(t)
  return out
}

const fmtTime = (t: number) => (Number.isInteger(t) ? String(t) : String(Math.round(t * 100) / 100))

function center(b: NonNullable<ReturnType<typeof bounds>>): [number, number] {
  return 'r' in b ? [b.cx, b.cy] : [b.x + b.w / 2, b.y + b.h / 2]
}

/** Where the segment from `toward` into the shape's centre crosses its outline. */
function snap(b: NonNullable<ReturnType<typeof bounds>>, toward: [number, number], gap = 4): [number, number] {
  const [cx, cy] = center(b)
  const dx = toward[0] - cx
  const dy = toward[1] - cy
  const len = Math.hypot(dx, dy) || 1
  if ('r' in b) return [cx + (dx / len) * (b.r + gap), cy + (dy / len) * (b.r + gap)]
  const sx = dx === 0 ? Infinity : (b.w / 2 + gap) / Math.abs(dx)
  const sy = dy === 0 ? Infinity : (b.h / 2 + gap) / Math.abs(dy)
  const s = Math.min(sx, sy)
  return [cx + dx * s, cy + dy * s]
}

/*
  Two arrows between the same pair, one each way (a request and its reply),
  must never draw on top of each other. Reversing an arrow already flips which
  side its bend goes, so "curve 0.2" one way and "curve -0.2" back land on the
  same path (15 scenes did this), and two straight ones overlap too. Such a
  pair is bent apart here: both straight become a gentle pair, and the later
  of a mirrored pair takes the other's bend.
*/
function apartCurve(a: VizArrow, byId: Map<string, VizElement>): number {
  const c = a.curve ?? 0
  if (typeof a.from !== 'string' || typeof a.to !== 'string') return c
  for (const e of byId.values()) {
    if (e === a || e.type !== 'arrow' || e.from !== a.to || e.to !== a.from) continue
    const rc = e.curve ?? 0
    if (c !== -rc) return c
    if (c === 0) return 0.18
    return a.id > e.id ? -c : c
  }
  return c
}

function arrowGeometry(a: VizArrow, byId: Map<string, VizElement>) {
  const endPoint = (end: VizArrow['from']): { p: [number, number]; b: ReturnType<typeof bounds> } => {
    if (Array.isArray(end)) return { p: end, b: null }
    const el = byId.get(end)
    const b = el ? bounds(el, byId) : null
    return { p: b ? center(b) : [0, 0], b }
  }
  const f = endPoint(a.from)
  const t = endPoint(a.to)
  const p1 = f.b ? snap(f.b, t.p) : f.p
  const p2 = t.b ? snap(t.b, p1) : t.p
  const curve = apartCurve(a, byId)
  const mx = (p1[0] + p2[0]) / 2
  const my = (p1[1] + p2[1]) / 2
  const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1
  // Control point pushed off the midpoint, perpendicular to the segment.
  const cx = mx - ((p2[1] - p1[1]) / len) * curve * len * 0.5
  const cy = my + ((p2[0] - p1[0]) / len) * curve * len * 0.5
  const d = curve ? `M${p1[0]} ${p1[1]} Q${cx} ${cy} ${p2[0]} ${p2[1]}` : `M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]}`
  const head = (tip: [number, number], from: [number, number]): [number, number][] => {
    const ang = Math.atan2(tip[1] - from[1], tip[0] - from[0])
    const s = 9
    return [
      [tip[0] - s * Math.cos(ang - 0.45), tip[1] - s * Math.sin(ang - 0.45)],
      tip,
      [tip[0] - s * Math.cos(ang + 0.45), tip[1] - s * Math.sin(ang + 0.45)],
    ]
  }
  const ctrl: [number, number] = curve ? [cx, cy] : p1
  const heads: [number, number][][] = []
  const mode = a.head ?? 'end'
  if (mode === 'end' || mode === 'both') heads.push(head(p2, curve ? ctrl : p1))
  if (mode === 'both') heads.push(head(p1, curve ? ctrl : p2))
  // The label sits beside the edge, never on it: at the curve's true midpoint
  // (quadratic Bézier midpoint when bent) pushed 14 units perpendicular,
  // to the outer side of the bulge so parallel edges (curve ±) get labels on
  // opposite sides.
  const n: [number, number] = [-(p2[1] - p1[1]) / len, (p2[0] - p1[0]) / len]
  const side = curve !== 0 ? Math.sign(curve) : 1
  const bm: [number, number] = curve ? [(p1[0] + 2 * cx + p2[0]) / 4, (p1[1] + 2 * cy + p2[1]) / 4] : [mx, my]
  const label: [number, number] = [bm[0] + n[0] * 14 * side, bm[1] + n[1] * 14 * side]
  // On an upright arrow the words run away from the line (left or right of it),
  // instead of being centred on a point only a few units off it.
  const out = n[0] * side
  const labelAnchor: 'start' | 'middle' | 'end' = Math.abs(n[0]) > 0.7 ? (out > 0 ? 'start' : 'end') : 'middle'
  if (labelAnchor !== 'middle') label[0] += out > 0 ? -6 : 6
  return { d, p1, p2, heads, label, labelAnchor }
}

/*
  Labels that fit (phones, 2026-12): text is never drawn below the readable
  floor (--nxv-min), so on a narrow screen a label written small grows and
  could spill out of its box, its circle or the drawing. A label given room
  (maxW, in canvas units) measures itself at the size it is really shown and,
  when too wide, wraps at word breaks (up to three lines) instead.
*/
const FitCtx = createContext<{ minFs: number; width: number; narrow: boolean; vx: number; vw: number }>({ minFs: 0, width: 0, narrow: false, vx: 0, vw: 0 })
let measureCtx: CanvasRenderingContext2D | null | undefined
/* Measuring is cheap only without a style recalculation per label: the font
   family is read once per face (again when the page's fonts change), the
   size is known (the label's own size, never below the floor) and widths
   are remembered. */
const families = new Map<string, string>()
let fontsWatched = false
function familyOf(t: SVGTextElement): string {
  // Read once per face; a change on <html> (Appearance sets the faces there)
  // forgets them. Reading the cache never forces a style recalculation.
  if (!fontsWatched && typeof MutationObserver !== 'undefined') {
    fontsWatched = true
    new MutationObserver(() => families.clear()).observe(document.documentElement, { attributes: true })
  }
  const key = t.getAttribute('class') ?? ''
  let f = families.get(key)
  if (f === undefined) {
    f = getComputedStyle(t).fontFamily
    families.set(key, f)
  }
  return f
}
const widths = new Map<string, number>()
function textWidth(font: string, s: string): number | null {
  if (measureCtx === undefined) measureCtx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')
  if (!measureCtx) return null
  const k = `${font}|${s}`
  const hit = widths.get(k)
  if (hit !== undefined) return hit
  measureCtx.font = font
  const w = measureCtx.measureText(s).width
  if (widths.size > 4000) widths.clear()
  widths.set(k, w)
  return w
}
function wrapLines(t: SVGTextElement, text: string, fs: number, bold: boolean, maxW: number, maxH?: number): string | null {
  // Text lined up with runs of spaces (a little table) is never re-flowed.
  if (/ {2,}/.test(text)) return null
  const font = `${bold ? 700 : 400} ${fs}px ${familyOf(t)}`
  const full = textWidth(font, text)
  if (full === null || full <= maxW) return null
  const room = maxH && fs ? Math.floor(maxH / (fs * 1.2)) : 3
  if (room < 2) return null
  const words = text.split(' ')
  if (words.length < 2) return null
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (cur && (textWidth(font, next) ?? 0) > maxW) {
      lines.push(cur)
      cur = w
    } else cur = next
  }
  lines.push(cur)
  return lines.length > 1 && lines.length <= Math.min(3, room) ? lines.join('\n') : null
}

/**
  When a label given room (maxW) is too wide: wrap at word breaks if there is
  height for it; else shrink, never below the readable floor nor 70% of its
  size; else cut it with an ellipsis (the whole text stays as a tooltip).
*/
function fitLabel(t: SVGTextElement, text: string, fs: number, floor: number, bold: boolean, maxW: number, maxH?: number, cut = true): { text: string; fs?: number; full?: string } | null {
  const wrapped = wrapLines(t, text, fs, bold, maxW, maxH)
  if (wrapped) return { text: wrapped }
  const font = (f: number) => `${bold ? 700 : 400} ${f}px ${familyOf(t)}`
  const w = textWidth(font(fs), text)
  if (w === null || w <= maxW) return null
  const least = Math.max(floor, fs * 0.7)
  const shrink = Math.floor(((fs * maxW) / w) * 10) / 10
  if (shrink >= least) return { text, fs: shrink }
  if (!cut) return { text, fs: least }
  let cut2 = text
  while (cut2.length > 1 && (textWidth(font(least), `${cut2}…`) ?? 0) > maxW) cut2 = cut2.slice(0, -1)
  return { text: `${cut2.trimEnd()}…`, fs: least, full: text }
}

function Label({ x, y, text, mono, size = 15, color, weight, anchor = 'middle', maxW, maxH, cut = true }: { x: number; y: number; text: string; mono?: boolean; size?: number; color: string; weight?: 'bold' | 'normal'; anchor?: 'start' | 'middle' | 'end'; maxW?: number; maxH?: number; /** End with an ellipsis when nothing else fits (labels inside shapes); free text only wraps or shrinks. */ cut?: boolean }) {
  const { minFs } = useContext(FitCtx)
  const ref = useRef<SVGTextElement>(null)
  const [fit, setFit] = useState<{ text: string; fs?: number; full?: string } | null>(null)
  useLayoutEffect(() => {
    const t = ref.current
    if (!t || !maxW || maxW <= 0 || text.includes('\n')) return setFit(null)
    setFit(fitLabel(t, text, Math.max(size, minFs), minFs, weight === 'bold', maxW, maxH, cut))
  }, [text, maxW, maxH, minFs, size, mono, weight, cut])
  const shown = fit?.text ?? text
  return (
    <text
      ref={ref}
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline="central"
      className={mono ? 'nxv-mono' : 'nxv-hand'}
      style={fit?.fs ? { fontSize: `${fit.fs}px` } : fz(size)}
      fontWeight={weight === 'bold' ? 700 : undefined}
      fill={color}
    >
      {fit?.full && <title>{fit.full}</title>}
      {shown.includes('\n')
        ? // A label written on two (or more) lines: stacked, the block centred where one line would sit.
          shown.split('\n').map((line, i, all) => (
            <tspan key={i} x={x} dy={i === 0 ? `${-(all.length - 1) * 0.6}em` : '1.2em'}>
              {line}
            </tspan>
          ))
        : shown}
    </text>
  )
}

/**
 * How visible an element is in this frame. A text named after an arrow
 * ("e-admit-l" for the arrow "e-admit") is that arrow's label: it shows and
 * hides with its arrow, so a label never floats before its line is drawn.
 */
function shownOpacity(el: VizElement, byId: Map<string, VizElement>): number {
  if (el.hidden) return 0
  if (el.type === 'text') {
    const m = /^(.*)-(?:l|lbl|label)$/.exec(el.id)
    const owner = m ? byId.get(m[1]!) : undefined
    if (owner && owner.type === 'arrow') return owner.hidden ? 0 : Math.min(el.opacity ?? 1, owner.opacity ?? 1)
  }
  return el.opacity ?? 1
}

/** A free line of text: on a phone it may wrap at word breaks, never running off the drawing. */
function FreeText({ el, color }: { el: Extract<VizElement, { type: 'text' }>; color: string }) {
  // Free text wraps in the phone layout, or wherever the text floor has made it
  // larger than written (a wide figure shown small); otherwise the figure already fits it.
  const { width, narrow, minFs, vx, vw } = useContext(FitCtx)
  const a = el.anchor ?? 'start'
  const grown = minFs > (el.size ?? 15) + 0.5
  // Room inside the part of the canvas on show (the view is fitted to the drawing).
  const L = vw > 0 ? vx : 0
  const R = vw > 0 ? vx + vw : width
  const room = !width || !(narrow || grown) ? undefined : a === 'start' ? R - el.x - 6 : a === 'end' ? el.x - L - 6 : 2 * Math.min(el.x - L, R - el.x) - 12
  return <Label x={el.x} y={el.y} text={el.text} mono={el.mono} size={el.size ?? 15} color={color} weight={el.weight === 'bold' ? 'bold' : 'normal'} anchor={a} maxW={room} cut={false} />
}

/** A scene tone as a Nexora Motion tone (the library's solid faces and wires carry the colour). */
const MT: Record<VizTone, string> = { ink: 'base', muted: 'muted', accent: 'active', subject: 'active', success: 'done', warning: 'warn', danger: 'error', info: 'focus' }
/** The state a shape shows: its fill if it has one, else a coloured outline tone, else plain. */
const faceTone = (el: { tone?: VizTone; fill?: VizTone | 'none' }) => (el.fill && el.fill !== 'none' ? MT[el.fill] : el.tone && el.tone !== 'ink' ? MT[el.tone] : 'base')
/** Text on a face: the current one is filled with ink, so its words are paper (motion.css, "current"). */
const onFace = (t: string, color: string) => (t === 'active' ? `var(--fig-on-ink, ${color})` : color)
/** Text inside a face: ink on plain and filled faces, the tone's colour on outline-only ones. */
const faceText = (el: { tone?: VizTone; fill?: VizTone | 'none' }) => onFace(faceTone(el), el.tone === 'muted' ? 'var(--color-text-secondary)' : el.fill && el.fill !== 'none' ? TEXT : el.tone && el.tone !== 'ink' ? tone(el.tone) : TEXT)

/** A solid face (Nexora Motion): filled, lit from above, one soft shadow. */
function Face({ x, y, w, h, t, rx = 9, dashed }: { x: number; y: number; w: number; h: number; t: string; rx?: number; dashed?: boolean }) {
  const r = Math.min(rx, w / 2, h / 2)
  return (
    <g className="nm-block" data-tone={t}>
      <rect className="nm-face" x={x + 0.5} y={y + 0.5} width={Math.max(0, w - 1)} height={Math.max(0, h - 1)} rx={r} strokeDasharray={dashed ? '6 5' : undefined} />
      {w > 2 * r + 2 && <path className="nm-rim" d={`M${x + r},${y + 1.5}H${x + w - r}`} />}
    </g>
  )
}

/** A connector in the library's style: halo, 2px line, solid dart. */
function Wire({ d, heads, t, dashed }: { d: string; heads: { tip: [number, number]; a: number }[]; t: string; dashed?: boolean }) {
  return (
    <>
      <path className="nm-wire-halo" d={d} />
      <path className="nm-wire" data-tone={t} data-dashed={dashed || undefined} d={d} />
      {heads.map((h, i) => (
        <path key={i} className="nm-head" data-tone={t} d={headPath(h.tip, h.a)} />
      ))}
    </>
  )
}

/** Move a point back along a direction (so a line stops where its dart begins). */
const back = (p: [number, number], from: [number, number], by: number): [number, number] => {
  const dx = p[0] - from[0]
  const dy = p[1] - from[1]
  const L = Math.hypot(dx, dy) || 1
  return [p[0] - (dx / L) * by, p[1] - (dy / L) * by]
}

/**
  A code listing. Long lines shrink to fit the panel (never below the readable
  floor nor 70% of the size); anything still too long is clipped at the
  panel's edge instead of running under the shapes beside it.
*/
function CodeBlock({ el, stroke }: { el: VizCode; stroke: string }) {
  const { minFs } = useContext(FitCtx)
  const id = useId()
  const lines = useRef<SVGGElement>(null)
  const [fit, setFit] = useState<number | null>(null)
  const H = codeHeight(el)
  const fs = el.size ?? Math.min(14, el.lineH * 0.6)
  const gutter = el.numbers === false ? 10 : fs * 2.4
  const room = el.w - gutter - 10
  useLayoutEffect(() => {
    const g = lines.current
    if (!g) return
    const shown = Math.max(fs, minFs)
    let widest = 0
    for (const t of g.querySelectorAll<SVGTextElement>('text[data-code]')) widest = Math.max(widest, t.getComputedTextLength() * (shown / (fit ?? shown)))
    if (widest <= room) return setFit(null)
    setFit(Math.max(minFs, fs * 0.7, Math.floor(((shown * room) / widest) * 10) / 10))
  }, [el.lines, room, fs, minFs]) // eslint-disable-line react-hooks/exhaustive-deps
  const marks = new Set(el.marks ?? [])
  const cur = el.current
  const clip = `nxv-code${id.replace(/:/g, '')}`
  return (
    <>
      <rect className="nm-tray" x={el.x} y={el.y} width={el.w} height={H} rx={10} />
      <clipPath id={clip}>
        <rect x={el.x} y={el.y} width={el.w - 6} height={H} />
      </clipPath>
      {[...marks].map((m) => (
        <rect key={`m${m}`} x={el.x + 2} y={el.y + CODE_PAD + m * el.lineH} width={el.w - 4} height={el.lineH} rx={4} fill={wash('info')} />
      ))}
      {cur !== undefined && (
        <g className="nxv-move" style={{ transform: `translate(0px, ${cur * el.lineH}px)` }}>
          <rect x={el.x + 2} y={el.y + CODE_PAD} width={el.w - 4} height={el.lineH} rx={4} fill={wash('accent', true)} />
          <rect x={el.x + 2} y={el.y + CODE_PAD} width={3} height={el.lineH} rx={1.5} fill={TONE.accent} />
        </g>
      )}
      <g ref={lines} clipPath={`url(#${clip})`}>
        {el.lines.map((ln, i) => {
          const y = el.y + CODE_PAD + i * el.lineH + el.lineH / 2
          const now = cur !== undefined && Math.round(cur) === i
          return (
            <g key={i}>
              {el.numbers !== false && (
                <text x={el.x + gutter - 8} y={y} textAnchor="end" dominantBaseline="central" className="nxv-mono" style={fz(Math.max(13, fs - 2))} fill="var(--color-text-muted)">
                  {i + 1}
                </text>
              )}
              <text data-code="" x={el.x + gutter} y={y} dominantBaseline="central" className="nxv-mono" fill={now || !el.tone || el.tone === 'ink' ? TEXT : stroke} fontWeight={now ? 700 : undefined} style={{ ...(fit ? { fontSize: `${fit}px` } : fz(fs)), whiteSpace: 'pre' }} xmlSpace="preserve">
                {ln}
              </text>
            </g>
          )
        })}
      </g>
    </>
  )
}

/**
  A box with no label laid over a grid, table, bit row or labelled box is a
  loop around them (a K-map group, a field bracket): drawn see-through, like
  a large circle, so what it surrounds stays readable.
*/
function loopHost(el: VizElement, byId: Map<string, VizElement>): { box: Box; grid: boolean } | null {
  if (el.type !== 'box' || el.label) return null
  const a = el.w * el.h
  if (!(a > 0)) return null
  for (const o of byId.values()) {
    if (o === el || o.hidden) continue
    if (!(o.type === 'grid' || o.type === 'table' || o.type === 'bits' || (o.type === 'box' && o.label))) continue
    const r = bounds(o)
    if (!r || !('w' in r)) continue
    const ix = Math.min(el.x + el.w, r.x + r.w) - Math.max(el.x, r.x)
    const iy = Math.min(el.y + el.h, r.y + r.h) - Math.max(el.y, r.y)
    if (ix > 0 && iy > 0 && ix * iy > 0.3 * Math.min(a, r.w * r.h)) return { box: r, grid: o.type === 'grid' }
  }
  return null
}

/**
  The loop's outline. On a grid (a K-map) a loop that runs past the map's
  edge is a wrap-around group: it is cut at the edge and left open there,
  as textbooks draw it, instead of covering the row and column headings.
*/
function LoopBox({ el, host, cut, t }: { el: Extract<VizElement, { type: 'box' }>; host: Box; cut: boolean; t: string }) {
  const id = useId()
  const r = Math.min(12, el.w / 2, el.h / 2)
  const rect = <rect className="nm-set" data-tone={t} x={el.x + 1} y={el.y + 1} width={Math.max(0, el.w - 2)} height={Math.max(0, el.h - 2)} rx={r} strokeDasharray={el.dashed ? '6 5' : undefined} />
  const out = cut && (el.x < host.x - 1 || el.y < host.y - 1 || el.x + el.w > host.x + host.w + 1 || el.y + el.h > host.y + host.h + 1)
  if (!out) return rect
  const clip = `nxv-cut${id.replace(/:/g, '')}`
  return (
    <>
      <clipPath id={clip}>
        <rect x={host.x - 1} y={host.y - 1} width={host.w + 2} height={host.h + 2} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>{rect}</g>
    </>
  )
}

const Element = memo(function Element({ el, byId }: { el: VizElement; byId: Map<string, VizElement> }) {
  const { minFs } = useContext(FitCtx)
  const stroke = tone(el.tone)
  const t = faceTone(el)
  const text = faceText(el)
  const dashed = el.dashed
  const wt = el.tone && el.tone !== 'ink' ? MT[el.tone] : 'base'

  switch (el.type) {
    case 'box':
      {
        const host = loopHost(el, byId)
        if (host) return <LoopBox el={el} host={host.box} cut={host.grid} t={t} />
      }
      return (
        <>
          <Face x={el.x} y={el.y} w={el.w} h={el.h} t={t} dashed={dashed} />
          {el.label && <Label x={el.x + el.w / 2} y={el.y + el.h / 2} text={el.label} mono={el.mono} size={el.size} color={text} maxW={el.w - 12} maxH={el.h - 6} />}
        </>
      )
    case 'circle':
    case 'node':
      // A large circle is a region (a Venn set, a parity circle): see-through, so overlaps stay visible.
      if (el.r > 46)
        return (
          <>
            <circle className="nm-set" data-tone={t} cx={el.cx} cy={el.cy} r={el.r} strokeDasharray={dashed ? '6 5' : undefined} />
            {el.label && <Label x={el.cx} y={el.cy} text={el.label} mono={el.mono} size={el.size} color={el.fill && el.fill !== 'none' ? TEXT : text} maxW={el.r * 2 - 6} maxH={el.r * 1.5} />}
          </>
        )
      return (
        <>
          <g className="nm-block" data-tone={t}>
            <circle className="nm-face" cx={el.cx} cy={el.cy} r={el.r - 0.5} strokeDasharray={dashed ? '6 5' : undefined} />
            <path className="nm-rim" d={`M${el.cx - el.r * 0.55},${el.cy - el.r * 0.68}A${el.r - 1.5},${el.r - 1.5} 0 0 1 ${el.cx + el.r * 0.55},${el.cy - el.r * 0.68}`} />
          </g>
          {el.label && <Label x={el.cx} y={el.cy} text={el.label} mono={el.mono} size={el.size} color={text} maxW={el.r * 2 - 6} maxH={el.r * 1.5} />}
        </>
      )
    case 'arc': {
      const r0 = el.r0 ?? 0
      const d = arcPath(el.cx, el.cy, el.r, r0, el.start, el.end)
      const [lx, ly] = arcLabelPoint(el.cx, el.cy, el.r, r0, el.start, el.end)
      return (
        <>
          <g className="nm-block" data-tone={t}>
            <path className="nm-face" d={d} fillRule="evenodd" strokeDasharray={dashed ? '6 5' : undefined} />
          </g>
          {el.label && <Label x={lx} y={ly} text={el.label} mono={el.mono} size={el.size} color={text} />}
        </>
      )
    }
    case 'gate': {
      const g = gateShape(el.kind, el.x, el.y, el.w, el.h, el.inputs, el.bubbles)
      const bubbles = [...(g.outBubble ? [g.outBubble] : []), ...g.inBubbles]
      const single = el.kind === 'not' || el.kind === 'buf'
      return (
        <>
          <g className="nm-block" data-tone={t}>
            <path className="nm-face" d={g.body} strokeLinejoin="round" />
            {g.extra && <path className="nm-gate-back" d={g.extra} />}
            {bubbles.map((b, i) => (
              <circle key={i} className="nm-face" cx={b.cx} cy={b.cy} r={b.r} />
            ))}
          </g>
          {el.label && <Label x={el.x + (single ? el.w * 0.32 : el.w * 0.42)} y={el.y + el.h / 2} text={el.label} mono={el.mono} size={el.size ?? Math.min(13, el.h * 0.3)} color={text} weight="bold" />}
        </>
      )
    }
    case 'icon': {
      const Picture = VIZ_ICON[el.icon]
      const s = el.r * (el.bare ? 1.7 : 1.15)
      return (
        <>
          {!el.bare && <Face x={el.cx - el.r} y={el.cy - el.r} w={el.r * 2} h={el.r * 2} t={t} rx={el.r * 0.42} dashed={dashed} />}
          <Picture x={el.cx - s / 2} y={el.cy - s / 2} width={s} height={s} strokeWidth={1.6} color={text} />
          {el.label && <Label x={el.cx} y={el.cy + el.r + (el.size ?? 13) * 0.95} text={el.label} mono={el.mono} size={el.size ?? 13} color={el.tone === 'muted' ? 'var(--color-text-secondary)' : TEXT} />}
        </>
      )
    }
    case 'text':
      return <FreeText el={el} color={el.tone && el.tone !== 'ink' ? stroke : TEXT} />
    case 'arrow': {
      const g = arrowGeometry(el, byId)
      const ctrl = /Q/.test(g.d) ? (g.d.match(/Q([-\d.e]+) ([-\d.e]+)/)!.slice(1).map(Number) as [number, number]) : null
      const mode = el.head ?? 'end'
      const endFrom = ctrl ?? g.p1
      const startFrom = ctrl ?? g.p2
      const e = mode === 'end' || mode === 'both' ? back(g.p2, endFrom, HEAD_LEN - 1) : g.p2
      const s0 = mode === 'both' ? back(g.p1, startFrom, HEAD_LEN - 1) : g.p1
      const d = ctrl ? `M${s0[0]} ${s0[1]} Q${ctrl[0]} ${ctrl[1]} ${e[0]} ${e[1]}` : `M${s0[0]} ${s0[1]} L${e[0]} ${e[1]}`
      const heads: { tip: [number, number]; a: number }[] = []
      if (mode === 'end' || mode === 'both') heads.push({ tip: g.p2, a: Math.atan2(g.p2[1] - endFrom[1], g.p2[0] - endFrom[0]) })
      if (mode === 'both') heads.push({ tip: g.p1, a: Math.atan2(g.p1[1] - startFrom[1], g.p1[0] - startFrom[0]) })
      return (
        <>
          <Wire d={d} heads={heads} t={wt} dashed={dashed} />
          {el.label && <Label x={g.label[0]} y={g.label[1]} text={el.label} size={13} anchor={g.labelAnchor} color={wt === 'base' ? 'var(--color-text-secondary)' : stroke} />}
        </>
      )
    }
    case 'line': {
      const pts = el.points
      return (
        <>
          <g className="nm-line" data-tone={wt}>
            <polyline className="nm-line-path" points={pts.map((q) => q.join(',')).join(' ')} strokeDasharray={dashed ? '6 5' : undefined} strokeLinejoin="round" />
          </g>
          {el.label && <Label x={pts[pts.length - 1]![0]} y={pts[pts.length - 1]![1] - 12} text={el.label} size={13} color={wt === 'base' ? 'var(--color-text-secondary)' : stroke} />}
        </>
      )
    }
    case 'table': {
      const hi = new Set((el.highlight ?? []).map(([r, c]) => `${r},${c}`))
      const g = Math.min(3, el.cellW * 0.06, el.cellH * 0.08)
      return (
        <>
          {el.rows.map((row, r) =>
            row.map((cell, c) => {
              const x = el.x + colLeft(el, c)
              const cw = el.colW?.[c] ?? el.cellW
              const y = el.y + r * el.cellH
              const head = el.header && r === 0
              const on = hi.has(`${r},${c}`)
              return (
                <g key={`${r}-${c}`}>
                  {/* Solid tiles with a small gap; the header row is words only. */}
                  {!head && <Face x={x + g / 2} y={y + g / 2} w={cw - g} h={el.cellH - g} t={on ? 'active' : t} rx={6} />}
                  <Label x={x + cw / 2} y={y + el.cellH / 2} text={cell} mono={el.mono} size={14} color={head ? 'var(--color-text-secondary)' : on ? onFace('active', TEXT) : text} weight={head ? 'bold' : 'normal'} maxW={cw - 10} maxH={el.cellH - 4} />
                </g>
              )
            }),
          )}
        </>
      )
    }
    case 'grid': {
      const hi = new Set((el.highlight ?? []).map(([r, c]) => `${r},${c}`))
      const g = Math.min(3, el.cell * 0.07)
      const cells: ReactNode[] = []
      for (let r = 0; r < el.rows; r++)
        for (let c = 0; c < el.cols; c++) {
          const x = el.x + c * el.cell
          const y = el.y + r * el.cell
          const v = el.values?.[r]?.[c]
          cells.push(
            <g key={`${r}-${c}`}>
              <Face x={x + g / 2} y={y + g / 2} w={el.cell - g} h={el.cell - g} t={hi.has(`${r},${c}`) ? 'active' : t} rx={6} />
              {v !== undefined && <Label x={x + el.cell / 2} y={y + el.cell / 2} text={String(v)} mono={el.mono} size={Math.min(16, el.cell * 0.45)} color={hi.has(`${r},${c}`) ? onFace('active', TEXT) : text} />}
            </g>,
          )
        }
      return <>{cells}</>
    }
    case 'loop': {
      const target = byId.get(el.on)
      const tb = target ? bounds(target, byId) : null
      if (!tb || !('r' in tb)) return null
      const size = el.size ?? 0.9 * tb.r
      const g = loopGeom(tb.cx, tb.cy, tb.r, el.angle ?? 0, size, el.head ?? 'none')
      const labelSize = Math.max(11, Math.min(15, size * 0.62))
      const heads = g.head ? [{ tip: g.head[1] as [number, number], a: Math.atan2(g.head[1][1] - (g.head[0][1] + g.head[2][1]) / 2, g.head[1][0] - (g.head[0][0] + g.head[2][0]) / 2) }] : []
      return (
        <>
          <Wire d={g.d} heads={heads} t={wt} dashed={dashed} />
          {el.label && <Label x={g.anchor[0]} y={g.anchor[1]} text={el.label} mono={el.mono} size={labelSize} color={wt === 'base' ? TEXT : stroke} />}
        </>
      )
    }
    case 'gantt': {
      const span = el.t1 - el.t0 || 1
      const X = (tm: number) => el.x + ((tm - el.t0) / span) * el.w
      const base = el.y + el.h
      const fs = el.size ?? 13
      // Time labels that would run into each other are left out (the last one always stays).
      const tickW = (tm: number) => fmtTime(tm).length * 0.62 * Math.max(fs - 1, minFs) + 4
      const ticks: number[] = []
      for (const tm of ganttTicks(el)) {
        while (ticks.length && X(tm) - X(ticks[ticks.length - 1]!) < (tickW(tm) + tickW(ticks[ticks.length - 1]!)) / 2) {
          if (tm !== el.t1 || ticks.length === 1) break
          ticks.pop()
        }
        const last = ticks[ticks.length - 1]
        if (last === undefined || X(tm) - X(last) >= (tickW(tm) + tickW(last)) / 2) ticks.push(tm)
      }
      return (
        <>
          {el.label && <Label x={el.x} y={el.y - 14} text={el.label} size={13} color="var(--color-text-secondary)" anchor="start" />}
          <rect className="nm-tray" x={el.x - 3} y={el.y - 3} width={el.w + 6} height={el.h + 6} rx={9} />
          {el.bars.map((b) => {
            const x0 = X(b.from)
            const bw = Math.max(0, X(b.to) - x0)
            // Idle time is a quiet dashed gap, not a bar.
            const idle = b.label === 'idle'
            const bt = idle ? 'muted' : b.tone ? MT[b.tone] : b.fill && b.fill !== 'none' ? MT[b.fill] : 'active'
            return (
              <g key={`${b.from}:${b.label}`} className="nxv-grow-x">
                <Face x={x0 + 1} y={el.y} w={Math.max(0, bw - 2)} h={el.h} t={bt} rx={7} dashed={idle} />
                {bw >= (idle ? 36 : 18) && <Label x={x0 + bw / 2} y={el.y + el.h / 2} text={b.label} mono size={Math.min(fs + 1, Math.max(10, (bw / Math.max(2, b.label.length)) * 1.4))} color={idle ? 'var(--color-text-muted)' : onFace(bt, TEXT)} weight={idle ? 'normal' : 'bold'} maxW={bw - 6} maxH={el.h - 4} />}
              </g>
            )
          })}
          {ticks.map((tm) => (
            <g key={`t${tm}`}>
              <line x1={X(tm)} y1={base + 3} x2={X(tm)} y2={base + 7} stroke="var(--color-text-muted)" strokeWidth={1.2} />
              <Label x={X(tm)} y={base + 17} text={fmtTime(tm)} mono size={fs - 1} color="var(--color-text-secondary)" />
            </g>
          ))}
          {el.cursor !== undefined && el.cursor >= el.t0 && el.cursor <= el.t1 && (
            <g>
              <line x1={X(el.cursor)} y1={el.y - 4} x2={X(el.cursor)} y2={base + 7} stroke={TONE.accent} strokeWidth={2} strokeLinecap="round" />
              <polygon points={`${X(el.cursor) - 5},${el.y - 9} ${X(el.cursor) + 5},${el.y - 9} ${X(el.cursor)},${el.y - 2}`} fill={TONE.accent} />
            </g>
          )}
        </>
      )
    }
    case 'queue':
    case 'stack': {
      const isQ = el.type === 'queue'
      const cap = el.cap ?? Math.max(el.items.length, 4)
      const cw = isQ ? el.cell : el.w
      const ch = isQ ? el.cell : el.cellH
      const hi = new Set(el.highlight ?? [])
      const pos = (i: number): [number, number] => (isQ ? [el.x + i * cw, el.y] : [el.x, el.y + (cap - 1 - i) * ch])
      const fsz = el.mono ? Math.min(15, ch * 0.42) : Math.min(15, ch * 0.45)
      // "front" goes under the first slot, else to its left, else a quiet bar: never over another label.
      let frontSpot: 'below' | 'left' | 'bar' = 'below'
      if (isQ) {
        const others = [...byId.values()].filter((o) => o.id !== el.id && o.type !== 'arrow' && o.type !== 'loop').map(footprint).filter((b): b is Box => !!b)
        const free = (z: Box) => !others.some((b) => overlaps(z, b))
        if (!free({ x: el.x + cw / 2 - 18, y: el.y + ch + 5, w: 36, h: 17 })) frontSpot = el.x >= 44 && free({ x: el.x - 44, y: el.y + ch / 2 - 8, w: 40, h: 16 }) ? 'left' : 'bar'
      }
      const [tx, ty] = isQ ? [el.x, el.y] : [el.x, el.y]
      return (
        <>
          {/* The tray the items sit in (a stack is open at the top). */}
          <rect className="nm-tray" x={tx - 3} y={ty - 3} width={(isQ ? cap * cw : cw) + 6} height={(isQ ? ch : cap * ch) + 6} rx={10} />
          {el.label && (isQ ? <Label x={el.x} y={el.y - 14} text={el.label} size={13} color="var(--color-text-secondary)" anchor="start" /> : <Label x={el.x + el.w / 2} y={el.y + cap * ch + 16} text={el.label} size={13} color="var(--color-text-secondary)" />)}
          {el.items.map((it, i) => {
            const [ix, iy] = pos(i)
            const on = hi.has(i)
            return (
              <g key={it} className="nxv-move" style={{ transform: `translate(${ix}px, ${iy}px)` }}>
                <g className={isQ ? 'nxv-enter-q' : 'nxv-enter-s'}>
                  <Face x={2} y={2} w={cw - 4} h={ch - 4} t={on ? 'active' : t} rx={7} />
                  <Label x={cw / 2} y={ch / 2} text={it} mono={el.mono} size={fsz} color={onFace(on ? 'active' : t, TEXT)} weight={on ? 'bold' : 'normal'} />
                </g>
              </g>
            )
          })}
          {el.items.length > 0 &&
            (isQ ? (
              frontSpot === 'below' ? (
                <Label x={el.x + cw / 2} y={el.y + ch + 14} text="front" size={13} color="var(--color-text-muted)" />
              ) : frontSpot === 'left' ? (
                <Label x={el.x - 6} y={el.y + ch / 2} text="front" size={13} color="var(--color-text-muted)" anchor="end" />
              ) : (
                <rect x={el.x - 4} y={el.y + 6} width={2.5} height={ch - 12} rx={1.25} fill="var(--color-text-muted)" />
              )
            ) : (
              <g className="nxv-move" style={{ transform: `translate(${el.x + el.w + 8}px, ${el.y + (cap - el.items.length) * ch + ch / 2}px)` }}>
                <text x={0} y={0} dominantBaseline="central" className="nxv-hand" style={fz(12)} fill="var(--color-text-muted)">
                  ← top
                </text>
              </g>
            ))}
        </>
      )
    }
    case 'code':
      return <CodeBlock el={el} stroke={stroke} />
    case 'chart': {
      const n = el.bars.length
      const max = el.max !== undefined && el.max > 0 ? el.max : Math.max(1e-9, ...el.bars.map((b) => b.value))
      const top = el.label ? 40 : 22
      const plotH = Math.max(0, el.h - top - 34)
      const slot = el.w / Math.max(1, n)
      const bw = Math.min(64, slot * 0.6)
      const base = el.y + top + plotH
      return (
        <>
          {el.label && <Label x={el.x} y={el.y + 6} text={el.label} size={13} color="var(--color-text-secondary)" anchor="start" />}
          <line x1={el.x} y1={base} x2={el.x + el.w} y2={base} stroke="var(--color-text-muted)" strokeWidth={1.2} />
          {el.bars.map((b, i) => {
            const cx = el.x + slot * i + slot / 2
            const frac = Math.max(0, Math.min(1, b.value / max))
            const bt = b.tone ? MT[b.tone] : el.fill && el.fill !== 'none' ? MT[el.fill] : 'active'
            const vText = `${fmtTime(b.value)}${el.unit ?? ''}`
            return (
              <g key={b.label}>
                <g className="nxv-bar" style={{ transform: `scaleY(${frac})` }}>
                  <Face x={cx - bw / 2} y={base - plotH} w={bw} h={plotH} t={bt} rx={6} />
                </g>
                <g className="nxv-move" style={{ transform: `translate(${cx}px, ${base - plotH * frac - 10}px)` }}>
                  <text x={0} y={0} textAnchor="middle" className="nxv-mono" style={fz(13)} fontWeight={700} fill={TEXT}>
                    {vText}
                  </text>
                </g>
                <Label x={cx} y={base + 17} text={b.label} size={13} color="var(--color-text-secondary)" />
              </g>
            )
          })}
        </>
      )
    }
    case 'bits': {
      const c = el.cell ?? 40
      const hi = new Set(el.highlight ?? [])
      const g = Math.min(4, c * 0.08)
      return (
        <>
          {[...el.bits].map((bit, i) => {
            const x = el.x + i * c
            const on = hi.has(i)
            return (
              <g key={i} className="nxv-cell">
                <Face x={x + g / 2} y={el.y + g / 2} w={c - g} h={c - g} t={on ? 'active' : t} rx={7} />
                <Label x={x + c / 2} y={el.y + c / 2} text={bit} mono size={c * 0.42} color={onFace(on ? 'active' : t, TEXT)} weight={on ? 'bold' : 'normal'} />
                {el.labels?.[i] && <Label x={x + c / 2} y={el.y - 14} text={el.labels[i]!} size={14} color="var(--color-text-secondary)" />}
                {el.below?.[i] && <Label x={x + c / 2} y={el.y + c + 16} text={el.below[i]!} mono size={14} color={on ? TONE.accent : 'var(--color-text-secondary)'} weight={on ? 'bold' : 'normal'} />}
              </g>
            )
          })}
        </>
      )
    }
  }
})

/*
  Fit to the drawing: scenes are laid out on a fixed canvas, and many use only
  part of it, which left small text in a large empty box. Every frame of the
  scene is measured once (hidden), and the view is the box round everything
  any frame draws, so the drawing fills the figure and never jumps between
  steps. It zooms in at most so far (MIN_SHARE of the canvas), so a small
  drawing doesn't become huge. Measured once per scene and canvas.
*/
const MIN_SHARE = 0.6
const PAD = 14
const fitted = new WeakMap<VizSpec, Map<VizLayout, string>>()

function fitBox(b: DOMRect, width: number, height: number): string {
  let w = Math.max(b.width + PAD * 2, width * MIN_SHARE)
  let h = Math.max(b.height + PAD * 2, height * MIN_SHARE * 0.5)
  // Never wider or taller than needed to show everything, never smaller than the minimum share.
  w = Math.min(w, Math.max(width, b.width + PAD * 2))
  h = Math.min(h, Math.max(height, b.height + PAD * 2))
  const x = b.x + b.width / 2 - w / 2
  const y = b.y + b.height / 2 - h / 2
  return `${Math.round(x)} ${Math.round(y)} ${Math.round(w)} ${Math.round(h)}`
}

export function VizScene({
  spec,
  layout = 'wide',
  frame,
  frames,
  titleId,
  descId,
  readableText = true,
}: {
  spec: VizSpec
  layout?: VizLayout
  frame: VizFrame
  /** Every frame of the scene, to fit the view to the drawing (VizPlayer passes them). */
  frames?: VizFrame[]
  titleId: string
  descId: string
  /** Keep text at least VIZ_MIN_TEXT_PX on screen (off for thumbnails, which are small on purpose). */
  readableText?: boolean
}) {
  const byId = useMemo(() => new Map(frame.elements.map((e) => [e.id, e])), [frame.elements])
  const changed = useMemo(() => new Set(frame.changed), [frame.changed])
  const { width, height } = canvasSize(spec, layout)
  const known = fitted.get(spec)?.get(layout) ?? null
  const [box, setBox] = useState<string | null>(known)
  const measure = useRef<SVGGElement>(null)
  const measuring = !!frames?.length && !box
  const view = box ?? `0 0 ${width} ${height}`
  // The text floor in canvas units for the size this figure is drawn at (fz above).
  const svgRef = useRef<SVGSVGElement>(null)
  const [minFs, setMinFs] = useState(0)
  const [vx, , vw] = view.split(/\s+/).map(Number)
  const fitValue = useMemo(() => ({ minFs, width, narrow: layout === 'narrow', vx: vx ?? 0, vw: vw ?? 0 }), [minFs, width, layout, vx, vw])
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg || !readableText) return
    const [, , vw, vh] = view.split(/\s+/).map(Number)
    const update = (r: { width: number; height: number }) => {
      if (!(r.width > 0) || !(vw > 0)) return
      // preserveAspectRatio "meet": the smaller of the two scales is the one drawn.
      const scale = Math.min(r.width / vw, r.height > 0 && vh > 0 ? r.height / vh : Infinity)
      setMinFs(Math.round((VIZ_MIN_TEXT_PX / scale) * 100) / 100)
    }
    // The observer reports the drawn size before the first paint, without forcing
    // a layout of the whole page as each figure scrolls into view.
    if (typeof ResizeObserver === 'undefined') return update(svg.getBoundingClientRect())
    const ro = new ResizeObserver(([e]) => e && update(e.contentRect))
    ro.observe(svg)
    return () => ro.disconnect()
  }, [view, readableText])
  // Measure on the second pass: labels wrap in their own layout effect, so
  // their lines are drawn only after the first (both passes come before paint).
  const [pass, setPass] = useState(0)
  useLayoutEffect(() => {
    if (!measuring || !measure.current) return
    if (pass === 0) return setPass(1)
    try {
      const b = measure.current.getBBox()
      if (b.width > 0 && b.height > 0) {
        const v = fitBox(b, width, height)
        if (!fitted.has(spec)) fitted.set(spec, new Map())
        fitted.get(spec)!.set(layout, v)
        setBox(v)
      }
    } catch {
      /* not drawn (hidden tab, print): the canvas is used */
    }
  }, [measuring, spec, layout, width, height, pass])
  // A line of free text that wraps on a small screen grows into the line below
  // it: text under a wrapped line moves down just enough to clear it (the view
  // then grows taller to fit, below).
  const [push, setPush] = useState<Record<string, number>>({})
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg || measuring) return
    try {
      const items = [...svg.querySelectorAll<SVGGElement>('g.nxv-el[data-free]')]
        .map((g) => {
          const t = g.firstElementChild?.tagName === 'text' ? (g.firstElementChild as SVGTextElement) : null
          const b = g.getBBox()
          return { id: g.dataset.id!, x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height, lines: t ? t.querySelectorAll('tspan').length : 0 }
        })
        .filter((it) => it.x1 > it.x0 && it.y1 > it.y0)
        .sort((a, b) => a.y0 - b.y0)
      const next: Record<string, number> = {}
      const placed: { x0: number; x1: number; y1: number; wrapped: boolean }[] = []
      for (const it of items) {
        let dy = 0
        for (const p of placed) {
          if (!p.wrapped || p.x1 <= it.x0 + 2 || it.x1 <= p.x0 + 2) continue
          if (p.y1 > it.y0 + dy + 1) dy = p.y1 + 2 - it.y0
        }
        if (dy > 0.5) next[it.id] = Math.round(dy)
        placed.push({ x0: it.x0, x1: it.x1, y1: it.y1 + dy, wrapped: it.lines > 1 || dy > 0 })
      }
      setPush((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    } catch {
      /* not drawn */
    }
  }, [frame, minFs, box, measuring])

  // Text grows to the readable floor on small screens and may wrap onto more
  // lines than were measured: if the drawing now runs above or below the view,
  // make it taller (never shrink, so nothing jumps between steps). Only the
  // height changes: the width sets the scale, and so the text floor, so
  // widening would grow the text again and again.
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!box || measuring || !svg || !readableText) return
    try {
      const b = svg.getBBox()
      const [vx, vy, vw, vh] = box.split(/\s+/).map(Number)
      const y0 = Math.max(vy - vh * 0.5, Math.min(vy, b.y - PAD / 2))
      const y1 = Math.min(vy + vh * 1.5, Math.max(vy + vh, b.y + b.height + PAD / 2))
      if (y0 < vy - 1 || y1 > vy + vh + 1) {
        const v = `${vx} ${Math.round(y0)} ${vw} ${Math.round(y1 - y0)}`
        fitted.get(spec)?.set(layout, v)
        setBox(v)
      }
    } catch {
      /* not drawn */
    }
  }, [box, measuring, minFs, frame, spec, layout, readableText, push])
  return (
    <svg ref={svgRef} viewBox={view} style={{ '--nxv-min': `${minFs}px` } as CSSProperties} className="nxv-svg nm" role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{spec.title}</title>
      <desc id={descId}>{frame.caption}</desc>
      <FitCtx.Provider value={fitValue}>
      {measuring && (
        <g ref={measure} visibility="hidden" aria-hidden="true">
          {frames!.map((f, k) => {
            const all = new Map(f.elements.map((e) => [e.id, e]))
            return f.elements.filter((el) => !offCanvas(el, width, height)).map((el) => <Element key={`${k}-${el.id}`} el={el} byId={el.type === 'arrow' || el.type === 'loop' || el.type === 'queue' || (el.type === 'box' && !el.label) ? all : NO_ELEMENTS} />)
          })}
        </g>
      )}
      {frame.elements.filter((el) => !offCanvas(el, width, height)).map((el) => (
        <g
          key={el.id}
          className="nxv-el"
          data-id={el.id}
          data-free={el.type === 'text' || el.type === 'gantt' || el.type === 'chart' || el.type === 'table' || undefined}
          data-changed={changed.has(el.id) || undefined}
          style={{ opacity: shownOpacity(el, byId), transform: push[el.id] ? `translateY(${push[el.id]}px)` : undefined }}
          aria-hidden="true"
        >
          <Element el={el} byId={el.type === 'arrow' || el.type === 'loop' || el.type === 'queue' || (el.type === 'box' && !el.label) ? byId : NO_ELEMENTS} />
        </g>
      ))}
      </FitCtx.Provider>
    </svg>
  )
}
