/*
  ProgressRing — how much of a course is done, as a ring with the number in
  the middle. Adapted from Tremor's ProgressCircle (v0.0.3, Apache-2.0,
  https://tremor.so/docs/visualizations/progress-circle): a track circle and
  an arc drawn with stroke-dasharray = the circumference, the gap set by
  stroke-dashoffset, the SVG turned so it starts at twelve o'clock. Colours
  come from the page's area (styles in learn-kit.css).

    <ProgressRing value={0.33} label="12 of 36 lessons done">33%</ProgressRing>
*/
import type { ReactNode } from 'react'

export interface ProgressRingProps {
  /** Share done, 0–1. */
  value: number
  /** Diameter in pixels. */
  size?: number
  /** Ring width in pixels. */
  stroke?: number
  /** What the ring says, for screen readers ("12 of 36 lessons done"). */
  label: string
  /** The words in the middle (hidden from screen readers: `label` says it). */
  children?: ReactNode
  className?: string
}

export function ProgressRing({ value, size = 96, stroke = 8, label, children, className }: ProgressRingProps) {
  const v = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className={className ? `lk-ring ${className}` : 'lk-ring'} style={{ inlineSize: size, blockSize: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="lk-ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" />
        {v > 0 && (
          <circle
            className="lk-ring-fill"
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${c} ${c}`}
            strokeDashoffset={c - v * c}
          />
        )}
      </svg>
      {children != null && (
        <span className="lk-ring-label" aria-hidden="true">
          {children}
        </span>
      )}
    </div>
  )
}
