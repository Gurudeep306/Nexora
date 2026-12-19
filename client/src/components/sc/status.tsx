// Nexora Ink status and difficulty (docs/redesign/01 §11.15, D3, D27).
//   <Status tone="ok">Accepted</Status>          a state: always an icon AND the word
//   <Meter3 level={2} label="Medium · 1450" />    difficulty: three bars in ink, never green/amber/red
import type { ReactNode } from "react"
import { CircleCheck, CircleDashed, CircleX, Info, TriangleAlert, type LucideIcon } from "@/components/icon/lucide"
import { Icon } from "@/components/icon/Icon"
import { cn } from "@/lib/utils"

type StatusTone = "ok" | "warn" | "err" | "info" | "pending"

const GLYPH: Record<StatusTone, LucideIcon> = {
  ok: CircleCheck,
  warn: TriangleAlert,
  err: CircleX,
  info: Info,
  pending: CircleDashed,
}

function Status({
  tone,
  children,
  solo = false,
  className,
}: {
  tone: StatusTone
  children: ReactNode
  /** The word takes the state colour too (when it is the only thing in a cell). */
  solo?: boolean
  className?: string
}) {
  return (
    <span data-slot="status" data-tone={tone} data-solo={solo || undefined} className={cn("inline-flex items-center gap-1.5", className)}>
      <Icon icon={GLYPH[tone]} size={16} />
      <span>{children}</span>
    </span>
  )
}

function Meter3({ level, label, className }: { level: 1 | 2 | 3; label: string; className?: string }) {
  return (
    <span data-slot="meter3" className={cn("inline-flex items-center gap-2", className)}>
      <span data-slot="meter3-bars" role="img" aria-label={`Difficulty ${level} of 3`}>
        {[1, 2, 3].map((i) => (
          <span key={i} data-on={i <= level || undefined} />
        ))}
      </span>
      <span data-slot="meter3-label">{label}</span>
    </span>
  )
}

export { Status, Meter3 }
export type { StatusTone }
