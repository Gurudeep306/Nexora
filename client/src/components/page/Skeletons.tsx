/*
  Skeletons that mirror the real layout (docs/redesign/02-shell.md §21.1): flat
  surface-2 blocks, radius 4 for text lines and 8 for boxes, a 1.2 s opacity
  pulse and no shimmer gradient (D14); still under reduced motion. Built on the
  kit's Skeleton (shadcn/ui, MIT; Ink rules in styles/ink-kit.css). Each page
  template adds its own from these parts (phase 3.5).
*/
import { PageWait } from './Loading'
import { Skeleton } from '@/components/sc/skeleton'
import { cn } from '@/lib/utils'

// Steady, natural-looking line widths (no random numbers: the same every render).
const WIDTHS = [92, 76, 84, 64, 88, 70]

/** Lines of text (a paragraph, a caption). */
export function TextSkeleton({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div data-slot="text-skeleton" className={cn('flex flex-col gap-2', className)} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} data-shape="line" className="h-3.5" style={{ inlineSize: `${i === lines - 1 && lines > 1 ? 48 : WIDTHS[i % WIDTHS.length]}%` }} />
      ))}
    </div>
  )
}

/** A box the size of a card, a figure or a chart. */
export function BoxSkeleton({ className }: { className?: string }) {
  return <Skeleton data-shape="box" className={cn('h-32 w-full', className)} aria-hidden="true" />
}

/** Rows of a list: a title line and a meta line each, divided by hairlines like the real rows. */
export function RowsSkeleton({ rows = 6, meta = true, className }: { rows?: number; meta?: boolean; className?: string }) {
  return (
    <div data-slot="rows-skeleton" className={cn('flex flex-col', className)} aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} data-slot="rows-skeleton-row" className="flex flex-col gap-1.5 py-3">
          <Skeleton data-shape="line" className="h-4" style={{ inlineSize: `${WIDTHS[i % WIDTHS.length] - 30}%` }} />
          {meta && <Skeleton data-shape="line" className="h-3" style={{ inlineSize: `${WIDTHS[(i + 2) % WIDTHS.length] - 50}%` }} />}
        </div>
      ))}
    </div>
  )
}

/** A whole page while its first data loads: a title, a line, then rows. Announced once as "Loading". */
export function PageSkeleton({ rows = 6, className }: { rows?: number; className?: string }) {
  return (
    <div data-slot="page-skeleton" role="status" aria-label="Loading" className={cn('flex flex-col gap-4', className)}>
      <PageWait />
      <Skeleton data-shape="line" className="h-8 w-56" aria-hidden="true" />
      <Skeleton data-shape="line" className="h-4 w-80 max-w-full" aria-hidden="true" />
      <RowsSkeleton rows={rows} />
    </div>
  )
}
