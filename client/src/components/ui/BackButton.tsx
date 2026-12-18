import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useSmartBack } from '@/lib/backNav'
import { Tooltip } from './Tooltip'

/**
 * Back. A quiet square icon button: hairline edge, the ← glyph, a surface
 * tint on hover. With no `to`/`onClick` it goes where useSmartBack says (the
 * page you came from, else one level up) and its label names that place.
 */
export function BackButton({
  to,
  onClick,
  label,
  size = 'md',
  className,
}: {
  /** A fixed destination (renders a link). */
  to?: string
  /** A custom action. */
  onClick?: () => void
  /** Tooltip + accessible name. Defaults to "Back to <place>". */
  label?: string
  size?: 'sm' | 'md'
  className?: string
}) {
  const smart = useSmartBack()
  const name = label ?? (to || onClick ? 'Back' : smart.label)
  // Under Nexora Ink: a quiet icon button with no edge (ink-kit.css, .ink-back).
  const cls = cn('ink-back', size === 'sm' && 'ink-back-sm', className)
  const glyph = (
    <ArrowLeft
      aria-hidden="true"
      strokeWidth={2}
      className={cn('transition-transform duration-150 ease-out group-hover/back:-translate-x-px motion-reduce:transition-none', size === 'sm' ? 'size-4' : 'size-[17px]')}
    />
  )
  const node = to ? (
    <Link to={to} aria-label={name} className={cls}>
      {glyph}
    </Link>
  ) : (
    <button type="button" onClick={onClick ?? smart.go} aria-label={name} className={cls}>
      {glyph}
    </button>
  )
  return (
    <Tooltip label={name} side="bottom">
      {node}
    </Tooltip>
  )
}
