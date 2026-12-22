/* The course's labels for a difference (PLAN §5): always words and an icon, never colour alone. */
import { Icon } from '@/components/icon/Icon'
import { Ban, Equal, TriangleAlert, Type, type LucideIcon } from '@/components/icon/lucide'
import { BRIDGE_LABEL } from '@/learn/content/languages/pack'
import type { Mark } from './compare'

const ICON: Record<Mark, LucideIcon> = { same: Equal, words: Type, trap: TriangleAlert, not: Ban }

export function MarkBadge({ mark, n }: { mark: Mark; n?: number }) {
  return (
    <span className="lh-mark" data-mark={mark}>
      <Icon icon={ICON[mark]} size={16} />
      {n !== undefined && <span className="t-num">{n}</span>}
      {n !== undefined ? (mark === 'trap' ? (n === 1 ? 'trap' : 'traps') : BRIDGE_LABEL[mark].toLowerCase()) : BRIDGE_LABEL[mark]}
    </span>
  )
}
