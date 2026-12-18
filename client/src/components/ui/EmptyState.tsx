import { lazy, Suspense, type ReactElement, type ReactNode } from 'react'
import './loading.css'
import { type IconName } from '@/components/icon/Icon'
// Nexora Ink parts load on demand: members see the old look until the flip, so they stay out of the first load.
const Empty = lazy(() => import('@/components/page/Empty').then((m) => ({ default: m.Empty })))
const ErrorRow = lazy(() => import('@/components/page/ErrorRow').then((m) => ({ default: m.ErrorRow })))
const RowsSkeleton = lazy(() => import('@/components/page/Skeletons').then((m) => ({ default: m.RowsSkeleton })))

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  /** A semantic icon name (preferred) or an element. */
  icon?: IconName | ReactElement
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  // Nexora Ink (02-shell.md §21.1): the page's empty state, same props; the
  // old glyph names are left out (one quiet glyph per kind).
  void icon
  return (
    <Suspense fallback={null}>
      <Empty kind="first-use" title={title} description={description} action={action} className={className} />
    </Suspense>
  )
}

export function LoadingBlock({ rows = 4, className }: { rows?: number; className?: string }) {
  // Nexora Ink: flat rows that pulse (02-shell.md §21.1).
  return (
    <div className={className} role="status" aria-label="Loading">
      <Suspense fallback={null}>
        <RowsSkeleton rows={rows} />
      </Suspense>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  // Nexora Ink: the inline error row (02-shell.md §21.1).
  return (
    <Suspense fallback={<p className="mb-0 text-sm text-error">{message}</p>}>
      <ErrorRow message={message} onRetry={onRetry} />
    </Suspense>
  )
}
