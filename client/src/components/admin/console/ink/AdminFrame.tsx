/*
  The frame around every /admin page under Nexora Ink (docs/redesign/06 F0):
  nothing from the member app (no member top bar, Dock, Ask or mic), only the
  look, the page title and the route progress. The console itself
  (InkConsole) is drawn by AdminPage; the problem editor gets a slim bar back
  to Authored problems.
*/
import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { LookSync } from '@/components/look/LookSync'
import { RouteProgress } from '@/components/layout/RouteProgress'
import { PageTitle } from '@/components/shell/PageTitle'
import { PageErrorBoundary } from '@/components/shell/feedback/PageError'
import { BackLink } from './BackLink'
import './console-ink.css'

export function AdminFrame() {
  const { pathname } = useLocation()
  const editor = pathname.startsWith('/admin/problems/')
  // The app's finish layer reads this (styles/ink-finish.css), as it reads the member shell's data-shell-sidebar.
  useLayoutEffect(() => {
    const html = document.documentElement
    html.dataset.shellAdmin = ''
    return () => {
      delete html.dataset.shellAdmin
    }
  }, [])
  return (
    <>
      <LookSync />
      <PageTitle />
      <RouteProgress />
      {editor ? (
        <div className="aci-editor">
          <header className="aci-editor-top">
            <BackLink to="/admin/authored">Authored problems</BackLink>
          </header>
          <main id="admin-main" className="aci-editor-main">
            <PageErrorBoundary key={pathname}>
              <Outlet />
            </PageErrorBoundary>
          </main>
        </div>
      ) : (
        <PageErrorBoundary key={pathname}>
          <Outlet />
        </PageErrorBoundary>
      )}
    </>
  )
}
