/*
  A subject's own small web (PLAN §3.2a): its chapters and their links, drawn
  from the same laid-out positions the subject page uses full size, so every
  subject has its own shape. One static SVG, no React per chapter.
  A finished chapter is lit in the subject's tone; one under way is half lit;
  the rest are faint. Highlighted means bright, never a glow.
*/
import { memo } from 'react'
import type { TreeSubject } from './tree'

export const MiniWeb = memo(function MiniWeb({
  subject,
  progress,
  width = 96,
  height = 40,
  className,
}: {
  subject: TreeSubject
  progress: Record<string, number> | undefined
  width?: number
  height?: number
  className?: string
}) {
  const pts = subject.chapters.map((c) => c.at)
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const pad = 5
  const sx = (width - 2 * pad) / Math.max(1, maxX - minX)
  const sy = (height - 2 * pad) / Math.max(1, maxY - minY)
  const s = Math.min(sx, sy)
  // Centre the web in its box at one scale, so its shape stays true.
  const ox = (width - (maxX - minX) * s) / 2
  const oy = (height - (maxY - minY) * s) / 2
  const at = (p: [number, number]): [number, number] => [ox + (p[0] - minX) * s, oy + (p[1] - minY) * s]
  const byId = new Map(subject.chapters.map((c) => [c.id, at(c.at)]))
  const tone = subject.color || 'var(--color-accent-brand)'
  return (
    <svg className={className} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {subject.links.map(([a, b]) => {
        const p = byId.get(a)
        const q = byId.get(b)
        if (!p || !q) return null
        const lit = (progress?.[a] ?? 0) >= 1 && (progress?.[b] ?? 0) > 0
        return (
          <line
            key={`${a}>${b}`}
            x1={p[0]}
            y1={p[1]}
            x2={q[0]}
            y2={q[1]}
            stroke={lit ? tone : 'var(--color-text-primary)'}
            strokeOpacity={lit ? 0.75 : 0.18}
            strokeWidth={1}
          />
        )
      })}
      {subject.chapters.map((c) => {
        const [x, y] = byId.get(c.id)!
        const p = progress?.[c.id] ?? 0
        return (
          <circle
            key={c.id}
            cx={x}
            cy={y}
            r={2.6}
            fill={p > 0 ? tone : 'var(--color-text-primary)'}
            fillOpacity={p >= 1 ? 1 : p > 0 ? 0.55 : 0.22}
          />
        )
      })}
    </svg>
  )
})
