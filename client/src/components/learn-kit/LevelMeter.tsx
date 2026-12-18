/*
  LevelMeter — a skill's level as four ink segments (docs/redesign/03-learn.md
  §D3): 12px segments, 2px apart, filled in the text ink, empty in the hair
  colour. Hidden from screen readers: the level word beside it is what's read.
*/
import { cn } from '@/lib/utils'

export function LevelMeter({ filled, className }: { filled: number; className?: string }) {
  const n = Math.max(0, Math.min(4, Math.round(filled)))
  return (
    <span className={cn('lk-meter', className)} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="lk-meter-seg" data-on={i < n || undefined} />
      ))}
    </span>
  )
}
