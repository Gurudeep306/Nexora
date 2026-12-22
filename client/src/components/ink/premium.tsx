/*
  The kit's premium parts (docs/redesign/polish/PROMPTS.md, lane C2). Styles
  in styles/ink-premium.css; colour comes from the page's area (areas.ts) or
  from an `area` prop. Patterns from shadcn/ui's stats blocks and Tremor's KPI
  cards (Apache-2.0), drawn with our own tokens; the sparkline is plain SVG.

    <AreaTile icon={BookOpen} area="learn" />
    <StatCard label="Solved" value={42} note="last 30 days" trend={[3, 5, 4, 9]} icon={Check} area="practice" />
    <Section title="Continue" line="Where you left off" action={<Link …/>}>…</Section>
*/
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/icon/Icon'
import { ArrowDownRight, ArrowRight, ArrowUpRight, type LucideIcon } from '@/components/icon/lucide'
import { sparkPath, trendOf, type AreaHue } from './areas'

export function AreaTile({ icon: Glyph, area, size = 'md', className }: { icon: LucideIcon; area?: AreaHue; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span className={className ? `pm-tile ${className}` : 'pm-tile'} data-area={area} data-size={size === 'md' ? undefined : size} aria-hidden="true">
      <Icon icon={Glyph} size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} />
    </span>
  )
}

export function Sparkline({ values, width = 80, height = 28, label }: { values: readonly number[]; width?: number; height?: number; label?: string }) {
  const d = sparkPath(values, width, height)
  if (!d) return null
  return (
    <svg className="pm-spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={d} />
    </svg>
  )
}

const fmt = new Intl.NumberFormat('en-IN')

export function StatCard({
  label,
  value,
  note,
  trend,
  trendLabel,
  icon,
  area,
  to,
}: {
  label: string
  value: number | string
  /** A short line under the number ("last 30 days"). */
  note?: ReactNode
  /** Values over time for the sparkline and the change badge (oldest first). */
  trend?: readonly number[]
  /** What the sparkline shows, for screen readers ("Solved per week, last 8 weeks"). */
  trendLabel?: string
  icon?: LucideIcon
  area?: AreaHue
  /** Makes the whole card a link. */
  to?: string
}) {
  const t = trend && trend.length > 1 ? trendOf(trend) : null
  const Arrow = t?.dir === 'up' ? ArrowUpRight : t?.dir === 'down' ? ArrowDownRight : ArrowRight
  const body = (
    <>
      <div className="pm-stat-head">
        {icon && <AreaTile icon={icon} area={area} size="sm" />}
        <p className="pm-stat-label">{label}</p>
      </div>
      <p className="pm-stat-value">{typeof value === 'number' ? fmt.format(value) : value}</p>
      {(note || trend) && (
        <div className="pm-stat-foot">
          <span className="pm-stat-meta">
            {t && (
              <span className="pm-delta" data-dir={t.dir}>
                <Icon icon={Arrow} size={16} />
                <span className="sr-only">{t.dir === 'up' ? 'up' : t.dir === 'down' ? 'down' : 'no change'}</span>
                {t.dir === 'flat' ? '0' : fmt.format(Math.abs(t.delta))}
              </span>
            )}
            {note && <span className="pm-stat-note">{note}</span>}
          </span>
          {trend && <Sparkline values={trend} width={64} label={trendLabel} />}
        </div>
      )}
    </>
  )
  if (to)
    return (
      <Link to={to} className="pm-card" data-area={area}>
        {body}
      </Link>
    )
  return (
    <div className="pm-card" data-area={area}>
      {body}
    </div>
  )
}

export function Section({ title, line, action, children, id, as: H = 'h2' }: { title: ReactNode; line?: ReactNode; action?: ReactNode; children: ReactNode; id?: string; as?: 'h2' | 'h3' }) {
  const hid = id ? `${id}-h` : undefined
  return (
    <section className="pm-section" aria-labelledby={hid}>
      <div className="pm-section-head">
        <div style={{ minInlineSize: 0 }}>
          <H className="pm-section-title" id={hid}>
            {title}
          </H>
          {line && <p className="pm-section-line">{line}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
