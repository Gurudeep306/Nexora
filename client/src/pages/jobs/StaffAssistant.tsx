/*
  The Telegram assistant on the Jobs pages, for staff only (owner, 2026-12-21:
  "the same chat on the normal page too"). The same conversation as Admin →
  Jobs → Telegram, kept on the server. Loaded only for staff, so visitors
  never download it.
*/
import { lazy, Suspense } from 'react'
import { useSite } from '@/context/SiteContext'

const AssistantLauncher = lazy(() => import('@/components/admin/console/ink/JobsTgAssistant').then((m) => ({ default: m.AssistantLauncher })))

export function StaffAssistant({ context }: { context?: { id: number; title: string; company: string } }) {
  const site = useSite()
  if (!site.can('jobs.manage')) return null
  return (
    <Suspense fallback={null}>
      <AssistantLauncher context={context} />
    </Suspense>
  )
}
