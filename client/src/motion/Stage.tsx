/*
  Nexora Motion: the stage. Draws one Picture (choreo.ts) as SVG at 1:1
  pixel scale where it fits, so text is the size it says. All geometry comes
  from the layout and router; this file only paints.
*/
import { createContext, memo, useContext } from 'react'
import type { Tone } from './model.ts'
import { R_BOX, R_CELL, faceFadeStyle, legacyTone } from './grammar.ts'
import { PartArt, ART_H, ART_W } from './parts.tsx'
import { CARD, FONT, PART_ART, cardRows, lineHeight, textWidth, wrapLines, type FrameLayout, type Line as LayoutLine, type Rect, type Shape as LayoutShape } from './layout.ts'
import { HEAD_LEN, headPath, pointAt, slice, toD } from './route.ts'
import { Plots } from './Plots.tsx'
import { dataCell, dotY, refCell, tagRect, type DrawBlock, type DrawTag, type DrawWire, type DrawZone, type Picture } from './choreo.ts'

const show = (v: string | number | null) => (v === null ? '' : String(v))

/**
 * Nexora Ink (the ui_ink switch): the figure grammar of docs/redesign/03 §G6.
 * Off, every shape below draws exactly as before.
 */
const InkCtx = createContext(false)
const useInkStage = () => useContext(InkCtx)
const FaceFadeCtx = createContext<{ fill: string; stroke: string } | undefined>(undefined)
/** The inline colours for a box's surface while its state fades in (none at rest). */
const useFaceFade = () => useContext(FaceFadeCtx)
/** The tone the CSS reads: Ink draws every state; the old look its nearest old tone. */
const toneAttr = (ink: boolean, t: Tone | undefined) => (t === undefined ? undefined : ink ? t : legacyTone(t))
/** Ink's value size (mono 14, 03 §G6). */
const INK_VALUE = 14

/** Null in Ink: a diagonal slash across the field (SICP's box-and-pointer). */
function NullSlash({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const k = Math.min(w, h) * 0.3
  return <path className="nm-null-slash" d={`M${x - k},${y + k}L${x + k},${y - k}`} />
}

/**
 * Value text that fits its box: shrinks to 12px, then trims with an ellipsis
 * (full text in the title). In wrap mode (`wrap`: the size in px) it breaks
 * into whole lines at word boundaries instead; the layout made the box tall
 * enough, so nothing is ever cut.
 */
function Fit({ text, x, y, w, cls = 'nm-value', size: given, opacity = 1, dy = 0, wrap }: { text: string; x: number; y: number; w: number; cls?: string; size?: number; opacity?: number; dy?: number; wrap?: number }) {
  const ink = useInkStage()
  const size = given ?? (ink ? INK_VALUE : FONT.valueSize)
  if (wrap) {
    const lines = wrapLines(text, wrap, Math.max(w, 1))
    const lh = lineHeight(wrap)
    return (
      <text className={cls} x={x} y={y + dy - ((lines.length - 1) * lh) / 2} textAnchor="middle" dominantBaseline="central" style={{ fontSize: wrap, opacity }}>
        {lines.map((t, i) => (
          <tspan key={i} x={x} dy={i ? lh : 0}>
            {t}
          </tspan>
        ))}
      </text>
    )
  }
  let s = size
  let t = text
  while (s > (ink ? 11 : 12) && textWidth(t, s) > w) s -= 1
  if (textWidth(t, s) > w) {
    while (t.length > 1 && textWidth(t + '…', s) > w) t = t.slice(0, -1)
    t += '…'
  }
  return (
    <text className={cls} x={x} y={y + dy} textAnchor="middle" dominantBaseline="central" style={{ fontSize: s, opacity }}>
      {t !== text && <title>{text}</title>}
      {t}
    </text>
  )
}

/** Old value rising out while the new one rises in. */
function Value({ now, was, k, x, y, w, wrap }: { now: string; was?: string; k: number; x: number; y: number; w: number; wrap?: number }) {
  // Ink: a value changes in place, a cross-fade with no rise (03 §G5).
  const rise = useInkStage() ? 0 : 8
  if (was === undefined || was === now || k >= 1) return <Fit text={now} x={x} y={y} w={w} wrap={wrap} />
  return (
    <>
      <Fit text={was} x={x} y={y} w={w} opacity={1 - k} dy={-rise * k} wrap={wrap} />
      <Fit text={now} x={x} y={y} w={w} opacity={k} dy={rise * (1 - k)} wrap={wrap} />
    </>
  )
}

function Face({ w, h, rx }: { w: number; h: number; rx: number }) {
  // Ink: one rect, no lit top edge; strokes keep their weight when the figure scales.
  const fade = useFaceFade()
  if (useInkStage()) return <rect className="nm-face" x={0.5} y={0.5} width={w - 1} height={h - 1} rx={rx} vectorEffect="non-scaling-stroke" style={fade} />
  return (
    <>
      <rect className="nm-face" x={0.5} y={0.5} width={w - 1} height={h - 1} rx={rx} />
      <path className="nm-rim" d={`M${rx},1.5H${w - rx}`} />
    </>
  )
}

function Record({ d }: { d: DrawBlock }) {
  const b = d.block
  const refs = b.fields.filter((f) => f.ref)
  const vals = b.fields.filter((f) => !f.ref)
  const box = { x: 0, y: 0, w: d.w, h: d.h }
  const data = dataCell(b, box)
  const dataX = data.x + data.w / 2
  const dataW = data.w
  const ink = useInkStage()
  const rx = ink ? R_CELL : 12
  return (
    <>
      <Face w={d.w} h={d.h} rx={rx} />
      {refs.map((f) => {
        const c = refCell(b, box, f.key)
        const last = c.x + c.w >= d.w - 0.5
        const first = c.x <= 0.5
        const path = last
          ? `M${c.x},1H${d.w - rx}Q${d.w - 1},1 ${d.w - 1},${rx}V${d.h - rx}Q${d.w - 1},${d.h - 1} ${d.w - rx},${d.h - 1}H${c.x}Z`
          : first
            ? `M${c.x + c.w},1H${rx}Q1,1 1,${rx}V${d.h - rx}Q1,${d.h - 1} ${rx},${d.h - 1}H${c.x + c.w}Z`
            : `M${c.x},1H${c.x + c.w}V${d.h - 1}H${c.x}Z`
        const oy = dotY(b, f.key, box)
        return (
          <g key={f.key}>
            <path className="nm-cell-field" d={path} />
            {f.label && <text className="nm-label" x={c.x + c.w / 2} y={16} textAnchor="middle">{f.label}</text>}
            {typeof f.value === 'string' ? (
              <circle className="nm-origin" cx={c.x + c.w / 2} cy={oy} r={ink ? 2.5 : 4} />
            ) : ink ? (
              <NullSlash x={c.x + c.w / 2} y={oy} w={c.w} h={d.h} />
            ) : (
              <text className="nm-null" x={c.x + c.w / 2} y={oy} textAnchor="middle" dominantBaseline="central">NULL</text>
            )}
          </g>
        )
      })}
      {vals.map((f) => {
        const was = d.was?.fields.find((x) => x.key === f.key)
        return (
          <g key={f.key}>
            {f.label && <text className="nm-label" x={dataX} y={16} textAnchor="middle">{f.label}</text>}
            <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={dataX} y={d.h / 2 + 7} w={dataW - 14} wrap={d.wrap} />
          </g>
        )
      })}
      {!ink && d.glow > 0.01 && <rect className="nm-glow" x={-2} y={-2} width={d.w + 4} height={d.h + 4} rx={rx + 2} style={{ opacity: d.glow }} />}
    </>
  )
}

/** A painted cell's text: light on a dark pixel, dark on a light one (relative luminance, WCAG 2). */
function paintIsDark(hex: string): boolean {
  const ch = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2] < 0.18
}

function Cell({ d }: { d: DrawBlock }) {
  const b = d.block
  const f = b.fields[0]
  const corner = b.fields.find((x) => x.key === 'corner')
  // A wire's chip and a server's request token are pills (VISUALS.md §2).
  const ink = useInkStage()
  // Ink: no pills; every data cell has radius 2 (03 §G6).
  const rx = ink ? R_CELL : b.group === 'chip' || b.group === 'token' ? Math.min(17, d.h / 2) : 10
  const was = d.was?.fields[0]
  return (
    <g className={b.paint ? (paintIsDark(b.paint) ? 'nm-on-dark' : 'nm-on-light') : undefined}>
      <Face w={d.w} h={d.h} rx={rx} />
      {b.paint && <rect className="nm-paint" x={4} y={4} width={Math.max(0, d.w - 8)} height={Math.max(0, d.h - 8)} rx={Math.max(2, rx - 4)} style={{ fill: b.paint }} />}
      {f?.ref ? (
        typeof f.value === 'string' ? (
          <circle className="nm-origin" cx={d.w / 2} cy={d.h / 2} r={ink ? 2.5 : 4} />
        ) : ink ? (
          <NullSlash x={d.w / 2} y={d.h / 2} w={d.w} h={d.h} />
        ) : (
          <text className="nm-null" x={d.w / 2} y={d.h / 2} textAnchor="middle" dominantBaseline="central">∅</text>
        )
      ) : (
        f && <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={b.group === 'line' ? 8 : d.w / 2} y={d.h / 2} w={b.group === 'char' || b.group === 'line' ? 400 : d.w - 12} wrap={d.wrap} />
      )}
      {corner && (
        <text className="nm-corner" x={5} y={5} dominantBaseline="hanging">
          {show(corner.value)}
        </text>
      )}
      {!ink && d.glow > 0.01 && <rect className="nm-glow" x={-2} y={-2} width={d.w + 4} height={d.h + 4} rx={rx + 2} style={{ opacity: d.glow }} />}
    </g>
  )
}

/** A machine drawn with its insides (parts.tsx), its name under the drawing. */
function Part({ d }: { d: DrawBlock }) {
  const b = d.block
  const f = b.fields[0]
  const was = d.was?.fields[0]
  const artH = (PART_ART * ART_H) / ART_W
  const top = 8
  // Ink: a text-first box, no pictogram (03 §G6 parts.tsx, G9 system; IBM technical diagrams). The name sits in the middle.
  if (useInkStage())
    return (
      <>
        <Face w={d.w} h={d.h} rx={R_BOX} />
        {f && <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={d.w / 2} y={d.h / 2} w={d.w - 12} wrap={d.wrap} />}
      </>
    )
  return (
    <>
      <Face w={d.w} h={d.h} rx={12} />
      <g transform={`translate(${(d.w - PART_ART) / 2} ${top})`}>{b.part && <PartArt kind={b.part} load={b.load ?? 'idle'} w={PART_ART} />}</g>
      {f && <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={d.w / 2} y={top + artH + (d.h - top - artH) / 2} w={d.w - 12} wrap={d.wrap} />}
      {d.glow > 0.01 && <rect className="nm-glow" x={-2} y={-2} width={d.w + 4} height={d.h + 4} rx={14} style={{ opacity: d.glow }} />}
    </>
  )
}

/** A class or an object (UML's box): its kind and name, a row per field, a rule, a row per method. Rows wrap, never cut; a row's tone lights it. */
function Card({ d }: { d: DrawBlock }) {
  const b = d.block
  const g = cardRows(b, d.w)
  const name = b.fields.find((f) => f.key === 'name')
  const kind = b.fields.find((f) => f.key === 'kind')
  const x = CARD.padX
  const ink = useInkStage()
  return (
    <>
      {b.group === 'line' ? <g className="nm-line"><Face w={d.w} h={d.h} rx={R_CELL} /></g> : <Face w={d.w} h={d.h} rx={ink ? R_BOX : 10} />}
      {kind && g.kindY !== null && (
        <text className="nm-card-kind" x={d.w / 2} y={g.kindY} textAnchor="middle" dominantBaseline="central">
          {show(kind.value)}
        </text>
      )}
      {name && <text className="nm-card-name" x={d.w / 2} y={g.nameY} textAnchor="middle" dominantBaseline="central">
        {show(name.value)}
      </text>}
      {name && g.rows.length > 0 && <path className="nm-card-rule" d={`M1,${(g.rows[0].y - CARD.gap).toFixed(1)}H${d.w - 1}`} />}
      {g.rule !== null && <path className="nm-card-rule" d={`M1,${g.rule.toFixed(1)}H${d.w - 1}`} />}
      {g.rows.map((r) => (
        <g key={r.key} data-row={r.key} data-tone={toneAttr(ink, r.tone)}>
          {r.tone && r.tone !== 'base' && <rect className="nm-card-lit" x={3} y={r.y - 1} width={d.w - 6} height={r.lines.length * CARD.rowH + 2} rx={ink ? R_CELL : 4} />}
          <text className="nm-card-row" x={x} y={r.y + CARD.rowH / 2} dominantBaseline="central">
            {r.lines.map((t, i) => (
              <tspan key={i} x={x} dy={i ? CARD.rowH : 0}>
                {t}
              </tspan>
            ))}
          </text>
        </g>
      ))}
      {!ink && d.glow > 0.01 && <rect className="nm-glow" x={-2} y={-2} width={d.w + 4} height={d.h + 4} rx={12} style={{ opacity: d.glow }} />}
    </>
  )
}

function Circle({ d }: { d: DrawBlock }) {
  const f = d.block.fields[0]
  const was = d.was?.fields[0]
  const rx = d.w / 2
  const ry = d.h / 2
  const ink = useInkStage()
  const fade = useFaceFade()
  if (ink)
    return (
      <>
        <ellipse className="nm-face" cx={rx} cy={ry} rx={rx - 0.5} ry={ry - 0.5} vectorEffect="non-scaling-stroke" style={fade} />
        {d.block.ring && <ellipse className="nm-ring2" cx={rx} cy={ry} rx={rx - 3.5} ry={ry - 3.5} />}
        {f && <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={rx} y={ry} w={d.w - 12} wrap={d.wrap} />}
      </>
    )
  return (
    <>
      <ellipse className="nm-face" cx={rx} cy={ry} rx={rx - 0.5} ry={ry - 0.5} />
      <path className="nm-rim" d={`M${rx * 0.45},${ry * 0.32}A${rx - 1.5},${ry - 1.5} 0 0 1 ${rx * 1.55},${ry * 0.32}`} />
      {d.block.ring && <ellipse className="nm-ring2" cx={rx} cy={ry} rx={rx - 5} ry={ry - 5} />}
      {f && <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={rx} y={ry} w={d.w - 12} wrap={d.wrap} />}
      {d.glow > 0.01 && <ellipse className="nm-glow" cx={rx} cy={ry} rx={rx + 2} ry={ry + 2} style={{ opacity: d.glow }} />}
    </>
  )
}

/** Standard logic-gate outlines in a w×h box; input pins on the left, output at the right middle. */
export function gateBody(kind: string, w: number, h: number) {
  const bubble = /^n|xnor|not/.test(kind) && kind !== 'nor' ? true : kind === 'nor'
  const bw = bubble ? w - 10 : w
  const or = (x0: number) => `M${x0},0Q${x0 + bw * 0.55},0 ${bw},${h / 2}Q${x0 + bw * 0.55},${h} ${x0},${h}Q${x0 + 16},${h / 2} ${x0},0Z`
  let body: string
  if (kind === 'and' || kind === 'nand') body = `M0,0H${bw - h / 2}A${h / 2},${h / 2} 0 0 1 ${bw - h / 2},${h}H0Z`
  else if (kind === 'or' || kind === 'nor') body = or(0)
  else if (kind === 'xor' || kind === 'xnor') body = or(6)
  else body = `M0,4L${bw},${h / 2}L0,${h - 4}Z`
  const back = kind === 'xor' || kind === 'xnor' ? `M0,0Q16,${h / 2} 0,${h}` : ''
  return { body, back, bubble: bubble ? { cx: w - 5, cy: h / 2, r: 4.5 } : null }
}

function Gate({ d }: { d: DrawBlock }) {
  const g = gateBody(d.block.gate ?? 'buf', d.w, d.h)
  const fade = useFaceFade()
  return (
    <>
      <path className="nm-face" d={g.body} style={fade} />
      {g.back && <path className="nm-gate-back" d={g.back} />}
      {g.bubble && <circle className="nm-face" cx={g.bubble.cx} cy={g.bubble.cy} r={g.bubble.r} style={fade} />}
      <text className="nm-gate-label" x={d.block.gate === 'not' || d.block.gate === 'buf' ? d.w * 0.3 : d.w * 0.42} y={d.h / 2} textAnchor="middle" dominantBaseline="central">
        {(d.block.gate ?? '').toUpperCase()}
      </text>
    </>
  )
}

/** Several keys side by side in one node (a B-tree node). */
function Keys({ d }: { d: DrawBlock }) {
  const keys = d.block.fields.filter((f) => !f.ref)
  const was = d.was?.fields.filter((f) => !f.ref)
  const kw = d.w / Math.max(1, keys.length)
  const ink = useInkStage()
  return (
    <>
      <Face w={d.w} h={d.h} rx={ink ? R_BOX : 10} />
      {keys.map((f, i) => (
        <g key={f.key}>
          {i > 0 && <path className="nm-divider" d={`M${i * kw},6V${d.h - 6}`} />}
          <Value now={show(f.value)} was={was?.[i] ? show(was[i].value) : undefined} k={d.swap} x={i * kw + kw / 2} y={d.h / 2} w={kw - 8} />
        </g>
      ))}
      {!ink && d.glow > 0.01 && <rect className="nm-glow" x={-2} y={-2} width={d.w + 4} height={d.h + 4} rx={12} style={{ opacity: d.glow }} />}
    </>
  )
}

/** A point on a number line. */
function Dot({ d }: { d: DrawBlock }) {
  return <circle className="nm-face nm-dot" cx={d.w / 2} cy={d.h / 2} r={d.w / 2 - 1} style={useFaceFade()} />
}

function Bar({ d }: { d: DrawBlock }) {
  const f = d.block.fields[0]
  // Ink: Gantt bars are square and abut (03 §G9 timeline).
  const ink = useInkStage()
  const fade = useFaceFade()
  return (
    <>
      <rect className="nm-face" x={0.5} y={0.5} width={Math.max(0, d.w - 1)} height={d.h - 1} rx={ink ? 0 : Math.min(8, d.w / 2)} style={fade} />
      {d.w > 22 && f && <Fit text={show(f.value)} x={d.w / 2} y={d.h / 2} w={d.w - 10} size={ink ? 12 : 15} wrap={d.wrap} />}
    </>
  )
}

function captionSpot(d: DrawBlock, side: 'top' | 'bottom' | 'right') {
  // Identifier on the side away from pointer tags.
  // In the call stack it stays close to its box, inside the card's edge.
  if (side === 'bottom') return { x: d.w / 2, y: d.block.halo ? -6 : -9 }
  return { x: d.w / 2, y: d.h + 17 }
}

/**
 * Every frame of a move builds a new DrawBlock for every block; a block that
 * is still (same values, place and fade) is drawn exactly as before, so it
 * skips the render. Only what moves, fades or cross-fades is drawn again.
 */
function sameDraw(a: DrawBlock, b: DrawBlock) {
  return a.block === b.block && a.was === b.was && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h && a.opacity === b.opacity && a.scale === b.scale && a.swap === b.swap && a.glow === b.glow && a.wrap === b.wrap && a.toneWas === b.toneWas && a.toneFade === b.toneFade
}

type BlockProps = { d: DrawBlock; side: 'top' | 'bottom' | 'right'; capLeft?: boolean }

const BlockView = memo(function BlockView({ d, side, capLeft }: BlockProps) {
  const b = d.block
  const cx = d.w / 2
  const cy = d.h / 2
  const tf = `translate(${d.x} ${d.y})${d.scale !== 1 ? ` translate(${cx} ${cy}) scale(${d.scale}) translate(${-cx} ${-cy})` : ''}`
  const cap = b.caption ? captionSpot(d, side) : null
  const ink = useInkStage()
  const shape = b.shape === 'record' ? <Record d={d} /> : b.shape === 'circle' ? <Circle d={d} /> : b.shape === 'gate' ? <Gate d={d} /> : b.shape === 'bar' ? <Bar d={d} /> : b.shape === 'keys' ? <Keys d={d} /> : b.shape === 'dot' ? <Dot d={d} /> : b.shape === 'part' ? <Part d={d} /> : b.shape === 'card' ? <Card d={d} /> : <Cell d={d} />
  // Ink: a change of state fades the box's surface in (text boxes have no surface to fade).
  const fade = d.toneFade !== undefined && d.toneFade < 1 && b.group !== 'char' && b.group !== 'line' ? faceFadeStyle(d.toneWas, b.tone, d.toneFade) : undefined
  return (
    <g transform={tf} opacity={d.opacity} data-id={b.id}>
      <FaceFadeCtx.Provider value={fade}>
        <g className="nm-block" data-text={b.group === 'char' || b.group === 'line' ? b.group : undefined} data-tone={toneAttr(ink, b.tone)}>
          {shape}
        </g>
      </FaceFadeCtx.Provider>
      {cap && (
        <text className={b.halo ? 'nm-caption nm-halo' : 'nm-caption'} x={cap.x} y={cap.y} textAnchor="middle">
          {b.caption}
        </text>
      )}
      {b.under !== undefined && (
        <text className={b.group === 'valued' ? 'nm-caption nm-on-wire' : 'nm-caption'} x={capLeft ? -20 : cx} y={capLeft ? cy : d.h + 16} textAnchor="middle" dominantBaseline={capLeft ? 'central' : undefined}>
          {b.under}
        </text>
      )}
    </g>
  )
}, (p: BlockProps, n: BlockProps) => p.side === n.side && p.capLeft === n.capLeft && sameDraw(p.d, n.d))

/** UML's hollow triangle (extends, implements), its tip on the class it points at. */
const UML_HEAD = 14
function trianglePath(p: [number, number], a: number) {
  const c = Math.cos(a)
  const s = Math.sin(a)
  const bx = p[0] - c * UML_HEAD
  const by = p[1] - s * UML_HEAD
  const w = 8
  return `M${p[0].toFixed(1)},${p[1].toFixed(1)}L${(bx - s * w).toFixed(1)},${(by + c * w).toFixed(1)}L${(bx + s * w).toFixed(1)},${(by - c * w).toFixed(1)}Z`
}

/** UML's hollow diamond at the whole's end of a "has" link (`a`: the link's direction there). */
function diamondPath(p: [number, number], a: number) {
  const c = Math.cos(a)
  const s = Math.sin(a)
  const len = 16
  const w = 6
  const mx = p[0] + (c * len) / 2
  const my = p[1] + (s * len) / 2
  const fx = p[0] + c * len
  const fy = p[1] + s * len
  return `M${p[0].toFixed(1)},${p[1].toFixed(1)}L${(mx - s * w).toFixed(1)},${(my + c * w).toFixed(1)}L${fx.toFixed(1)},${fy.toFixed(1)}L${(mx + s * w).toFixed(1)},${(my - c * w).toFixed(1)}Z`
}

function WireView({ w }: { w: DrawWire }) {
  const ink = useInkStage()
  const L = w.path.len * w.drawn
  if (L < 1) return null
  const tri = w.ends?.head === 'triangle'
  const pts = slice(w.path.pts, w.directed ? Math.max(0, L - (tri ? UML_HEAD : HEAD_LEN) + 1) : L)
  const tip = pointAt(w.path.pts, L)
  const tail = w.ends?.tail === 'diamond' && w.drawn >= 1 ? pointAt(w.path.pts, 0) : null
  const showLabel = w.label && w.labelAt && w.drawn >= 1
  const lw = w.label ? textWidth(w.label, 12) + 12 : 0
  const tone = toneAttr(ink, w.tone)
  return (
    <g opacity={w.opacity} data-wire={w.id}>
      <path className="nm-wire-halo" d={toD(pts)} />
      <path className="nm-wire" data-tone={tone} data-dashed={w.dashed || undefined} d={toD(pts)} vectorEffect={ink ? 'non-scaling-stroke' : undefined} />
      {w.traffic && w.drawn >= 1 && <path className="nm-traffic" data-tone={tone} data-rate={w.traffic} d={toD(pts)} />}
      {w.directed && (tri ? <path className="nm-uml" data-tone={tone} d={trianglePath(tip.p, tip.a)} /> : <path className="nm-head" data-tone={tone} d={headPath(tip.p, tip.a)} />)}
      {tail && <path className="nm-uml" data-tone={tone} d={diamondPath(tail.p, tail.a)} />}
      {w.junction && w.drawn >= 1 && <circle className="nm-head" data-tone={tone} cx={w.junction[0]} cy={w.junction[1]} r={ink ? 3 : 3.6} />}
      {showLabel && (
        <g className="nm-wire-label" transform={`translate(${w.labelAt![0]} ${w.labelAt![1]})`}>
          <rect className={ink ? 'nm-label-paper' : undefined} x={-lw / 2} y={-10} width={lw} height={20} rx={6} />
          <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central">
            {w.label}
          </text>
        </g>
      )}
    </g>
  )
}

/** Ink: a pointer is its name on a 1px stem, no chip (research/12 §2.5). The box is the same as the old tag's, so the camera and the tests agree. */
function InkTag({ t }: { t: DrawTag }) {
  const box = tagRect(t)
  const h = 22
  const cx = Math.max(box.x + 2, Math.min(box.x + t.w - 2, t.at ?? t.x))
  let stem: string
  if (t.side === 'top') stem = `M${cx},${box.y + h - 4}V${box.y + h + 6}`
  else if (t.side === 'bottom') stem = `M${cx},${box.y - 6}V${box.y + 4}`
  else stem = `M${box.x - 6},${t.y}H${box.x + 2}`
  return (
    <g className="nm-tag nm-tag-ink" data-tone={t.tone} opacity={t.opacity}>
      <path className="nm-tag-stem" d={stem} />
      <text x={t.side === 'right' ? box.x + 4 : box.x + t.w / 2} y={t.side === 'top' ? box.y + h / 2 - 2 : t.side === 'bottom' ? box.y + h / 2 + 2 : box.y + h / 2 + 0.5} textAnchor={t.side === 'right' ? 'start' : 'middle'} dominantBaseline="central">
        {t.label}
      </text>
    </g>
  )
}

function TagView({ t }: { t: DrawTag }) {
  const ink = useInkStage()
  if (ink) return <InkTag t={t} />
  const h = 22
  const c = 5
  let x: number
  let y: number
  let caret: string
  // The caret points at the tag's own block, even when the label moved aside for a neighbour.
  const cx = Math.max(t.x - t.w / 2 + c + 2, Math.min(t.x + t.w / 2 - c - 2, t.at ?? t.x))
  // One geometry for drawing and for the camera (choreo.ts tagRect).
  const box = tagRect(t)
  if (t.side === 'top') {
    x = box.x
    y = box.y
    caret = `M${cx - c},${y + h - 0.5}L${cx},${y + h + c}L${cx + c},${y + h - 0.5}Z`
  } else if (t.side === 'bottom') {
    x = box.x
    y = box.y
    caret = `M${cx - c},${y + 0.5}L${cx},${y - c}L${cx + c},${y + 0.5}Z`
  } else {
    x = box.x
    y = box.y
    caret = `M${x + 0.5},${t.y - c}L${x - c},${t.y}L${x + 0.5},${t.y + c}Z`
  }
  return (
    <g className="nm-tag" data-tone={toneAttr(false, t.tone)} opacity={t.opacity}>
      <rect x={x} y={y} width={t.w} height={h} rx={7} />
      <path d={caret} />
      <text x={x + t.w / 2} y={y + h / 2 + 0.5} textAnchor="middle" dominantBaseline="central">
        {t.label}
      </text>
    </g>
  )
}

/** Outline of a zone with some sides left open: closed sides only, rounded where two closed sides meet. */
function openEdge(z: { x: number; y: number; w: number; h: number }, open: Set<string>, r: number) {
  const x0 = z.x - (open.has('left') ? 10 : 0)
  const x1 = z.x + z.w + (open.has('right') ? 10 : 0)
  const y0 = z.y - (open.has('top') ? 10 : 0)
  const y1 = z.y + z.h + (open.has('bottom') ? 10 : 0)
  const T = !open.has('top')
  const R = !open.has('right')
  const B = !open.has('bottom')
  const Lf = !open.has('left')
  const d: string[] = []
  if (T) d.push(`M${Lf ? x0 + r : x0},${y0}H${R ? x1 - r : x1}`)
  if (T && R) d.push(`Q${x1},${y0} ${x1},${y0 + r}`)
  if (R) d.push(`${T ? '' : `M${x1},${y0}`}V${B ? y1 - r : y1}`)
  if (R && B) d.push(`Q${x1},${y1} ${x1 - r},${y1}`)
  if (B) d.push(`${R ? '' : `M${x1},${y1}`}H${Lf ? x0 + r : x0}`)
  if (B && Lf) d.push(`Q${x0},${y1} ${x0},${y1 - r}`)
  if (Lf) d.push(`${B ? '' : `M${x0},${y1}`}V${T ? y0 + r : y0}`)
  if (Lf && T) d.push(`Q${x0},${y0} ${x0 + r},${y0}`)
  return d.join('')
}

/** A Venn region shaded exactly: inside its sets, outside the others. */
function VennShade({ z, shapes }: { z: DrawZone; shapes: LayoutShape[] }) {
  const sets = shapes.filter((c) => c.kind === 'set' && c.id.startsWith(z.id.slice(0, z.id.lastIndexOf('-z'))))
  const key = z.id.replace(/[^\w-]/g, '_')
  const ids = sets.map((c) => c.id.slice(c.id.lastIndexOf('-') + 1))
  const inside = sets.filter((_, i) => z.venn!.includes(ids[i]))
  const outside = sets.filter((_, i) => !z.venn!.includes(ids[i]))
  const outsideAll = z.venn === '-'
  return (
    <>
      <defs>
        <mask id={`m-${key}`}>
          <rect x={z.x} y={z.y} width={z.w} height={z.h} fill={outsideAll || !inside.length ? 'white' : 'black'} />
          {!outsideAll && inside.length > 0 && <rect x={z.x} y={z.y} width={z.w} height={z.h} fill="white" clipPath={`url(#c-${key}-0)`} />}
          {(outsideAll ? sets : outside).map((c) => (
            <circle key={c.id} cx={c.cx} cy={c.cy} r={c.r} fill="black" />
          ))}
        </mask>
        {inside.map((c, i) => (
          <clipPath key={c.id} id={`c-${key}-${i}`} clipPath={i + 1 < inside.length ? `url(#c-${key}-${i + 1})` : undefined}>
            <circle cx={c.cx} cy={c.cy} r={c.r} />
          </clipPath>
        ))}
      </defs>
      <rect className="nm-zone-fill" x={z.x} y={z.y} width={z.w} height={z.h} mask={`url(#m-${key})`} />
    </>
  )
}

function LineView({ l, opacity }: { l: LayoutLine; opacity: number }) {
  const a = Math.atan2(l.y2 - l.y1, l.x2 - l.x1)
  const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1)
  const cut = l.head ? Math.min(len, HEAD_LEN - 1) : 0
  const ex = l.x2 - Math.cos(a) * cut
  const ey = l.y2 - Math.sin(a) * cut
  const tone = toneAttr(useInkStage(), l.tone)
  return (
    <g className={`nm-line nm-line-${l.kind}`} data-tone={tone} opacity={opacity}>
      {l.kind === 'msg' && <path className="nm-wire-halo" d={`M${l.x1},${l.y1}L${ex},${ey}`} />}
      <path className="nm-line-path" d={`M${l.x1},${l.y1}L${ex},${ey}`} />
      {l.head && <path className="nm-head" data-tone={tone} d={headPath([l.x2, l.y2], a)} />}
      {l.lost && <path className="nm-lost" d={`M${l.x2 - 6},${l.y2 - 6}L${l.x2 + 6},${l.y2 + 6}M${l.x2 + 6},${l.y2 - 6}L${l.x2 - 6},${l.y2 + 6}`} />}
    </g>
  )
}

export interface StageProps {
  pic: Picture
  /** The camera: the union of every frame's bounds, so nothing jumps. */
  view: Rect
  label: string
  /** A block drawn with the selection ring (the event selected in any view, VISUALS.md §1.5). */
  selected?: string | null
  /** Called with a block's id when it is tapped or clicked (the keyboard way in is the view's step list). */
  onPick?: (id: string) => void
  /** Draw in the Ink figure grammar (docs/redesign/03 §G6); MotionStage passes useInk(). */
  ink?: boolean
}

export function Stage(props: StageProps) {
  return (
    <InkCtx.Provider value={!!props.ink}>
      <StageBody {...props} />
    </InkCtx.Provider>
  )
}

function StageBody({ pic, view, label, selected, onPick, ink = false }: StageProps) {
  const L: FrameLayout = pic.layout
  const pad = 14
  const vb = `${view.x - pad} ${view.y - pad} ${view.w + 2 * pad} ${view.h + 2 * pad}`
  const side = (id: string) => L.blocks[id]?.tagSide ?? 'top'
  return (
    <svg
      className="nm-svg"
      viewBox={vb}
      style={{ maxWidth: view.w + 2 * pad }}
      role="img"
      aria-label={label}
      data-pickable={onPick ? '' : undefined}
      data-grammar={ink ? 'ink' : undefined}
      onClick={
        onPick
          ? (e) => {
              const id = (e.target as Element).closest?.('[data-id]')?.getAttribute('data-id')
              if (id) onPick(id)
            }
          : undefined
      }
    >
      {L.trays
        .filter((t) => !ink || t.named)
        .map((t) => (
          <rect key={t.id} className="nm-tray" data-refused={t.refused || undefined} x={t.x} y={t.y} width={t.w} height={t.h} rx={ink ? R_BOX : 12} />
        ))}
      <Plots plots={pic.plots} />
      {L.shapes.filter((c) => c.kind === 'set').map((c) => (
        <circle key={c.id} className="nm-set" cx={c.cx} cy={c.cy} r={c.r} opacity={pic.fresh.has(c.id) ? pic.fade : 1} />
      ))}
      {L.lines.map((l) => (
        <LineView key={l.id} l={l} opacity={pic.fresh.has(l.id) ? pic.fade : 1} />
      ))}
      {L.shapes.filter((c) => c.kind === 'end').map((c) => (
        <circle key={c.id} className="nm-end" data-tone={toneAttr(ink, c.tone)} data-hollow={c.hollow || undefined} cx={c.cx} cy={c.cy} r={c.r} opacity={pic.fresh.has(c.id) ? pic.fade : 1} />
      ))}
      {L.marks.map((k) => (
        <text key={k.id} className={k.big ? 'nm-mark nm-mark-big' : k.sans ? 'nm-mark nm-mark-sans' : 'nm-mark'} data-tone={toneAttr(ink, k.tone)} x={k.x} y={k.y} textAnchor={k.anchor} opacity={pic.fresh.has(k.id) ? pic.fade : 1}>
          {k.text}
        </text>
      ))}
      {L.starts.map((st) => {
        const a = Math.atan2(st.to[1] - st.from[1], st.to[0] - st.from[0])
        return (
          <g key={st.id}>
            <path className="nm-wire" d={`M${st.from[0]},${st.from[1]}L${st.to[0] - HEAD_LEN + 1},${st.to[1]}`} />
            <path className="nm-head" d={headPath(st.to, a)} />
          </g>
        )
      })}
      {L.titles.map((t) => (
        <text key={t.id} className="nm-title-text" x={t.x} y={t.y}>
          {t.text}
        </text>
      ))}
      {pic.wires.filter((w) => !w.over).map((w) => (
        <WireView key={w.id + (w.drawn < 1 ? '~' : '')} w={w} />
      ))}
      {pic.blocks.map((d) => (
        <BlockView key={d.id} d={d} side={side(d.id)} capLeft={L.blocks[d.id]?.capLeft} />
      ))}
      {selected &&
        pic.blocks
          .filter((d) => d.id === selected && d.opacity > 0.05)
          .map((d) =>
            ink ? (
              // Ink: a 2px ink ring, the shape's radius plus 2 (03 §G6 item 8).
              d.block.shape === 'circle' ? (
                <ellipse key={`sel-${d.id}`} className="nm-select" cx={d.x + d.w / 2} cy={d.y + d.h / 2} rx={d.w / 2 + 4} ry={d.h / 2 + 4} opacity={d.opacity} />
              ) : (
                <rect key={`sel-${d.id}`} className="nm-select" x={d.x - 4} y={d.y - 4} width={d.w + 8} height={d.h + 8} rx={(['card', 'part', 'keys'].includes(d.block.shape) ? R_BOX : R_CELL) + 2} opacity={d.opacity} />
              )
            ) : (
              <rect key={`sel-${d.id}`} className="nm-select" x={d.x - 4} y={d.y - 4} width={d.w + 8} height={d.h + 8} rx={d.block.group === 'chip' || d.block.group === 'token' ? Math.min(21, d.h / 2 + 4) : 13} opacity={d.opacity} />
            ),
          )}
      {pic.wires.filter((w) => w.over).map((w) => (
        <WireView key={w.id + (w.drawn < 1 ? '~' : '')} w={w} />
      ))}
      {pic.zones.map((z) => {
        const r = ink ? R_BOX : 12
        const open = new Set(z.open ?? [])
        return (
          <g key={z.id} className="nm-zone" data-piece={z.piece || undefined} data-tone={toneAttr(ink, z.tone)} opacity={z.opacity}>
            {z.venn ? (
              <VennShade z={z} shapes={L.shapes} />
            ) : open.size ? (
              <>
                <rect className="nm-zone-fill" x={z.x - (open.has('left') ? 10 : 0)} y={z.y - (open.has('top') ? 10 : 0)} width={z.w + (open.has('left') ? 10 : 0) + (open.has('right') ? 10 : 0)} height={z.h + (open.has('top') ? 10 : 0) + (open.has('bottom') ? 10 : 0)} />
                <path className="nm-zone-line" d={openEdge(z, open, r)} />
              </>
            ) : (
              <rect className="nm-zone-fill nm-zone-line" x={z.x} y={z.y} width={z.w} height={z.h} rx={Math.min(r, z.h / 2)} />
            )}
            {z.label && z.legend && (
              <g transform={`translate(${z.legend[0]} ${z.legend[1]})`}>
                <rect className="nm-zone-swatch" x={0} y={-7} width={14} height={14} rx={ink ? R_CELL : 4} />
                <text className="nm-zone-text" x={20} y={0.5} dominantBaseline="central">
                  {z.label}
                </text>
              </g>
            )}
          </g>
        )
      })}
      {pic.rules.map((r) => !r.label ? (
        <line key={r.id} className="nm-tick" x1={r.x} x2={r.x} y1={r.y0} y2={r.y1} />
      ) : (
        <g key={r.id} className="nm-rule">
          <line x1={r.x} x2={r.x} y1={r.y0} y2={r.y1} />
          {!ink && <rect x={r.x - (textWidth(r.label, 11.5) + 12) / 2} y={r.y0 - 22} width={textWidth(r.label, 11.5) + 12} height={20} rx={6} />}
          <text x={r.x} y={r.y0 - 11.5} textAnchor="middle" dominantBaseline="central">
            {r.label}
          </text>
        </g>
      ))}
      {pic.tokens.map((k) => (
        <g key={k.id} className="nm-token">
          {!ink && <circle cx={k.p[0]} cy={k.p[1]} r={9} className="nm-token-halo" />}
          <circle cx={k.p[0]} cy={k.p[1]} r={ink ? 3 : 5.5} />
        </g>
      ))}
      {pic.tags.map((t) => (
        <TagView key={t.name} t={t} />
      ))}
    </svg>
  )
}
