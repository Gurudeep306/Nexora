/*
  The app's frame for a signed-in member. Nexora Ink is the only look (phase
  13b): the Ink shell (components/shell/InkShell.tsx), or the admin console's
  own frame under /admin (06 F0). Both load as their own chunks.
*/
import { lazy, Suspense } from 'react'
import { useLocation } from 'react-router-dom'
import { AppErrorBoundary } from '@/components/shell/feedback/PageError'

const InkShell = lazy(() => import('@/components/shell/InkShell').then((m) => ({ default: m.InkShell })))
const AdminFrame = lazy(() => import('@/components/admin/console/ink/AdminFrame').then((m) => ({ default: m.AdminFrame })))

export function AppLayout() {
  const { pathname } = useLocation()
  return (
    <AppErrorBoundary>
      <Suspense fallback={null}>{pathname === '/admin' || pathname.startsWith('/admin/') ? <AdminFrame /> : <InkShell />}</Suspense>
    </AppErrorBoundary>
  )
}
