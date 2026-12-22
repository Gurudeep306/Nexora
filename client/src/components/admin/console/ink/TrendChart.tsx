/*
  The Dashboard's one chart: a day-by-day line with the days before it as a
  dashed line (Stripe's comparison, Plausible's single chart). Plain SVG with
  our tokens, so Admin does not load a chart library. Point at a day, or focus
  the chart and use ← and →, to read it; the table view says it all in words.
*/
import { useLayoutEffect, useRef, useState } from 'react'
import { formatCompact, formatNumber } from '@/lib/utils'
import { areaPath, dayAt, labelDays, linePath, ticks, xAt, yAt, type Box } from './dashboard'

const H = 260
export const dayText = (d: string, year = false) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC' })

export function TrendChart({ days, previousDays, values, previous, unit, title }: { days: string[]; previousDays: string[]; values: number[]; previous: number[]; unit: string; title: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [at, setAt] = useState<number | null>(null)
  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const read = () => setW(Math.round(el.clientWidth))
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const steps = ticks(Math.max(...values, ...previous, 0))
  const max = steps[steps.length - 1]!
  const b: Box = { w, h: H, left: 40, right: 12, top: 12, bottom: 28 }
  const n = days.length
  const labels = labelDays(n, Math.max(2, Math.floor((w - 40) / 84)))
  const x = at == null ? 0 : xAt(at, n, b)
  const tipLeft = Math.min(Math.max(x, 96), Math.max(96, w - 96))
  return (
    <div
      ref={wrap}
      className="adc"
      style={{ blockSize: H }}
      role="slider"
      tabIndex={0}
      aria-label={`${title}. Use the left and right arrow keys to read each day.`}
      aria-valuemin={1}
      aria-valuemax={n}
      aria-valuenow={(at ?? n - 1) + 1}
      aria-valuetext={`${dayText(days[at ?? n - 1]!)}: ${formatNumber(values[at ?? n - 1] ?? 0)} ${unit.toLowerCase()}, ${formatNumber(previous[at ?? n - 1] ?? 0)} on ${dayText(previousDays[at ?? n - 1]!)}`}
      onPointerMove={(e) => setAt(dayAt(e.clientX - e.currentTarget.getBoundingClientRect().left, n, b))}
      onPointerLeave={() => setAt(null)}
      onBlur={() => setAt(null)}
      onKeyDown={(e) => {
        const go: Record<string, number> = { ArrowLeft: (at ?? n) - 1, ArrowRight: (at ?? n - 2) + 1, Home: 0, End: n - 1 }
        if (!(e.key in go)) return
        e.preventDefault()
        setAt(Math.max(0, Math.min(n - 1, go[e.key]!)))
      }}
    >
      {w > 0 && (
        <svg width={w} height={H} aria-hidden="true">
          {steps.map((t) => (
            <g key={t}>
              <line className="adc-grid" x1={b.left} x2={w - b.right} y1={yAt(t, max, b)} y2={yAt(t, max, b)} />
              <text className="adc-tick" x={b.left - 10} y={yAt(t, max, b)} dy="0.32em" textAnchor="end">
                {formatCompact(t)}
              </text>
            </g>
          ))}
          {labels.map((i) => (
            <text key={i} className="adc-tick" x={xAt(i, n, b)} y={H - 8} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>
              {dayText(days[i]!)}
            </text>
          ))}
          <path className="adc-area" d={areaPath(values, max, b)} />
          <path className="adc-before" d={linePath(previous, max, b)} />
          <path className="adc-line" d={linePath(values, max, b)} />
          {at != null && (
            <>
              <line className="adc-cross" x1={x} x2={x} y1={b.top} y2={H - b.bottom} />
              <circle className="adc-dot adc-dot--before" cx={x} cy={yAt(previous[at] ?? 0, max, b)} r={4} />
              <circle className="adc-dot" cx={x} cy={yAt(values[at] ?? 0, max, b)} r={5} />
            </>
          )}
        </svg>
      )}
      {at != null && (
        <div className="adc-tip" style={{ insetInlineStart: tipLeft }} aria-hidden="true">
          <span className="adc-tip-row">
            <span className="adc-key" />
            <span>{dayText(days[at]!)}</span>
            <strong className="tnum">{formatNumber(values[at] ?? 0)}</strong>
          </span>
          <span className="adc-tip-row" data-before>
            <span className="adc-key" data-before />
            <span>{dayText(previousDays[at]!)}</span>
            <strong className="tnum">{formatNumber(previous[at] ?? 0)}</strong>
          </span>
        </div>
      )}
    </div>
  )
}
