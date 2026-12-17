import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'

/** A plain "← place" link (the console's way back; no slab button). */
export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="aci-back">
      <Icon icon={ArrowLeft} size={16} />
      <span>{children}</span>
    </Link>
  )
}
