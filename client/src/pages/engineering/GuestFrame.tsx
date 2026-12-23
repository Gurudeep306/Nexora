/*
  The frame around the Engineering pages for a visitor without an account
  (phase P30; PRESENTATION.md §4 "try before signing up"): the site's mark,
  the course's name, and one calm "Sign in" that returns here afterwards.
  One line under it says where their progress is kept until then. No Dock,
  no menus: the rest of the site needs an account.
*/
import { InPage } from '@/lib/inPage'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { Button } from '@/components/sc/button'
import { translator } from '@/engineering/i18n'

const t = translator('en')

export function GuestFrame() {
  const location = useLocation()
  return (
    <div className="min-h-dvh bg-bg-app">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/engineering" className="flex min-h-11 items-center gap-2 text-text-primary">
          <LogoMark size={26} />
          <span className="text-[15px] font-semibold">{t('eng.ui.home.title')}</span>
        </Link>
        <Button variant="outline" className="min-h-11" render={<Link to="/auth" state={{ from: location }} />}>
          {t('eng.ui.guest.sign-in')}
        </Button>
      </header>
      <main>
        <p className="mx-auto w-full max-w-6xl px-4 text-[13px] text-text-muted">{t('eng.ui.guest.kept')}</p>
        <InPage value={true}>
          <Outlet />
        </InPage>
      </main>
    </div>
  )
}
