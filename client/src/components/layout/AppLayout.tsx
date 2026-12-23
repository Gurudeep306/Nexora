/*
  The app's frame for a signed-in member. Nexora Ink is the only look (phase
  13b): the Ink shell (components/shell/InkShell.tsx), or the admin console's
  own frame under /admin (06 F0). Both load as their own chunks.
*/
import { Suspense } from 'react'
import { useLocation } from 'react-router-dom'
import { BootScreen } from '@/components/page/BootScreen'
import { pageLazy } from '@/lib/pageLazy'
import { AppErrorBoundary } from '@/components/shell/feedback/PageError'

const InkShell = pageLazy(() => import('@/components/shell/InkShell').then((m) => ({ default: m.InkShell })))
const AdminFrame = pageLazy(() => import('@/components/admin/console/ink/AdminFrame').then((m) => ({ default: m.AdminFrame })))

const isAdmin = (pathname: string) => pathname === '/admin' || pathname.startsWith('/admin/')

/** Start loading the frame this address sits in (the first page of a visit, App.tsx). */
export function loadFrame(pathname: string): void {
  void (isAdmin(pathname) ? AdminFrame : InkShell).load().catch(() => {})
}

export function AppLayout() {
  const { pathname } = useLocation()
  return (
    <AppErrorBoundary>
      <Suspense fallback={<BootScreen />}>{isAdmin(pathname) ? <AdminFrame /> : <InkShell />}</Suspense>
    </AppErrorBoundary>
  )
}
