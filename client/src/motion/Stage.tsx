/*
  Nexora Motion: the stage. Draws one Picture (choreo.ts) as SVG at 1:1
  pixel scale where it fits, so text is the size it says. All geometry comes
  from the layout and router; this file only paints.
*/
import { memo } from 'react'
import { FONT, textWidth, type FrameLayout, type Rect } from './layout.ts'
import { HEAD_LEN, headPath, pointAt, slice, toD } from './route.ts'
import { dataCell, dotY, refCell, type DrawBlock, type DrawTag, type DrawWire, type Picture } from './choreo.ts'

const show = (v: string | number | null) => (v === null ? '' : String(v))

/** Value text that fits its box: shrinks to 12px, then trims with an ellipsis (full text in the title). */
function Fit({ text, x, y, w, cls = 'nm-value', size = FONT.valueSize, opacity = 1, dy = 0 }: { text: string; x: number; y: number; w: number; cls?: string; size?: number; opacity?: number; dy?: number }) {
  let s = size
  let t = text
  while (s > 12 && textWidth(t, s) > w) s -= 1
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
function Value({ now, was, k, x, y, w }: { now: string; was?: string; k: number; x: number; y: number; w: number }) {
  if (was === undefined || was === now || k >= 1) return <Fit text={now} x={x} y={y} w={w} />
  return (
    <>
      <Fit text={was} x={x} y={y} w={w} opacity={1 - k} dy={-8 * k} />
      <Fit text={now} x={x} y={y} w={w} opacity={k} dy={8 * (1 - k)} />
    </>
  )
}

function Face({ w, h, rx }: { w: number; h: number; rx: number }) {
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
  const rx = 12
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
              <circle className="nm-origin" cx={c.x + c.w / 2} cy={oy} r={4} />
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
            <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={dataX} y={d.h / 2 + 7} w={dataW - 14} />
          </g>
        )
      })}
      {d.glow > 0.01 && <rect className="nm-glow" x={-2} y={-2} width={d.w + 4} height={d.h + 4} rx={rx + 2} style={{ opacity: d.glow }} />}
    </>
  )
}

function Cell({ d }: { d: DrawBlock }) {
  const b = d.block
  const f = b.fields[0]
  const corner = b.fields.find((x) => x.key === 'corner')
  const rx = 10
  const was = d.was?.fields[0]
  return (
    <>
      <Face w={d.w} h={d.h} rx={rx} />
      {f?.ref ? (
        typeof f.value === 'string' ? (
          <circle className="nm-origin" cx={d.w / 2} cy={d.h / 2} r={4} />
        ) : (
          <text className="nm-null" x={d.w / 2} y={d.h / 2} textAnchor="middle" dominantBaseline="central">∅</text>
        )
      ) : (
        f && <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={d.w / 2} y={d.h / 2} w={d.w - 12} />
      )}
      {corner && (
        <text className="nm-corner" x={5} y={5} dominantBaseline="hanging">
          {show(corner.value)}
        </text>
      )}
      {d.glow > 0.01 && <rect className="nm-glow" x={-2} y={-2} width={d.w + 4} height={d.h + 4} rx={rx + 2} style={{ opacity: d.glow }} />}
    </>
  )
}

function Circle({ d }: { d: DrawBlock }) {
  const f = d.block.fields[0]
  const was = d.was?.fields[0]
  const rx = d.w / 2
  const ry = d.h / 2
  return (
    <>
      <ellipse className="nm-face" cx={rx} cy={ry} rx={rx - 0.5} ry={ry - 0.5} />
      <path className="nm-rim" d={`M${rx * 0.45},${ry * 0.32}A${rx - 1.5},${ry - 1.5} 0 0 1 ${rx * 1.55},${ry * 0.32}`} />
      {d.block.ring && <ellipse className="nm-ring2" cx={rx} cy={ry} rx={rx - 5} ry={ry - 5} />}
      {f && <Value now={show(f.value)} was={was ? show(was.value) : undefined} k={d.swap} x={rx} y={ry} w={d.w - 12} />}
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
  return (
    <>
      <path className="nm-face" d={g.body} />
      {g.back && <path className="nm-gate-back" d={g.back} />}
      {g.bubble && <circle className="nm-face" cx={g.bubble.cx} cy={g.bubble.cy} r={g.bubble.r} />}
      <text className="nm-gate-label" x={d.block.gate === 'not' || d.block.gate === 'buf' ? d.w * 0.3 : d.w * 0.42} y={d.h / 2} textAnchor="middle" dominantBaseline="central">
        {(d.block.gate ?? '').toUpperCase()}
      </text>
    </>
  )
}

function Bar({ d }: { d: DrawBlock }) {
  const f = d.block.fields[0]
  return (
    <>
      <rect className="nm-face" x={0.5} y={0.5} width={Math.max(0, d.w - 1)} height={d.h - 1} rx={Math.min(8, d.w / 2)} />
      {d.w > 22 && f && <Fit text={show(f.value)} x={d.w / 2} y={d.h / 2} w={d.w - 10} size={15} />}
    </>
  )
}

function captionSpot(d: DrawBlock, side: 'top' | 'bottom' | 'right') {
  // Identifier on the side away from pointer tags.
  if (side === 'bottom') return { x: d.w / 2, y: -9 }
  return { x: d.w / 2, y: d.h + 17 }
}

const BlockView = memo(function BlockView({ d, side, capLeft }: { d: DrawBlock; side: 'top' | 'bottom' | 'right'; capLeft?: boolean }) {
  const b = d.block
  const cx = d.w / 2
  const cy = d.h / 2
  const tf = `translate(${d.x} ${d.y})${d.scale !== 1 ? ` translate(${cx} ${cy}) scale(${d.scale}) translate(${-cx} ${-cy})` : ''}`
  const cap = b.caption ? captionSpot(d, side) : null
  return (
    <g transform={tf} opacity={d.opacity} data-id={b.id}>
      <g className="nm-block" data-tone={b.tone}>
        {b.shape === 'record' ? <Record d={d} /> : b.shape === 'circle' ? <Circle d={d} /> : b.shape === 'gate' ? <Gate d={d} /> : b.shape === 'bar' ? <Bar d={d} /> : <Cell d={d} />}
      </g>
      {cap && (
        <text className="nm-caption" x={cap.x} y={cap.y} textAnchor="middle">
          {b.caption}
        </text>
      )}
      {b.under !== undefined && (
        <text className="nm-caption" x={capLeft ? -20 : cx} y={capLeft ? cy : d.h + 16} textAnchor="middle" dominantBaseline={capLeft ? 'central' : undefined}>
          {b.under}
        </text>
      )}
    </g>
  )
})

function WireView({ w }: { w: DrawWire }) {
  const L = w.path.len * w.drawn
  if (L < 1) return null
  const pts = slice(w.path.pts, w.directed ? Math.max(0, L - HEAD_LEN + 1) : L)
  const tip = pointAt(w.path.pts, L)
  const showLabel = w.label && w.labelAt && w.drawn >= 1
  const lw = w.label ? textWidth(w.label, 12) + 12 : 0
  return (
    <g opacity={w.opacity} data-wire={w.id}>
      <path className="nm-wire-halo" d={toD(pts)} />
      <path className="nm-wire" data-tone={w.tone} d={toD(pts)} />
      {w.directed && <path className="nm-head" data-tone={w.tone} d={headPath(tip.p, tip.a)} />}
      {w.junction && w.drawn >= 1 && <circle className="nm-head" data-tone={w.tone} cx={w.junction[0]} cy={w.junction[1]} r={3.6} />}
      {showLabel && (
        <g className="nm-wire-label" transform={`translate(${w.labelAt![0]} ${w.labelAt![1]})`}>
          <rect x={-lw / 2} y={-10} width={lw} height={20} rx={6} />
          <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central">
            {w.label}
          </text>
        </g>
      )}
    </g>
  )
}

function TagView({ t }: { t: DrawTag }) {
  const h = 22
  const c = 5
  let x: number
  let y: number
  let caret: string
  if (t.side === 'top') {
    x = t.x - t.w / 2
    y = t.y - 8 - h - c + 2
    caret = `M${t.x - c},${y + h - 0.5}L${t.x},${y + h + c}L${t.x + c},${y + h - 0.5}Z`
  } else if (t.side === 'bottom') {
    x = t.x - t.w / 2
    y = t.y + 26 + c
    caret = `M${t.x - c},${y + 0.5}L${t.x},${y - c}L${t.x + c},${y + 0.5}Z`
  } else {
    x = t.x + c
    y = t.y - h / 2
    caret = `M${x + 0.5},${t.y - c}L${x - c},${t.y}L${x + 0.5},${t.y + c}Z`
  }
  return (
    <g className="nm-tag" data-tone={t.tone} opacity={t.opacity}>
      <rect x={x} y={y} width={t.w} height={h} rx={7} />
      <path d={caret} />
      <text x={x + t.w / 2} y={y + h / 2 + 0.5} textAnchor="middle" dominantBaseline="central">
        {t.label}
      </text>
    </g>
  )
}

export interface StageProps {
  pic: Picture
  /** The camera: the union of every frame's bounds, so nothing jumps. */
  view: Rect
  label: string
}

export function Stage({ pic, view, label }: StageProps) {
  const L: FrameLayout = pic.layout
  const pad = 14
  const vb = `${view.x - pad} ${view.y - pad} ${view.w + 2 * pad} ${view.h + 2 * pad}`
  const side = (id: string) => L.blocks[id]?.tagSide ?? 'top'
  return (
    <svg className="nm-svg" viewBox={vb} style={{ maxWidth: view.w + 2 * pad }} role="img" aria-label={label}>
      {L.trays.map((t) => (
        <rect key={t.id} className="nm-tray" x={t.x} y={t.y} width={t.w} height={t.h} rx={12} />
      ))}
      {L.marks.map((k) => (
        <text key={k.id} className="nm-mark" x={k.x} y={k.y} textAnchor={k.anchor}>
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
      {pic.wires.filter((w) => w.over).map((w) => (
        <WireView key={w.id + (w.drawn < 1 ? '~' : '')} w={w} />
      ))}
      {pic.zones.map((z) => {
        // An open side (a group wrapping round the map's edge) runs past the edge without a line.
        const r = 12
        const x0 = z.open === 'left' ? z.x - 10 : z.x
        const x1 = z.open === 'right' ? z.x + z.w + 10 : z.x + z.w
        const y0 = z.y
        const y1 = z.y + z.h
        const edge =
          z.open === 'right'
            ? `M${x1},${y0}H${x0 + r}Q${x0},${y0} ${x0},${y0 + r}V${y1 - r}Q${x0},${y1} ${x0 + r},${y1}H${x1}`
            : z.open === 'left'
              ? `M${x0},${y0}H${x1 - r}Q${x1},${y0} ${x1},${y0 + r}V${y1 - r}Q${x1},${y1} ${x1 - r},${y1}H${x0}`
              : ''
        return (
          <g key={z.id} className="nm-zone" data-tone={z.tone} opacity={z.opacity}>
            {edge ? (
              <>
                <rect className="nm-zone-fill" x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={z.open ? 0 : r} />
                <path className="nm-zone-line" d={edge} />
              </>
            ) : (
              <rect className="nm-zone-fill nm-zone-line" x={z.x} y={z.y} width={z.w} height={z.h} rx={r} />
            )}
            {z.label && z.legend && (
              <g transform={`translate(${z.legend[0]} ${z.legend[1]})`}>
                <rect className="nm-zone-swatch" x={0} y={-7} width={14} height={14} rx={4} />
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
          <rect x={r.x - (textWidth(r.label, 11.5) + 12) / 2} y={r.y0 - 22} width={textWidth(r.label, 11.5) + 12} height={20} rx={6} />
          <text x={r.x} y={r.y0 - 11.5} textAnchor="middle" dominantBaseline="central">
            {r.label}
          </text>
        </g>
      ))}
      {pic.tokens.map((k) => (
        <g key={k.id} className="nm-token">
          <circle cx={k.p[0]} cy={k.p[1]} r={9} className="nm-token-halo" />
          <circle cx={k.p[0]} cy={k.p[1]} r={5.5} />
        </g>
      ))}
      {pic.tags.map((t) => (
        <TagView key={t.name} t={t} />
      ))}
    </svg>
  )
}
