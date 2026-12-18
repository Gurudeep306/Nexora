import { lazy, Suspense, type ReactElement, type ReactNode } from 'react'
import { type IconName } from '@/components/icon/Icon'
// Nexora Ink parts load on demand: members see the old look until the flip, so they stay out of the first load.
const InkPageHeader = lazy(() => import('@/components/page/PageHeader').then((m) => ({ default: m.PageHeader })))

/**
 * Page title block. An optional `eyebrow` sits above the title (section name),
 * `icon` (a semantic icon name) renders in the themed icon badge, and
 * `actions` align right.
 */
export function PageHeader({
  title,
  subtitle,
  actions,
  eyebrow,
  icon,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  eyebrow?: ReactNode
  icon?: IconName | ReactElement
  className?: string
  /** @deprecated kept for compatibility — headings no longer glow. */
  glow?: boolean
}) {
  // Nexora Ink (02-shell.md §19): the new header; eyebrow, icon and glow are dropped, the
  // subtitle is the one fact, the actions stay as they are until each page moves to `primary`/`menu`.
  void icon
  void eyebrow
  return (
    <Suspense fallback={null}>
      <InkPageHeader title={title} fact={subtitle} secondary={actions} className={className} />
    </Suspense>
  )
}
