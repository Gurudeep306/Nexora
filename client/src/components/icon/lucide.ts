/*
  The one door to lucide-react (ISC; docs/redesign/01 §6.2, D21). New code
  imports icons from here and draws them with <Icon icon={…}>:

    import { Icon } from '@/components/icon/Icon'
    import { Search } from '@/components/icon/lucide'
    <Icon icon={Search} size={16} />

  Older files still import 'lucide-react' directly; the banned-list check
  (scripts/redesign/banned.mjs) lets that number only go down, and the flip
  makes this the only importer.
*/
import type { LucideIcon } from 'lucide-react'
import { LUCIDE_BASE } from './packs/lucide'
import type { IconName } from './names'

export * from 'lucide-react'
export type { LucideIcon, LucideProps } from 'lucide-react'

/** The Lucide glyph for a semantic icon name (Explore, voice actions and other stored names). */
export function iconFor(name: IconName): LucideIcon {
  return LUCIDE_BASE[name]
}
