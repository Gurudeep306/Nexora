/*
  The frame around Jobs for a visitor without an account (owner, 2026-12-21):
  the NexoraGuru mark, Openings and Companies, and one optional "Sign in"
  that comes back here. No Dock and no menus; nothing asks for an account
  until the visitor saves or reports a job.
*/
import { InPage } from '@/lib/inPage'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { Button } from '@/components/sc/button'
import './jobs.css'

export function JobsGuestFrame() {
  const location = useLocation()
  return (
    <div className="jgf" data-area="career">
      <header className="jgf-bar">
        <Link to="/jobs" className="jgf-brand" aria-label="NexoraGuru Jobs">
          <LogoMark size={26} />
          <span className="jgf-brand-text">NexoraGuru <span className="jgf-sub">Jobs</span></span>
        </Link>
        <nav className="jgf-nav" aria-label="Jobs">
          <NavLink to="/jobs" end>Openings</NavLink>
          <NavLink to="/jobs/companies">Companies</NavLink>
        </nav>
        <Button variant="outline" size="sm" render={<Link to="/auth" state={{ from: location }} />}>
          Sign in
        </Button>
      </header>
      <main id="main" className="jgf-main">
        <InPage value={true}>
          <Outlet />
        </InPage>
      </main>
      <footer className="jgf-foot">
        <span>Every opening comes from the company's own job page. Apply goes straight to it.</span>
        <Link to={`/auth?next=${encodeURIComponent(location.pathname + location.search)}`}>Create a free account to save jobs and track applications</Link>
      </footer>
    </div>
  )
}
