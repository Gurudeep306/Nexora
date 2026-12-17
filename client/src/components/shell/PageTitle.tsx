/*
  The tab title under Nexora Ink: "<Page> — NexoraGuru" from the breadcrumb
  trail (docs/redesign/02-shell.md §21.4). A layout effect, so a page that sets
  its own title in an ordinary effect (Kit, Live rooms) still wins.
*/
import { useLayoutEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { pageTitle } from './nav'
import { usePageCrumbs } from './crumbsStore'

export function PageTitle() {
  const { user } = useAuth()
  const trail = usePageCrumbs({ username: user?.username ?? null })
  const title = pageTitle(trail)
  useLayoutEffect(() => {
    document.title = title
  }, [title])
  return null
}
