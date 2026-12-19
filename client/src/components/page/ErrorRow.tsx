/*
  An error shown where the content (or the control) would be
  (docs/redesign/02-shell.md §14, §21.1): an alert glyph in the error colour, a
  specific sentence ("Couldn't load your submissions."), and "Try again".
  Never a toast. Read out by screen readers (role="alert" after an action,
  "status" for a list that failed to load).

    {error && <ErrorRow message="Couldn't load your submissions." onRetry={refetch} />}
    {save.error && <ErrorRow compact message={save.error} onRetry={save.retry} />}   beside a control (lib/mutate.ts)
*/
import { CircleAlert } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { cn } from '@/lib/utils'

export function ErrorRow({
  message,
  onRetry,
  retryLabel = 'Try again',
  compact = false,
  urgent = false,
  className,
}: {
  message: string
  onRetry?: () => unknown
  retryLabel?: string
  /** One line beside a control ("Couldn't save · Retry"). */
  compact?: boolean
  /** role="alert": the error replaced content right after the person acted. */
  urgent?: boolean
  className?: string
}) {
  return (
    <div
      data-slot="error-row"
      data-compact={compact || undefined}
      role={urgent ? 'alert' : 'status'}
      aria-live={urgent ? 'assertive' : 'polite'}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      <Icon icon={CircleAlert} size={16} data-slot="error-row-glyph" aria-hidden="true" />
      <span data-slot="error-row-message">{message}</span>
      {onRetry && (
        <Button variant={compact ? 'link' : 'secondary'} size="sm" onClick={() => void onRetry()}>
          {compact ? 'Retry' : retryLabel}
        </Button>
      )}
    </div>
  )
}
