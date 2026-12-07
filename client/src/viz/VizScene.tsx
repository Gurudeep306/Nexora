/*
  SVG renderer for one frame of a scene. Geometry comes from the spec in
  viewBox units; colours are theme roles (tone / fill → CSS variables), so a
  scene follows the palette, dark mode and print. Text and numbers are
  always crisp SVG text; only outlines are sketched (when a rough.js
  generator is passed in).
*/
import { createContext, memo, useContext, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { VizArrow, VizCode, VizElement, VizGantt, VizLayout, VizSpec, VizTone } from './schema'
import { canvasSize, type VizFrame } from './frames'
import { strokePaths, type Sketcher } from './sketch'
import { arcLabelPoint, arcPath, gateShape, loopGeom } from './geometry'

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
const HIGHLIGHT_WASH = 'color-mix(in oklab, var(--viz-subject, var(--color-accent-brand)) 20%, transparent)'
/* The calm, solid look for clean lines (owner, 2026-12): plain (ink) shapes are
   softly filled tiles with a faint edge, never bright outlines; coloured shapes
   keep their colour, which is what marks what changed. */
const EDGE = 'color-mix(in oklab, var(--color-text-primary) 24%, transparent)'
const TILE = 'color-mix(in oklab, var(--color-text-primary) 6%, transparent)'
const EDGE_QUIET = 'color-mix(in oklab, var(--color-text-primary) 15%, transparent)'
const TILE_QUIET = 'color-mix(in oklab, var(--color-text-primary) 4%, transparent)'
const RULE = 'color-mix(in oklab, var(--color-text-primary) 14%, transparent)'
const LINE = 'color-mix(in oklab, var(--color-text-primary) 62%, transparent)'
const LINE_QUIET = 'color-mix(in oklab, var(--color-text-primary) 38%, transparent)'
const TEXT = 'var(--color-text-primary)'

interface Box {
  x: number
  y: number
  w: number
  h: number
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
    case 'circle':
    case 'node':
      return { cx: el.cx, cy: el.cy, r: el.r }
    case 'bits': {
      const c = el.cell ?? 40
      return { x: el.x, y: el.y, w: c * el.bits.length, h: c }
    }
    case 'table':
      return { x: el.x, y: el.y, w: el.cellW * Math.max(...el.rows.map((r) => r.length)), h: el.cellH * el.rows.length }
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

/** A filled dart from an open head's three points [wing, tip, wing]: a notch sits 35% back from the tip. */
function dart(h: [number, number][]): string {
  const [a, t, b] = h as [[number, number], [number, number], [number, number]]
  const mx = (a[0] + b[0]) / 2
  const my = (a[1] + b[1]) / 2
  const nx = t[0] + (mx - t[0]) * 0.65
  const ny = t[1] + (my - t[1]) * 0.65
  return `M${t[0]} ${t[1]} L${a[0]} ${a[1]} L${nx} ${ny} L${b[0]} ${b[1]} Z`
}

function Stroke({ paths, fallback, stroke, dashed }: { paths: string[] | null; fallback: ReactNode; stroke: string; dashed?: boolean }) {
  if (!paths) return <>{fallback}</>
  return (
    <>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinecap="round" strokeDasharray={dashed ? '6 5' : undefined} />
      ))}
    </>
  )
}

/*
  Labels that fit (phones, 2026-12): text is never drawn below the readable
  floor (--nxv-min), so on a narrow screen a label written small grows and
  could spill out of its box, its circle or the drawing. A label given room
  (maxW, in canvas units) measures itself at the size it is really shown and,
  when too wide, wraps at word breaks (up to three lines) instead.
*/
const FitCtx = createContext<{ minFs: number; width: number; narrow: boolean }>({ minFs: 0, width: 0, narrow: false })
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

function Label({ x, y, text, mono, size = 15, color, weight, anchor = 'middle', maxW, maxH, down }: { x: number; y: number; text: string; mono?: boolean; size?: number; color: string; weight?: 'bold' | 'normal'; anchor?: 'start' | 'middle' | 'end'; maxW?: number; maxH?: number; down?: boolean }) {
  const { minFs } = useContext(FitCtx)
  const ref = useRef<SVGTextElement>(null)
  const [wrapped, setWrapped] = useState<string | null>(null)
  useLayoutEffect(() => {
    const t = ref.current
    if (!t || !maxW || maxW <= 0 || text.includes('\n')) return setWrapped(null)
    setWrapped(wrapLines(t, text, Math.max(size, minFs), weight === 'bold', maxW, maxH))
  }, [text, maxW, maxH, minFs, size, mono, weight])
  const shown = wrapped ?? text
  return (
    <text
      ref={ref}
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline="central"
      className={mono ? 'nxv-mono' : 'nxv-hand'}
      style={fz(size)}
      fontWeight={weight === 'bold' ? 700 : undefined}
      fill={color}
    >
      {shown.includes('\n')
        ? // A label written on two (or more) lines: stacked, the block centred where one line would sit
          // (inside a shape); free text that wrapped keeps its first line in place and grows down.
          shown.split('\n').map((line, i, all) => (
            <tspan key={i} x={x} dy={i === 0 ? (down && wrapped ? '0' : `${-(all.length - 1) * 0.6}em`) : '1.2em'}>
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
  // Free text wraps at word breaks when it would run past the canvas edge (on a
  // phone that is often; on a wide screen only a long line does).
  const { width } = useContext(FitCtx)
  const a = el.anchor ?? 'start'
  const room = !width ? undefined : a === 'start' ? width - el.x - 6 : a === 'end' ? el.x - 6 : 2 * Math.min(el.x, width - el.x) - 12
  return <Label x={el.x} y={el.y} text={el.text} mono={el.mono} size={el.size ?? 15} color={color} weight={el.weight === 'bold' ? 'bold' : 'normal'} anchor={a} maxW={room} down />
}

const Element = memo(function Element({ el, byId, sketch }: { el: VizElement; byId: Map<string, VizElement>; sketch: Sketcher | null }) {
  const fit = useContext(FitCtx)
  const stroke = tone(el.tone)
  const fill = wash(el.fill, el.emphasis === 'strong')
  const muted = el.tone === 'muted'
  // Muted ("not yet", "inactive") shapes get the same calm tile, only quieter.
  const ink = !el.tone || el.tone === 'ink' || muted
  const clean = !sketch
  // Clean lines: ink shapes become filled tiles with a faint edge; their text stays full ink.
  // Coloured shapes with no fill of their own get a soft wash of their colour and a
  // calmer edge, so every shape in every lesson is the same kind of filled tile
  // (bright outlines only where a scene asks for a dashed, "not yet" shape).
  const soft = clean && !ink && fill === 'none' && !el.dashed
  const edge = clean && ink ? (muted ? EDGE_QUIET : EDGE) : soft ? `color-mix(in oklab, ${stroke} 70%, transparent)` : stroke
  const tile = clean && ink && fill === 'none' ? (muted ? TILE_QUIET : TILE) : soft ? wash(el.tone) : fill
  const text = muted ? 'var(--color-text-secondary)' : ink ? TEXT : stroke
  const dashed = el.dashed
  const sk = (kind: Parameters<typeof strokePaths>[1], args: Parameters<typeof strokePaths>[2], key = el.id) =>
    sketch ? strokePaths(sketch, kind, args, key) : null
  const dash = dashed ? '6 5' : undefined

  switch (el.type) {
    case 'box':
      return (
        <>
          <rect x={el.x} y={el.y} width={el.w} height={el.h} rx={clean ? 8 : 6} fill={tile} stroke={sketch ? 'none' : edge} strokeWidth={clean && ink ? 1.2 : 1.6} strokeDasharray={dash} />
          <Stroke paths={sk('rect', [el.x, el.y, el.w, el.h])} fallback={null} stroke={stroke} dashed={dashed} />
          {el.label && <Label x={el.x + el.w / 2} y={el.y + el.h / 2} text={el.label} mono={el.mono} size={el.size} color={text} maxW={el.w - 12} maxH={el.h - 6} />}
        </>
      )
    case 'circle':
    case 'node':
      return (
        <>
          <circle cx={el.cx} cy={el.cy} r={el.r} fill={tile} stroke={sketch ? 'none' : edge} strokeWidth={clean && ink ? 1.2 : 1.6} strokeDasharray={dash} />
          <Stroke paths={sk('circle', [el.cx, el.cy, el.r])} fallback={null} stroke={stroke} dashed={dashed} />
          {el.label && <Label x={el.cx} y={el.cy} text={el.label} mono={el.mono} size={el.size} color={text} maxW={el.r * 2 - 6} maxH={el.r * 1.5} />}
        </>
      )
    case 'arc': {
      const r0 = el.r0 ?? 0
      const d = arcPath(el.cx, el.cy, el.r, r0, el.start, el.end)
      const [lx, ly] = arcLabelPoint(el.cx, el.cy, el.r, r0, el.start, el.end)
      return (
        <>
          <path d={d} fill={fill} fillRule="evenodd" stroke={sketch ? 'none' : stroke} strokeWidth={1.6} strokeDasharray={dash} strokeLinejoin="round" />
          <Stroke paths={sk('path', d)} fallback={null} stroke={stroke} dashed={dashed} />
          {el.label && <Label x={lx} y={ly} text={el.label} mono={el.mono} size={el.size} color={stroke} />}
        </>
      )
    }
    case 'gate': {
      const g = gateShape(el.kind, el.x, el.y, el.w, el.h, el.inputs, el.bubbles)
      const bubbles = [...(g.outBubble ? [g.outBubble] : []), ...g.inBubbles]
      const single = el.kind === 'not' || el.kind === 'buf'
      return (
        <>
          <path d={g.body} fill={fill} stroke={sketch ? 'none' : stroke} strokeWidth={1.8} strokeDasharray={dash} strokeLinejoin="round" />
          <Stroke paths={sk('path', g.body)} fallback={null} stroke={stroke} dashed={dashed} />
          {g.extra && <Stroke paths={sk('path', g.extra, `${el.id}-x`)} fallback={<path d={g.extra} fill="none" stroke={stroke} strokeWidth={1.8} />} stroke={stroke} />}
          {bubbles.map((b, i) => (
            <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill="var(--color-bg-surface)" stroke={stroke} strokeWidth={1.6} />
          ))}
          {el.label && (
            <Label
              x={el.x + (single ? el.w * 0.32 : el.w * 0.42)}
              y={el.y + el.h / 2}
              text={el.label}
              mono={el.mono}
              size={el.size ?? Math.min(13, el.h * 0.3)}
              color={stroke}
              weight="bold"
            />
          )}
        </>
      )
    }
    case 'text':
      return <FreeText el={el} color={stroke} />
    case 'arrow': {
      const g = arrowGeometry(el, byId)
      return (
        <>
          <Stroke paths={sk('path', g.d)} fallback={<path d={g.d} fill="none" stroke={ink ? (muted ? LINE_QUIET : LINE) : stroke} strokeWidth={1.6} strokeDasharray={dash} strokeLinecap="round" />} stroke={stroke} dashed={dashed} />
          {g.heads.map((h, i) => (
            <Stroke
              key={i}
              paths={sk('poly', h, `${el.id}-h${i}`)}
              // A solid dart: the two wings meet a notch a little behind the tip.
              fallback={<path d={dart(h)} fill={ink ? (muted ? LINE_QUIET : LINE) : stroke} stroke="none" />}
              stroke={stroke}
            />
          ))}
          {el.label && <Label x={g.label[0]} y={g.label[1]} text={el.label} size={13} anchor={g.labelAnchor} color={ink ? 'var(--color-text-secondary)' : stroke} />}
        </>
      )
    }
    case 'line': {
      const pts = el.points
      return (
        <>
          <Stroke
            paths={sk('poly', pts)}
            fallback={<polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={stroke} strokeWidth={1.6} strokeDasharray={dash} strokeLinejoin="round" />}
            stroke={stroke}
            dashed={dashed}
          />
          {el.label && <Label x={pts[pts.length - 1]![0]} y={pts[pts.length - 1]![1] - 12} text={el.label} size={13} color={stroke} />}
        </>
      )
    }
    case 'table': {
      const hi = new Set((el.highlight ?? []).map(([r, c]) => `${r},${c}`))
      return (
        <>
          {el.rows.map((row, r) =>
            row.map((cell, c) => {
              const x = el.x + c * el.cellW
              const y = el.y + r * el.cellH
              const head = el.header && r === 0
              return (
                <g key={`${r}-${c}`}>
                  {/* Clean lines: no cell boxes, a soft header band and a thin rule under each row. */}
                  <rect x={x} y={y} width={el.cellW} height={el.cellH} fill={hi.has(`${r},${c}`) ? HIGHLIGHT_WASH : head ? (clean ? TILE : 'color-mix(in oklab, var(--color-text-primary) 6%, transparent)') : fill} stroke={sketch || (clean && ink) ? 'none' : stroke} strokeWidth={1.2} />
                  {clean && ink && c === 0 && r < el.rows.length - 1 && <line x1={el.x} x2={el.x + el.cellW * row.length} y1={y + el.cellH} y2={y + el.cellH} stroke={RULE} strokeWidth={1} />}
                  <Stroke paths={sk('rect', [x, y, el.cellW, el.cellH], `${el.id}-${r}-${c}`)} fallback={null} stroke={stroke} />
                  <Label x={x + el.cellW / 2} y={y + el.cellH / 2} text={cell} mono={el.mono} size={14} color={head && clean ? 'var(--color-text-secondary)' : text} weight={head ? 'bold' : 'normal'} />
                </g>
              )
            }),
          )}
        </>
      )
    }
    case 'grid': {
      const hi = new Set((el.highlight ?? []).map(([r, c]) => `${r},${c}`))
      const cells: ReactNode[] = []
      for (let r = 0; r < el.rows; r++)
        for (let c = 0; c < el.cols; c++) {
          const x = el.x + c * el.cell
          const y = el.y + r * el.cell
          const v = el.values?.[r]?.[c]
          cells.push(
            <g key={`${r}-${c}`}>
              <rect x={x} y={y} width={el.cell} height={el.cell} fill={hi.has(`${r},${c}`) ? HIGHLIGHT_WASH : tile} stroke={sketch ? 'none' : edge} strokeWidth={1.2} />
              <Stroke paths={sk('rect', [x, y, el.cell, el.cell], `${el.id}-${r}-${c}`)} fallback={null} stroke={stroke} />
              {v !== undefined && <Label x={x + el.cell / 2} y={y + el.cell / 2} text={String(v)} mono={el.mono} size={Math.min(16, el.cell * 0.45)} color={text} />}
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
      return (
        <>
          <Stroke paths={sk('path', g.d)} fallback={<path d={g.d} fill="none" stroke={stroke} strokeWidth={1.6} strokeDasharray={dash} strokeLinecap="round" />} stroke={stroke} dashed={dashed} />
          {g.head && (
            <Stroke
              paths={sk('poly', g.head)}
              fallback={<polyline points={g.head.map((p) => p.join(',')).join(' ')} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />}
              stroke={stroke}
            />
          )}
          {el.label && <Label x={g.anchor[0]} y={g.anchor[1]} text={el.label} mono={el.mono} size={labelSize} color={stroke} />}
        </>
      )
    }
    case 'gantt': {
      const span = el.t1 - el.t0 || 1
      const X = (t: number) => el.x + ((t - el.t0) / span) * el.w
      const base = el.y + el.h
      const fs = el.size ?? 13
      // Tick numbers need room to be read at the size they are really drawn (never
      // below the floor): a number too close to the last one shown is skipped,
      // and the axis end is always kept.
      const tickFs = Math.max(fs - 1, fit.minFs)
      const ticks = (() => {
        const all = ganttTicks(el)
        const out: number[] = []
        const wOf = (t: number) => fmtTime(t).length * tickFs * 0.62
        for (const t of all) {
          const prev = out[out.length - 1]
          if (prev === undefined || X(t) - X(prev) >= (wOf(prev) + wOf(t)) / 2 + 4) out.push(t)
          else if (t === el.t1 && out.length > 1) out[out.length - 1] = t
        }
        return out
      })()
      return (
        <>
          {el.label && <Label x={el.x} y={el.y - 14} text={el.label} size={13} color="var(--color-text-secondary)" anchor="start" />}
          <line x1={el.x} y1={base} x2={el.x + el.w} y2={base} stroke="var(--color-text-muted)" strokeWidth={1.2} />
          {el.bars.map((b) => {
            const x0 = X(b.from)
            const bw = Math.max(0, X(b.to) - x0)
            // A dashed outline already says idle; the word needs room to be read.
            const idle = b.label === 'idle'
            const bTone = tone(b.tone ?? (idle ? 'muted' : el.tone))
            const bFill = idle ? 'none' : wash(b.fill ?? el.fill ?? 'subject', el.emphasis === 'strong')
            return (
              <g key={`${b.from}:${b.label}`} className="nxv-grow-x">
                <rect x={x0} y={el.y} width={bw} height={el.h} rx={3} fill={bFill} stroke={clean && ink && !idle && !b.tone ? EDGE : bTone} strokeWidth={clean && ink && !b.tone ? 1.2 : 1.4} strokeDasharray={idle ? '4 4' : dash} />
                {bw >= (idle ? 36 : 18) && <Label x={x0 + bw / 2} y={el.y + el.h / 2} text={b.label} mono size={Math.min(fs + 1, Math.max(10, bw / Math.max(2, b.label.length) * 1.4))} color={ink && !b.tone && !idle ? TEXT : bTone} weight={idle ? 'normal' : 'bold'} />}
              </g>
            )
          })}
          {ticks.map((t) => (
            <g key={`t${t}`}>
              <line x1={X(t)} y1={base} x2={X(t)} y2={base + 5} stroke="var(--color-text-muted)" strokeWidth={1.2} />
              <Label x={X(t)} y={base + 15} text={fmtTime(t)} mono size={fs - 1} color="var(--color-text-secondary)" />
            </g>
          ))}
          {el.cursor !== undefined && el.cursor >= el.t0 && el.cursor <= el.t1 && (
            <g>
              <line x1={X(el.cursor)} y1={el.y - 1} x2={X(el.cursor)} y2={base + 6} stroke={TONE.accent} strokeWidth={2} />
              <polygon points={`${X(el.cursor) - 5},${el.y - 6} ${X(el.cursor) + 5},${el.y - 6} ${X(el.cursor)},${el.y + 1}`} fill={TONE.accent} />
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
      const slots: ReactNode[] = []
      for (let i = 0; i < cap; i++) {
        const [sx, sy] = pos(i)
        slots.push(<rect key={`s${i}`} x={sx} y={sy} width={cw} height={ch} rx={4} fill="none" stroke="var(--color-text-muted)" strokeOpacity={0.45} strokeWidth={1} strokeDasharray="3 4" />)
      }
      const fsz = el.mono ? Math.min(15, ch * 0.42) : Math.min(15, ch * 0.45)
      // "front" goes under the first slot, else to its left, else a quiet bar: never over another label.
      let frontSpot: 'below' | 'left' | 'bar' = 'below'
      if (isQ) {
        const others = [...byId.values()].filter((o) => o.id !== el.id && o.type !== 'arrow' && o.type !== 'loop').map(footprint).filter((b): b is Box => !!b)
        const free = (z: Box) => !others.some((b) => overlaps(z, b))
        if (!free({ x: el.x + cw / 2 - 18, y: el.y + ch + 5, w: 36, h: 17 })) frontSpot = el.x >= 44 && free({ x: el.x - 44, y: el.y + ch / 2 - 8, w: 40, h: 16 }) ? 'left' : 'bar'
      }
      return (
        <>
          {slots}
          {el.label && (isQ ? <Label x={el.x} y={el.y - 14} text={el.label} size={13} color="var(--color-text-secondary)" anchor="start" /> : <Label x={el.x + el.w / 2} y={el.y + cap * ch + 16} text={el.label} size={13} color="var(--color-text-secondary)" />)}
          {el.items.map((it, i) => {
            const [ix, iy] = pos(i)
            const on = hi.has(i)
            const c = on ? TONE.accent : stroke
            return (
              <g key={it} className="nxv-move" style={{ transform: `translate(${ix}px, ${iy}px)` }}>
                <g className={isQ ? 'nxv-enter-q' : 'nxv-enter-s'}>
                  <rect x={2} y={2} width={cw - 4} height={ch - 4} rx={6} fill={on ? wash('accent', true) : wash(el.fill ?? 'subject')} stroke={on ? c : clean && ink ? EDGE : c} strokeWidth={on ? 2 : clean && ink ? 1.2 : 1.5} />
                  <Label x={cw / 2} y={ch / 2} text={it} mono={el.mono} size={fsz} color={on ? c : text} weight={on ? 'bold' : 'normal'} />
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
                // No room for the word: a short bar on the first slot's outer edge marks the front.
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
    case 'code': {
      const H = codeHeight(el)
      const fs = el.size ?? Math.min(14, el.lineH * 0.6)
      const gutter = el.numbers === false ? 10 : fs * 2.4
      const marks = new Set(el.marks ?? [])
      const cur = el.current
      return (
        <>
          <rect x={el.x} y={el.y} width={el.w} height={H} rx={8} fill="color-mix(in oklab, var(--color-text-primary) 4%, transparent)" stroke="var(--color-text-muted)" strokeOpacity={0.5} strokeWidth={1} />
          {[...marks].map((m) => (
            <rect key={`m${m}`} x={el.x + 1} y={el.y + CODE_PAD + m * el.lineH} width={el.w - 2} height={el.lineH} fill={wash('info')} />
          ))}
          {cur !== undefined && (
            <g>
              <rect x={el.x + 1} y={el.y + CODE_PAD + cur * el.lineH} width={el.w - 2} height={el.lineH} fill={wash('accent', true)} />
              <rect x={el.x + 1} y={el.y + CODE_PAD + cur * el.lineH} width={3} height={el.lineH} fill={TONE.accent} />
            </g>
          )}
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
                <text x={el.x + gutter} y={y} dominantBaseline="central" className="nxv-mono" fill={now ? 'var(--color-text-primary)' : stroke} fontWeight={now ? 700 : undefined} style={{ ...fz(fs), whiteSpace: 'pre' }} xmlSpace="preserve">
                  {ln}
                </text>
              </g>
            )
          })}
        </>
      )
    }
    case 'chart': {
      const n = el.bars.length
      // Guards keep an invalid scene from drawing negative or NaN geometry (the schema refuses both).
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
            const t = tone(b.tone ?? el.tone)
            const vText = `${fmtTime(b.value)}${el.unit ?? ''}`
            return (
              <g key={b.label}>
                <rect x={cx - bw / 2} y={base - plotH} width={bw} height={plotH} rx={4} className="nxv-bar" style={{ transform: `scaleY(${frac})` }} fill={wash(b.tone ?? el.fill ?? 'subject', true)} stroke={t} strokeWidth={1.4} />
                <g className="nxv-move" style={{ transform: `translate(${cx}px, ${base - plotH * frac - 10}px)` }}>
                  <text x={0} y={0} textAnchor="middle" className="nxv-mono" style={fz(13)} fontWeight={700} fill={t}>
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
      const subject = TONE.subject
      return (
        <>
          {[...el.bits].map((bit, i) => {
            const x = el.x + i * c
            const on = hi.has(i)
            const s = on ? subject : stroke
            // Clean lines: each bit is a small filled tile (like every other shape), the
            // highlighted ones in the subject's colour; sketch mode keeps its pen lines.
            const g = clean ? Math.min(3, c * 0.06) : 0
            return (
              <g key={i} className="nxv-cell">
                <rect
                  x={x + g / 2}
                  y={el.y + g / 2}
                  width={c - g}
                  height={c - g}
                  rx={clean ? 5 : 0}
                  fill={on ? HIGHLIGHT_WASH : clean ? tile : fill}
                  stroke={sketch ? 'none' : on ? subject : clean ? edge : s}
                  strokeWidth={on ? 2 : clean ? 1.2 : 1.6}
                />
                <Stroke paths={sk('rect', [x, el.y, c, c], `${el.id}-${i}`)} fallback={null} stroke={s} />
                <Label x={x + c / 2} y={el.y + c / 2} text={bit} mono size={c * 0.42} color={on ? subject : clean ? text : s} weight={on ? 'bold' : 'normal'} />
                {el.labels?.[i] && <Label x={x + c / 2} y={el.y - 14} text={el.labels[i]!} size={14} color="var(--color-text-secondary)" />}
                {el.below?.[i] && <Label x={x + c / 2} y={el.y + c + 16} text={el.below[i]!} mono size={14} color={on ? subject : 'var(--color-text-secondary)'} weight={on ? 'bold' : 'normal'} />}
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

function fitBox(m: DOMRect, width: number, height: number, narrow = false): string {
  // On a phone, free text wraps to the canvas after this is measured: a long
  // line must not widen the view (it would shrink everything), and the lines
  // it wraps into need a little room above and below.
  // (Text that wraps grows downward, so a little room is kept under the drawing in both layouts.)
  const x0 = narrow ? Math.max(m.x, 0) : m.x
  const x1 = narrow ? Math.min(m.x + m.width, width) : m.x + m.width
  const y1 = Math.min(m.y + m.height + 20, Math.max(m.y + m.height, height + 20))
  const b = new DOMRect(x0, m.y, Math.max(0, x1 - x0), Math.max(0, y1 - m.y))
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
  sketch,
  titleId,
  descId,
  readableText = true,
}: {
  spec: VizSpec
  layout?: VizLayout
  frame: VizFrame
  /** Every frame of the scene, to fit the view to the drawing (VizPlayer passes them). */
  frames?: VizFrame[]
  sketch: Sketcher | null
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
  const fitValue = useMemo(() => ({ minFs, width, narrow: layout === 'narrow' }), [minFs, width, layout])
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
  useLayoutEffect(() => {
    if (!measuring || !measure.current) return
    try {
      const b = measure.current.getBBox()
      if (b.width > 0 && b.height > 0) {
        const v = fitBox(b, width, height, layout === 'narrow')
        if (!fitted.has(spec)) fitted.set(spec, new Map())
        fitted.get(spec)!.set(layout, v)
        setBox(v)
      }
    } catch {
      /* not drawn (hidden tab, print): the canvas is used */
    }
  }, [measuring, spec, layout, width, height])
  return (
    <svg ref={svgRef} viewBox={view} style={{ '--nxv-min': `${minFs}px` } as CSSProperties} className="nxv-svg" role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{spec.title}</title>
      <desc id={descId}>{frame.caption}</desc>
      {measuring && (
        <g ref={measure} visibility="hidden" aria-hidden="true">
          {frames!.map((f, k) => {
            const all = new Map(f.elements.map((e) => [e.id, e]))
            return f.elements.map((el) => <Element key={`${k}-${el.id}`} el={el} byId={el.type === 'arrow' || el.type === 'loop' || el.type === 'queue' ? all : NO_ELEMENTS} sketch={null} />)
          })}
        </g>
      )}
      <FitCtx.Provider value={fitValue}>
      {frame.elements.map((el) => (
        <g
          key={el.id}
          className="nxv-el"
          data-changed={changed.has(el.id) || undefined}
          style={{ opacity: shownOpacity(el, byId) }}
          aria-hidden="true"
        >
          <Element el={el} byId={el.type === 'arrow' || el.type === 'loop' || el.type === 'queue' ? byId : NO_ELEMENTS} sketch={sketch} />
        </g>
      ))}
      </FitCtx.Provider>
    </svg>
  )
}
