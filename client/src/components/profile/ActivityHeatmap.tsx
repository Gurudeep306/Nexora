import { useEffect, useMemo, useRef, useState } from 'react'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LEVEL_MIX = [0, 26, 48, 72, 100]

const iso = (d: Date) => d.toISOString().slice(0, 10)

function fmtCellDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

type DayCell = { date: string; count: number; solved: number; gate: number; future: boolean }

/** Responsive 365-day activity grid with interactive hover readout. */
export function ActivityHeatmap({
  days,
  accent = 'var(--color-accent-brand)',
}: {
  days: { date: string; count: number; solved: number; gate: number }[]
  accent?: string
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<DayCell | null>(null)
  const [today] = useState(() => {
    const d = new Date()
    d.setUTCHours(0, 0, 0, 0)
    return d
  })

  const { weeks, total, activeDays, max, months } = useMemo(() => {
    const byDate = new Map(days.map((d) => [d.date, d]))
    const start = new Date(today)
    start.setUTCDate(start.getUTCDate() - 364 - start.getUTCDay())
    const weeks: DayCell[][] = []
    const months: { col: number; label: string }[] = []
    let total = 0
    let activeDays = 0
    let max = 0
    for (let w = 0, d = new Date(start); d <= today || d.getUTCDay() !== 0; w++) {
      const week: DayCell[] = []
      for (let i = 0; i < 7; i++) {
        const key = iso(d)
        const hit = byDate.get(key)
        const count = hit?.count ?? 0
        total += count
        if (count) activeDays++
        max = Math.max(max, count)
        if (d.getUTCDate() === 1 && w > 0) months.push({ col: w, label: MONTHS[d.getUTCMonth()] })
        week.push({ date: key, count, solved: hit?.solved ?? 0, gate: hit?.gate ?? 0, future: d > today })
        d.setUTCDate(d.getUTCDate() + 1)
      }
      weeks.push(week)
      if (weeks.length > 54) break
    }
    return { weeks, total, activeDays, max, months }
  }, [days, today])

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [weeks])

  const level = (c: number) => (c === 0 ? 0 : max <= 4 ? Math.min(4, c) : Math.min(4, Math.ceil((c / max) * 4)))
  const cell = 11
  const gap = 3
  const padX = 26
  const padY = 17
  const W = padX + weeks.length * (cell + gap)
  const H = padY + 7 * (cell + gap)

  return (
    <div>
      <div
        ref={scroller}
        tabIndex={0}
        aria-label="Practice activity calendar, scroll sideways on smaller screens"
        className="overflow-x-auto rounded-md pb-1 outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-accent-brand"
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${total} contributions in the last year across ${activeDays} active days`}
          className="block h-auto w-full min-w-[600px]"
          onMouseLeave={() => setHovered(null)}
        >
          {months.map((m) => (
            <text key={`${m.col}${m.label}`} x={padX + m.col * (cell + gap)} y={10} className="fill-[var(--color-text-muted)] font-mono text-[9.5px]">
              {m.label}
            </text>
          ))}
          {['Mon', 'Wed', 'Fri'].map((d, i) => (
            <text key={d} x={0} y={padY + (1 + i * 2) * (cell + gap) + 9} className="fill-[var(--color-text-muted)] font-mono text-[9.5px]">
              {d}
            </text>
          ))}
          {weeks.map((week, w) =>
            week.map((day, i) => {
              if (day.future) return null
              const lvl = level(day.count)
              const active = hovered?.date === day.date
              return (
                <rect
                  key={day.date}
                  className="ng-heat-cell cursor-pointer"
                  style={{ transformOrigin: `${padX + w * (cell + gap) + cell / 2}px ${padY + i * (cell + gap) + cell / 2}px` }}
                  x={padX + w * (cell + gap)}
                  y={padY + i * (cell + gap)}
                  width={cell}
                  height={cell}
                  rx={2.5}
                  fill={lvl ? `color-mix(in oklab, ${accent} ${LEVEL_MIX[lvl]}%, var(--color-bg-surface-3))` : 'var(--color-bg-surface-2)'}
                  stroke={active ? 'var(--color-text-primary)' : lvl ? 'transparent' : 'color-mix(in oklab, var(--color-border-strong) 55%, transparent)'}
                  strokeWidth={active ? 1.25 : 0.75}
                  onMouseEnter={() => setHovered(day)}
                  onFocus={() => setHovered(day)}
                >
                  <title>
                    {day.count ? `${day.solved} solved${day.gate ? ` · ${day.gate} GATE` : ''} on ${fmtCellDate(day.date)}` : `No activity on ${fmtCellDate(day.date)}`}
                  </title>
                </rect>
              )
            }),
          )}
        </svg>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
        <span className="font-mono text-[11.5px] tabular-nums">
          {hovered ? (
            hovered.count > 0 ? (
              <>
                <strong className="font-semibold text-text-primary">{fmtCellDate(hovered.date)}</strong> · {hovered.solved} solved
                {hovered.gate > 0 ? ` · ${hovered.gate} GATE` : ''}
              </>
            ) : (
              <>
                <strong className="font-semibold text-text-primary">{fmtCellDate(hovered.date)}</strong> · No activity
              </>
            )
          ) : (
            <>
              <strong className="font-semibold text-text-primary">{total}</strong> contributions across{' '}
              <strong className="font-semibold text-text-primary">{activeDays}</strong> active days
            </>
          )}
        </span>
        <span className="flex items-center gap-1 font-mono text-[11px]" aria-hidden="true">
          Less
          {LEVEL_MIX.map((m, i) => (
            <span
              key={i}
              className="size-[11px] rounded-[2.5px] border border-border/60"
              style={{ background: i ? `color-mix(in oklab, ${accent} ${m}%, var(--color-bg-surface-3))` : 'var(--color-bg-surface-2)' }}
            />
          ))}
          More
        </span>
      </div>
    </div>
  )
}
