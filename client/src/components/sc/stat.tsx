/*
  Nexora Ink stat line (docs/redesign/01 §11.39, D26): one row of plain facts,
  "Solved 214 · Rating 1,482 ? · Active 5 of the last 7 days". No boxes, no
  icons, no colours. Replaces components/ui/StatCard.
*/
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Stat = { label: string; value: ReactNode; /** e.g. "?" while a rating is provisional */ note?: ReactNode }

function StatLine({ items, label, className }: { items: Stat[]; label?: string; className?: string }) {
  return (
    <dl data-slot="stat-line" aria-label={label} className={cn(className)}>
      {items.map((s) => (
        <div key={s.label} data-slot="stat">
          <dt data-slot="stat-label">{s.label}</dt>
          <dd data-slot="stat-value">
            {s.value}
            {s.note && <span data-slot="stat-note"> {s.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export { StatLine }
export type { Stat }
