/*
  The phone tab bar (docs/redesign/02-shell.md §5): five fixed, labelled
  places — Home, Courses, GATE, Practice, Community (owner's yes, OWNER-REVIEW
  14). Not floating; the current tab has its filled icon and the here line
  under its label. Community shows the unread count as a small number. A tab
  an admin switched off is removed (never disabled). Tapping the current tab
  scrolls to the top, and at the top goes to the area's own page. Hidden while
  the on-screen keyboard is open, so it never sits on it.
*/
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from '@/components/icon/Icon'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { useSocket } from '@/lib/socket'
import { useChatUnread } from '@/components/social/useChatUnread'
import { featureForPath } from '@/lib/site'
import { prefetchIntent } from '@/lib/prefetchIntent'
import { AREA_BY_ID, areaOf, type AreaId } from './nav'

const TABS: AreaId[] = ['home', 'courses', 'gate', 'practice', 'community']
const KEYBOARD_SHRINK = 150

/** True while the on-screen keyboard takes the bottom of the screen (visualViewport shrinks). */
function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const on = () => setOpen(window.innerHeight - vv.height > KEYBOARD_SHRINK)
    vv.addEventListener('resize', on)
    return () => vv.removeEventListener('resize', on)
  }, [])
  return open
}

export function TabBar() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { pathOn, featureOn } = useSite()
  const socket = useSocket()
  const unread = useChatUnread(user?.username ?? '', socket)
  const keyboard = useKeyboardOpen()
  const current = areaOf(pathname, search, { username: user?.username })?.id ?? null
  const tabs = TABS.map((id) => AREA_BY_ID.get(id)!).filter((a) => pathOn(a.to) && featureOn(featureForPath(a.to)))
  if (keyboard) return null
  return (
    <nav className="ink-tabbar" aria-label="Sections" style={{ ['--tabs' as string]: tabs.length }}>
      {tabs.map((a) => {
        const here = current === a.id
        const count = a.id === 'community' && unread > 0 ? (unread > 99 ? '99+' : String(unread)) : null
        return (
          <Link
            key={a.id}
            to={a.to}
            className="ink-tab"
            {...prefetchIntent(a.to)}
            aria-current={here ? 'page' : undefined}
            onClick={(e) => {
              if (!here) return
              e.preventDefault()
              if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' })
              else if (pathname !== a.to) navigate(a.to)
            }}
          >
            <Icon line={a.icon} current={here} size={20} />
            <span className="ink-tab-label">
              <span className="sb-label">{a.label}</span>
              {count && <span className="ink-tab-count" aria-label={`${count} unread`}>{count}</span>}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
