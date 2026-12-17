/*
  Stop — the vermilion full stop (docs/redesign/01 §9.1, D3, D4).
  "You are here", "this step", "done". Nothing else: never text, never a
  border, never a state colour, and never alone without a line or a mark.

    <Stop />                         decorative (aria-hidden)
    <Stop label="Done" />            carries meaning (role="img")
    <Stop size="display" />          8px, at display sizes

  Styles: styles/ink-kit.css (.ink-stop), under :root[data-ui='ink'] only.
*/
import { cn } from '@/lib/utils'

export interface StopProps {
  size?: 'ui' | 'display'
  /** When the stop carries meaning (for example "Done"). Without it the stop is decorative. */
  label?: string
  className?: string
}

export function Stop({ size = 'ui', label, className }: StopProps) {
  return (
    <span
      className={cn('ink-stop', className)}
      data-size={size}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  )
}
