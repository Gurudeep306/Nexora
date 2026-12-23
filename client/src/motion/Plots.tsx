/*
  Nexora Motion: draws the space-time picture and the ring (spacetime.ts and
  ring.ts place them). Only paints; the styles are in motion.css (`nm-st-`, `nm-ring-`).
*/
import type { DrawPlot } from './choreo.ts'
import { TEXT, above, clockText, lowest, type P2, type SpaceText } from './spacetime.ts'
import { textWidth } from './layout.ts'
import { arcPath, onRing } from './ring.ts'
import { headPath } from './route.ts'

const d = (p: P2[]) => (p.length ? `M${p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join('L')}Z` : '')

const width = (text: string, size: number) => textWidth(text, size, false, 500)

/** A name on the picture. It appears whole, once the clock line is below all of it. */
function Words({ t, tone, opacity = 1, line }: { t: SpaceText; tone?: string; opacity?: number; line: number }) {
  return (
    <text className="nm-st-text nm-st-name" data-wait={line < lowest(t, width) - 1 || undefined} data-tone={tone} transform={`translate(${t.x} ${t.y}) rotate(${t.turn})`} textAnchor="middle" dominantBaseline="central" style={{ fontSize: t.size }} opacity={opacity}>
      {t.text}
    </text>
  )
}

export function Space({ p }: { p: Extract<DrawPlot, { kind: 'space' }> }) {
  const seen = (id: string) => (p.fresh.has(id) ? p.fade : 1)
  // Marks fade in while the clock line passes them.
  const passed = (y: number) => Math.max(0, Math.min(1, (p.line - y) / 10 + 1))
  const hatch = `${p.id.replace(/\W/g, '_')}-hatch`
  const now = p.now === null ? '' : clockText(p, Math.round(p.now * p.scale * 10) / 10 / p.scale)
  return (
    <>
      <defs>
        <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line className="nm-st-hatch" x1="0" y1="0" x2="0" y2="6" />
        </pattern>
      </defs>
      {p.lives.map((x, i) => (
        <path key={i} className="nm-st-life" d={`M${x},${p.top - 8}V${p.bottom + 8}`} />
      ))}
      {p.moments.map((m) => (
        <g key={m.id} opacity={seen(m.id) * passed(m.y)}>
          <path className="nm-st-moment" d={`M${p.x0 - 4},${m.y}H${p.x1 + 4}`} />
          {/* The clock's own time takes the place of a mark it stands on. */}
          {!(now && !p.foot && Math.abs(m.at - p.line) < TEXT) && (
            <text className="nm-st-text" data-tone={m.tone} x={0} y={m.at} dominantBaseline="central">
              {m.text}
            </text>
          )}
        </g>
      ))}
      {p.bands.map((b) => {
        const pts = above(b.pts, p.line)
        const [[ax, ay], [bx, by]] = b.edge
        const k = by === ay ? (p.line >= ay ? 1 : 0) : Math.max(0, Math.min(1, (p.line - ay) / (by - ay)))
        if (k <= 0 && p.line <= ay) return null
        const tip: P2 = [ax + (bx - ax) * k, ay + (by - ay) * k]
        return (
          <g key={b.id} className="nm-st-band" data-tone={b.tone} data-signal={b.id} opacity={seen(b.id)}>
            {!b.thin && <path className="nm-st-fill" d={d(pts)} />}
            {b.thin && k > 0 && <path className="nm-st-edge" d={`M${ax},${ay}L${tip}`} />}
            {b.thin && k >= 1 && !b.lost && <path className="nm-st-head" d={headPath(tip, Math.atan2(by - ay, bx - ax))} />}
            {b.lost && p.line >= b.lost[1] && <path className="nm-lost" d={`M${b.lost[0] - 6},${b.lost[1] - 6}l12,12m0,-12l-12,12`} />}
          </g>
        )
      })}
      {p.clashes.map((c) => {
        const pts = above(c.pts, p.line)
        return pts.length ? (
          <g key={c.id} className="nm-st-clash" data-clash={c.id}>
            <path className="nm-st-clash-ground" d={d(pts)} />
            <path d={d(pts)} fill={`url(#${hatch})`} />
          </g>
        ) : null
      })}
      {p.bands.map((b) => b.label && <Words key={b.id} t={b.label} tone={b.tone} opacity={seen(b.id)} line={p.line} />)}
      {p.spans.map((s) => {
        const y1 = Math.min(s.y1, p.line)
        if (y1 <= s.y0) return null
        return (
          <g key={s.id} opacity={seen(s.id)}>
            <path className="nm-st-span" data-tone={s.tone} d={`M${s.x - 4},${s.y0}h8M${s.x},${s.y0}V${y1}${y1 >= s.y1 ? `M${s.x - 4},${y1}h8` : ''}`} />
            <Words t={s.label} tone={s.tone} line={p.line} />
          </g>
        )
      })}
      {p.states.map((w) => p.line < w.y - 0.5 ? null : (
        <g key={w.id} className="nm-st-state" data-tone={w.event} data-now={p.line < w.until - 0.5 || undefined} opacity={seen(w.id)}>
          <path d={`M${w.x - 4},${w.y}h8`} />
          <text x={w.x + w.side * 9} y={w.at} textAnchor={w.side < 0 ? 'end' : 'start'} dominantBaseline="central">
            {w.text}
          </text>
        </g>
      ))}
      {p.dots.map((o) => (
        <circle key={o.id} className="nm-st-dot" data-tone={o.tone} cx={o.x} cy={o.y} r={4.5} opacity={seen(o.id) * (p.line >= o.y - 0.5 ? 1 : 0)} />
      ))}
      {now && (
        <g className="nm-st-now">
          <path d={`M${p.x0 - 6},${p.line}H${p.x1 + 6}`} />
          <text x={p.foot ? (p.x0 + p.x1) / 2 : 0} y={p.foot ? p.bottom + 24 : p.line} textAnchor={p.foot ? 'middle' : undefined} dominantBaseline="central">
            {now}
          </text>
        </g>
      )}
    </>
  )
}

function Ring({ p }: { p: Extract<DrawPlot, { kind: 'ring' }> }) {
  return (
    <>
      <circle className="nm-ring-cable" cx={p.cx} cy={p.cy} r={p.r} />
      {Array.from({ length: p.bits }, (_, i) => {
        const [a, b] = [onRing(p.cx, p.cy, p.r - 5, i / p.bits), onRing(p.cx, p.cy, p.r + 5, i / p.bits)]
        return <path key={i} className="nm-ring-bit" d={`M${a}L${b}`} />
      })}
      {p.arcs.map((a) => {
        // Inside the cable, as far in as its own words need on that side.
        const mid = a.head - Math.min(a.len, 1) / 2
        const w = width(a.label ?? '', TEXT) / 2
        const at = onRing(p.cx, p.cy, p.r - a.inset - Math.abs(Math.sin(mid * 2 * Math.PI)) * w - Math.abs(Math.cos(mid * 2 * Math.PI)) * 7, mid)
        const tip = onRing(p.cx, p.cy, p.r, a.head)
        return (
          <g key={a.id} className="nm-ring-arc" data-tone={a.tone} data-signal={a.id} opacity={p.fresh.has(a.id) ? p.fade : 1}>
            <path d={arcPath(p.cx, p.cy, p.r, a.head, a.len)} />
            <circle cx={tip[0]} cy={tip[1]} r={5} />
            {a.label && (
              <text className="nm-st-text" data-tone={a.tone} x={at[0]} y={at[1]} textAnchor="middle" dominantBaseline="central">
                {a.label}
              </text>
            )}
          </g>
        )
      })}
      {p.centre.map((t, i) => (
        <text key={i} className="nm-ring-centre" x={p.cx} y={p.cy + (i - (p.centre.length - 1) / 2) * 17} textAnchor="middle" dominantBaseline="central">
          {t}
        </text>
      ))}
    </>
  )
}

export function Plots({ plots }: { plots: DrawPlot[] }) {
  return (
    <>
      {plots.map((p) => (
        <g key={p.id} transform={`translate(${p.x} ${p.y})`} data-plot={p.kind}>
          {p.kind === 'space' ? <Space p={p} /> : <Ring p={p} />}
        </g>
      ))}
    </>
  )
}
