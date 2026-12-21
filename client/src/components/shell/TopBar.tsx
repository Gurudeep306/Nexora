/*
  The Nexora Ink top bar (docs/redesign/02-shell.md §4), first part: the
  "Show sidebar" button when the sidebar is hidden, Back (the page you came
  from, else one level up; on every page but Home, owner 2026-12-20), the breadcrumb from the
  nav model (pages refine it with useCrumbs), and on the right, in order,
  Ask, the mic, the Inbox bell and the focus timer while a block runs.
  Nothing else (D25): the brand, search and account live in the sidebar.
  3.11 puts the call capsule in the centre.
*/
import { lazy, Suspense, useEffect, useState } from 'react'
import { useIdleReady } from '@/lib/idle'
import { Link } from 'react-router-dom'
import { BreadcrumbTrail } from '@/components/sc/breadcrumb'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { Kbd } from '@/components/sc/kbd'
import { Icon } from '@/components/icon/Icon'
import { ArrowLeft, PanelLeftOpen } from '@/components/icon/lucide'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { openAssistantEvent } from '@/context/AgentContext'
import { FocusTimer } from '@/components/layout/FocusTimer'
import { useFocus } from '@/lib/focusTimer'
import { InboxBell } from './inbox/InboxPanel'
import { CallCapsule } from './call/CallCapsule'
import { ConnectionChip } from './feedback/ConnectionChip'
import { usePageCrumbs } from './crumbsStore'
import { prefetchIntent } from '@/lib/prefetchIntent'
import { useSmartBack } from '@/lib/backNav'
import { ASK_KEYS, TOGGLE_KEYS } from './keyLabels'

const VoiceButton = lazy(() => import('@/voice/VoiceButton').then((m) => ({ default: m.VoiceButton })))

export function TopBar({ sidebarHidden, onShowSidebar }: { sidebarHidden: boolean; onShowSidebar: () => void }) {
  const { user } = useAuth()
  const { featureOn, isStaff } = useSite()
  // The timer shows only while a block runs (D25); it is started from ⌘K or the account menu.
  const timerOn = useFocus().phase !== 'idle'
  // A hairline under the bar once the page has scrolled (no tween).
  const [scrolled, setScrolled] = useState(false)
  // The mic and everything it can do come a moment after the page itself.
  const [micReady] = useIdleReady(1200)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4)
    // Read with the next frame: asking for the scroll here would lay the whole new page out twice.
    const frame = requestAnimationFrame(on)
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', on)
    }
  }, [])
  const trail = usePageCrumbs({ username: user?.username ?? null })
  const items = trail.map((c) => ({ label: c.label, href: c.to }))
  const back = useSmartBack()
  const show = (
    <button type="button" className="tb-icon" onClick={onShowSidebar} aria-label="Show sidebar" aria-controls="sidebar" aria-expanded={false} aria-keyshortcuts="Meta+Backslash Control+Backslash">
      <Icon icon={PanelLeftOpen} size={16} />
    </button>
  )
  return (
    <header className="tb" data-ui="ink-topbar" data-scrolled={scrolled || undefined}>
      {sidebarHidden && (
        <Tooltip>
          <TooltipTrigger render={show} />
          <TooltipContent side="bottom">
            Show sidebar <Kbd>{TOGGLE_KEYS}</Kbd>
          </TooltipContent>
        </Tooltip>
      )}
      {back.target && (
        <Tooltip>
          <TooltipTrigger
            render={
              <button type="button" className="tb-icon" onClick={back.go} aria-label={back.label} data-ui="topbar-back">
                <Icon icon={ArrowLeft} size={16} />
              </button>
            }
          />
          <TooltipContent side="bottom">{back.label}</TooltipContent>
        </Tooltip>
      )}
      <div className="tb-crumbs">
        {items.length > 1 ? (
          <BreadcrumbTrail items={items} renderLink={(c, children) => <Link to={c.href ?? '/hub'} {...prefetchIntent(c.href ?? '/hub')}>{children}</Link>} />
        ) : (
          <span className="tb-page">{items[0]?.label}</span>
        )}
      </div>
      <div className="tb-centre">
        <CallCapsule />
      </div>
      <div className="tb-actions">
        <ConnectionChip />
        {featureOn('ai_tutor') && (
          <button type="button" className="tb-ask" onClick={() => openAssistantEvent()} aria-keyshortcuts="Meta+J Control+J">
            <Icon line="ask" size={16} />
            Ask
            <Kbd>{ASK_KEYS}</Kbd>
          </button>
        )}
        <Suspense fallback={<span className="tb-slot" aria-hidden="true" />}>
          {micReady ? <VoiceButton /> : <span className="tb-slot" aria-hidden="true" />}
        </Suspense>
        {/* Admin is named, not just an icon: the owner could not find it as a bare key (2026-12-19). */}
        {isStaff && (
          <Link to="/admin" className="tb-ask" {...prefetchIntent('/admin')}>
            <Icon line="admin" size={16} />
            Admin
          </Link>
        )}
        <InboxBell />
        {user && timerOn && <FocusTimer />}
      </div>
    </header>
  )
}
